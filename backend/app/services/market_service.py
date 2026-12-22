import yfinance as yf
import time
import math

from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
from threading import Lock


# Market Index Configuration

MARKET_INDICES = [
    {
        "id": "nifty",
        "name": "NIFTY 50",
        "symbol": "^NSEI",
        "country": "IND"
    },
    {
        "id": "sensex",
        "name": "SENSEX",
        "symbol": "^BSESN",
        "country": "IND"
    },
    {
        "id": "banknifty",
        "name": "BANK NIFTY",
        "symbol": "^NSEBANK",
        "country": "IND"
    },
    {
        "id": "sp500",
        "name": "S&P 500",
        "symbol": "^GSPC",
        "country": "US"
    },
    {
        "id": "nasdaq",
        "name": "NASDAQ",
        "symbol": "^IXIC",
        "country": "US"
    },
    {
        "id": "dowjones",
        "name": "DOW JONES",
        "symbol": "^DJI",
        "country": "US"
    }
]


# In-memory cache

CACHE_DURATION = 55  # Leave scheduling margin for 60-second polls.

market_cache = {
    "data": None,
    "timestamp": 0
}

cache_lock = Lock()


# Fetch individual index

def fetch_index(index):

    try:
        ticker = yf.Ticker(index["symbol"])

        history = ticker.history(
            period="1mo",
            interval="1d",
            auto_adjust=False,
            actions=False,
            timeout=10
        )

        if history.empty:
            raise ValueError("No historical data")

        history = history.sort_index()

        closes = [
            float(value)
            for value in history["Close"].dropna()
            if math.isfinite(float(value))
        ]

        if len(closes) < 2:
            raise ValueError("Insufficient price history")

        current_price = closes[-1]

        previous_close = closes[-2]

        if previous_close <= 0:
            raise ValueError("Invalid previous closing price")

        absolute_change = (
            current_price - previous_close
        )

        percentage_change = (
            absolute_change / previous_close
        ) * 100

        # Historical chart for sparkline

        chart_data = [
            round(price, 2)
            for price in closes[-20:]
        ]

        valid_history = history.dropna(
            subset=["Close"]
        )

        return {
            "id": index["id"],

            "name": index["name"],

            "symbol": index["symbol"],

            "country": index["country"],

            "value": round(current_price, 2),

            "previous_close": round(
                previous_close, 2
            ),

            "absolute_change": round(
                absolute_change, 2
            ),

            "change": round(
                percentage_change, 2
            ),

            "chart": chart_data,

            "trading_date": (
                valid_history.index[-1]
                .strftime("%Y-%m-%d")
            ),

            "available": True
        }

    except Exception as error:

        print(
            f"Error fetching {index['name']}: {error}"
        )

        return {
            "id": index["id"],

            "name": index["name"],

            "symbol": index["symbol"],

            "country": index["country"],

            "available": False,

            "error": "Market data unavailable"
        }


# Fetch all market indices

def get_market_indices():

    with cache_lock:

        current_time = time.monotonic()

        # Return cached result

        if (
            market_cache["data"] is not None
            and current_time - market_cache["timestamp"]
            < CACHE_DURATION
        ):
            return {
                **market_cache["data"],
                "cached": True
            }

        # Fetch indices concurrently

        with ThreadPoolExecutor(
            max_workers=3
        ) as executor:

            results = list(
                executor.map(
                    fetch_index,
                    MARKET_INDICES
                )
            )

        available_count = sum(
            1 for item in results
            if item["available"]
        )

        response = {
            "total_indices": len(results),

            "available_indices": available_count,

            "source": "Yahoo Finance",

            "data_type": "Latest available daily prices",

            "real_time_verified": False,

            "cached": False,

            "fetched_at": datetime.now(
                timezone.utc
            ).isoformat(),

            "indices": results
        }

        # Cache successful responses

        if available_count > 0:
            market_cache["data"] = response

            market_cache["timestamp"] = current_time

        return response