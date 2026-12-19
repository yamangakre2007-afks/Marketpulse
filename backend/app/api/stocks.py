from fastapi import APIRouter, HTTPException

from app.services.stock_service import (
    get_stock_data,
    INDIAN_STOCKS,
    US_STOCKS
)

from app.services.bulk_stock_service import (
    get_bulk_stock_data
)


router = APIRouter(
    prefix="/api/v1/stocks",
    tags=["Stock Market"]
)


# Get all supported stock symbols

@router.get("/")
def get_available_stocks():

    return {
        "total_stocks": (
            len(INDIAN_STOCKS) + len(US_STOCKS)
        ),

        "india": sorted(INDIAN_STOCKS),

        "us": sorted(US_STOCKS)
    }


# Get all stock prices

@router.get("/bulk")
def fetch_bulk_stocks():

    data = get_bulk_stock_data()

    if data["available_stocks"] == 0:

        raise HTTPException(
            status_code=503,
            detail="Market data temporarily unavailable"
        )

    return data


# Get top gainers

@router.get("/gainers")
def get_top_gainers():

    data = fetch_bulk_stocks()

    gainers = [
        stock
        for stock in data["stocks"]
        if stock["available"]
        and stock["change_percent"] > 0
    ]

    gainers.sort(
        key=lambda stock: stock["change_percent"],
        reverse=True
    )

    return {
        "total": len(gainers),

        "fetched_at": data["fetched_at"],

        "stocks": gainers
    }


# Get top losers

@router.get("/losers")
def get_top_losers():

    data = fetch_bulk_stocks()

    losers = [
        stock
        for stock in data["stocks"]
        if stock["available"]
        and stock["change_percent"] < 0
    ]

    losers.sort(
        key=lambda stock: stock["change_percent"]
    )

    return {
        "total": len(losers),

        "fetched_at": data["fetched_at"],

        "stocks": losers
    }


# Get most active stocks

@router.get("/active")
def get_most_active():

    data = fetch_bulk_stocks()

    active_stocks = [
        stock
        for stock in data["stocks"]
        if stock["available"]
        and stock["volume"] is not None
    ]

    active_stocks.sort(
        key=lambda stock: stock["volume"],
        reverse=True
    )

    return {
        "total": len(active_stocks),

        "fetched_at": data["fetched_at"],

        "stocks": active_stocks
    }


# Get individual stock details

@router.get("/{symbol}")
def fetch_stock(symbol: str):

    return get_stock_data(symbol)