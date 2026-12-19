from fastapi import APIRouter, Query

from app.services.history_service import (
    get_historical_data
)


router = APIRouter(
    prefix="/api/v1/history",
    tags=["Historical Market Data"]
)


@router.get("/{symbol}")
def fetch_historical_data(
    symbol: str,

    period: str = Query(
        default="3M",
        description="1W, 1M, 3M, 6M, 1Y, 2Y, 5Y, ALL"
    )
):

    return get_historical_data(
        symbol=symbol,
        period=period
    )