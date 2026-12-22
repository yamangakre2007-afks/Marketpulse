from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app.api.browser_session import PATH, browser_request, restore_session
from app.core.database import get_db
from app.models.watchlist import Watchlist
from app.schemas.watchlist import StockInput, WatchlistName, WatchlistOut
from app.services import watchlist_service as service

# The Step 19 cookie is scoped to PATH. All these routes share that prefix.
router = APIRouter(prefix=PATH + "/watchlists", tags=["Watchlists"],
                   dependencies=[Depends(browser_request)])


@router.get("", response_model=list[WatchlistOut])
def list_watchlists(user=Depends(restore_session), db: Session = Depends(get_db)):
    return service.read_lists(db, user.id)


@router.post("", response_model=WatchlistOut, status_code=201)
def create_watchlist(data: WatchlistName, user=Depends(restore_session),
                     db: Session = Depends(get_db)):
    row = Watchlist(user_id=user.id, name=data.name)
    db.add(row)
    return service.save(db, row)


@router.patch("/{list_id}", response_model=WatchlistOut)
def rename_watchlist(list_id: int, data: WatchlistName, user=Depends(restore_session),
                     db: Session = Depends(get_db)):
    row = service.owned(db, user.id, list_id)
    row.name = data.name
    return service.save(db, row)


@router.delete("/{list_id}", status_code=204)
def delete_watchlist(list_id: int, user=Depends(restore_session),
                     db: Session = Depends(get_db)):
    row = service.owned(db, user.id, list_id)
    db.delete(row)
    db.commit()
    return Response(status_code=204, headers={"Cache-Control": "no-store"})


@router.post("/{list_id}/stocks", response_model=WatchlistOut, status_code=201)
def add_stock(list_id: int, data: StockInput, user=Depends(restore_session),
              db: Session = Depends(get_db)):
    return service.add_stock(db, service.owned(db, user.id, list_id), data)


@router.delete("/{list_id}/stocks/{stock_id}", response_model=WatchlistOut)
def remove_stock(list_id: int, stock_id: int, user=Depends(restore_session),
                 db: Session = Depends(get_db)):
    return service.remove_stock(db, service.owned(db, user.id, list_id), stock_id)
