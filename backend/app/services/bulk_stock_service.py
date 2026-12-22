import time
import math

from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
from threading import Lock

from app.services.stock_service import (
    get_stock_data,
    INDIAN_STOCKS,
    US_STOCKS
)


# Cache configuration

CACHE_DURATION = 55  # Leave scheduling margin for 60-second polls.

stock_cache = {
    "data": None,
    "timestamp": 0
}

cache_lock = Lock()


# Fetch individual stock safely

def fetch_single_stock(symbol):

    try:
        data = get_stock_data(symbol)

        if not all(
            math.isfinite(data[key])
            for key in [
                "price",
                "change",
                "change_percent",
                "open",
                "high",
                "low",
                "previous_close"
            ]
        ):
            raise ValueError("Invalid price data")

        return {
            **data,
            "available": True
        }

    except Exception as error:

        print(f"Error fetching {symbol}: {error}")

        return {
            "symbol": symbol,

            "market": (
                "India"
                if symbol in INDIAN_STOCKS
                else "US"
            ),

            "available": False,

            "error": "Stock data unavailable"
        }


# Fetch all supported stocks

def get_bulk_stock_data():

    with cache_lock:

        current_time = time.monotonic()

        # Return cached data

        if (
            stock_cache["data"] is not None
            and current_time - stock_cache["timestamp"]
            < CACHE_DURATION
        ):

            return {
                **stock_cache["data"],
                "cached": True
            }

        all_symbols = sorted(
            INDIAN_STOCKS | US_STOCKS
        )

        # Fetch multiple companies concurrently

        with ThreadPoolExecutor(
            max_workers=6
        ) as executor:

            results = list(
                executor.map(
                    fetch_single_stock,
                    all_symbols
                )
            )

        # Separate available and unavailable stocks

        available_stocks = [
            stock
            for stock in results
            if stock["available"]
        ]

        unavailable_stocks = [
            stock["symbol"]
            for stock in results
            if not stock["available"]
        ]

        # Market breadth calculations

        advancing = sum(
            1
            for stock in available_stocks
            if stock["change_percent"] > 0
        )

        declining = sum(
            1
            for stock in available_stocks
            if stock["change_percent"] < 0
        )

        unchanged = sum(
            1
            for stock in available_stocks
            if stock["change_percent"] == 0
        )

        # Final response

        response = {
            "total_stocks": len(all_symbols),

            "available_stocks": len(available_stocks),

            "failed_stocks": unavailable_stocks,

            "advancing": advancing,

            "declining": declining,

            "unchanged": unchanged,

            "source": "Yahoo Finance",

            "data_type": "Delayed intraday prices with daily fallback",

            "real_time_verified": False,

            "cached": False,

            "fetched_at": datetime.now(
                timezone.utc
            ).isoformat(),

            "stocks": results
        }

        # Save successful data in cache

        if available_stocks:

            stock_cache["data"] = response

            stock_cache["timestamp"] = current_time

        return response