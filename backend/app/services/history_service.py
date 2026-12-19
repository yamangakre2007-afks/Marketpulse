import yfinance as yf
import pandas as pd

from datetime import datetime, timezone
from fastapi import HTTPException

from app.services.stock_service import (
    get_yahoo_symbol,
    INDIAN_STOCKS
)


# Supported historical periods

PERIODS = {
    "1W": "5d",
    "1M": "1mo",
    "3M": "3mo",
    "6M": "6mo",
    "1Y": "1y",
    "2Y": "2y",
    "5Y": "5y",
    "ALL": "max"
}


def get_historical_data(symbol, period="3M"):

    symbol = symbol.upper().strip()

    period = period.upper().strip()

    if period not in PERIODS:
        raise HTTPException(
            status_code=400,
            detail="Invalid time period"
        )

    yahoo_symbol = get_yahoo_symbol(symbol)

    try:
        ticker = yf.Ticker(yahoo_symbol)

        data = ticker.history(
            period=PERIODS[period],
            interval="1d",
            auto_adjust=False,
            actions=False,
            timeout=15
        )

    except Exception as error:
        print("Historical data error:", error)

        raise HTTPException(
            status_code=502,
            detail="Unable to fetch historical data"
        ) from error

    if data.empty:
        raise HTTPException(
            status_code=503,
            detail="Historical data unavailable"
        )

    # Remove missing prices

    data = data.dropna(
        subset=[
            "Open",
            "High",
            "Low",
            "Close"
        ]
    )

    if data.empty:
        raise HTTPException(
            status_code=503,
            detail="No valid historical prices found"
        )

    # Sort historical data

    data = data.sort_index()

    # Remove duplicate timestamps

    data = data[
        ~data.index.duplicated(keep="last")
    ]

    candles = []

    # Convert Pandas data into JSON

    for date, row in data.iterrows():

        candle = {
            "time": date.strftime("%Y-%m-%d"),

            "open": round(float(row["Open"]), 2),

            "high": round(float(row["High"]), 2),

            "low": round(float(row["Low"]), 2),

            "close": round(float(row["Close"]), 2),

            "volume": (
                int(row["Volume"])
                if pd.notna(row["Volume"])
                else None
            )
        }

        candles.append(candle)

    # Calculate historical performance

    first_price = candles[0]["close"]

    last_price = candles[-1]["close"]

    if first_price <= 0:
        raise HTTPException(
            status_code=502,
            detail="Invalid initial price"
        )

    total_change = last_price - first_price

    percentage_change = (
        total_change / first_price
    ) * 100

    highest_price = max(
        candle["high"] for candle in candles
    )

    lowest_price = min(
        candle["low"] for candle in candles
    )

    # Final API response

    return {
        "symbol": symbol,

        "currency": (
            "INR"
            if symbol in INDIAN_STOCKS
            else "USD"
        ),

        "period": period,

        "interval": "1d",

        "total_candles": len(candles),

        "start_date": candles[0]["time"],

        "end_date": candles[-1]["time"],

        "first_price": first_price,

        "last_price": last_price,

        "highest_price": highest_price,

        "lowest_price": lowest_price,

        "total_change": round(total_change, 2),

        "percentage_change": round(
            percentage_change,
            2
        ),

        "source": "Yahoo Finance",

        "fetched_at": datetime.now(
            timezone.utc
        ).isoformat(),

        "candles": candles
    }