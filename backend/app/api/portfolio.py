from datetime import datetime, timezone
from decimal import Decimal
from typing import Literal, Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, ConfigDict, field_validator
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.browser_session import PATH, restore_session, browser_request
from app.core.database import get_db
from app.models.portfolio import Trade, Alert
from app.models.user import User
from app.services.ledger import replay
from app.services.stock_service import INDIAN_STOCKS, US_STOCKS, get_stock_data

router = APIRouter(prefix=PATH, tags=["Personal finance"], dependencies=[Depends(browser_request)])
Book = Literal["portfolio", "paper"]


class Instrument(BaseModel):
    model_config = ConfigDict(extra="forbid")
    symbol: str

    @field_validator("symbol")
    @classmethod
    def check(cls, symbol):
        if symbol not in INDIAN_STOCKS | US_STOCKS:
            raise ValueError("Unsupported symbol")
        return symbol


class Order(Instrument):
    quantity: int = Field(gt=0, le=1000000, strict=True)
    price: Optional[Decimal] = Field(default=None, gt=0, max_digits=14, decimal_places=4)
    side: Literal["BUY", "SELL"]
    request_id: UUID


class Rule(Instrument):
    target: Decimal = Field(gt=0, max_digits=14, decimal_places=4)
    direction: Literal["above", "below"]


def currency(symbol):
    return "INR" if symbol in INDIAN_STOCKS else "USD"


def rows(db, uid, book):
    return list(db.scalars(select(Trade).filter_by(user_id=uid, book=book).order_by(Trade.id)))


@router.get("/books/{book}")
def account(book: Book, user=Depends(restore_session), db: Session = Depends(get_db)):
    result = replay(rows(db, user.id, book), currency)
    if book != "paper":
        result.pop("cash")
    return result


@router.post("/books/{book}")
def record(book: Book, order: Order, user=Depends(restore_session), db: Session = Depends(get_db)):
    uid = user.id
    price = order.price
    if book == "paper":
        # No client-supplied fill prices or fallback demo data.
        price = Decimal(str(get_stock_data(order.symbol)["price"]))
    if not price or not price.is_finite() or price <= 0:
        raise HTTPException(422, "A positive execution price is required")
    db.scalar(select(User.id).where(User.id == uid).with_for_update())
    previous = db.scalar(select(Trade).filter_by(user_id=uid, request_id=str(order.request_id)))
    if previous:
        if (previous.book, previous.symbol, previous.side, previous.quantity) != (
                book, order.symbol, order.side, order.quantity) or (book == "portfolio" and previous.price != price):
            raise HTTPException(409, "Order reference already used")
        return {"id": previous.id}
    trade = Trade(user_id=uid, symbol=order.symbol, quantity=order.quantity, price=price,
                  side=order.side, book=book, request_id=str(order.request_id))
    try:
        replay(rows(db, uid, book) + [trade], currency)
    except ValueError as exc:
        raise HTTPException(409, str(exc)) from exc
    db.add(trade)
    db.flush()
    result = {"id": trade.id}
    db.commit()
    return result


@router.get("/alerts")
def alerts(user=Depends(restore_session), db: Session = Depends(get_db)):
    return [dict(id=a.id, symbol=a.symbol, direction=a.direction, currency=currency(a.symbol),
                 target=str(a.target), fired=a.fired, seen=a.seen,
                 price=str(a.hit_price) if a.fired else None)
            for a in db.scalars(select(Alert).filter_by(user_id=user.id).order_by(Alert.id.desc()))]


@router.post("/alerts")
def create(rule: Rule, user=Depends(restore_session), db: Session = Depends(get_db)):
    db.add(Alert(user_id=user.id, **rule.model_dump()))
    db.commit()
    return {"saved": True}


def own(db, uid, key):
    row = db.scalar(select(Alert).filter_by(user_id=uid, id=key))
    if row is None:
        raise HTTPException(404, "Alert not found")
    return row


@router.delete("/alerts/{key}")
def remove(key: int, user=Depends(restore_session), db: Session = Depends(get_db)):
    db.delete(own(db, user.id, key))
    db.commit()
    return {"removed": True}


@router.patch("/alerts/{key}")
def mark_read(key: int, user=Depends(restore_session), db: Session = Depends(get_db)):
    alert = own(db, user.id, key)
    if alert.fired:
        alert.seen = datetime.now(timezone.utc)
        db.commit()
    return {"ok": True}
