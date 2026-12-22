import os
import yfinance as yf
import pandas as pd

from datetime import datetime, timezone
from fastapi import HTTPException


# Supported Indian Stocks

INDIAN_STOCKS = {
    "RELIANCE",
    "TCS",
    "INFY",
    "HDFCBANK",
    "ICICIBANK",
    "SBIN",
    "ITC",
    "WIPRO",
    "BHARTIARTL",
    "LT",
    "MARUTI",
    "SUNPHARMA",
    "AXISBANK",
    "BAJFINANCE",
    "TITAN",
}


# Supported US Stocks

US_STOCKS = {
    "AAPL",
    "MSFT",
    "NVDA",
    "TSLA",
    "GOOGL",
    "AMZN",
    "META",
    "NFLX",
    "AMD",
    "INTC",
    "JPM",
    "V",
    "WMT",
    "DIS",
    "CRM",
}


# Convert symbols into Yahoo Finance format

def get_yahoo_symbol(symbol):
    symbol = symbol.upper().strip()

    if symbol in INDIAN_STOCKS:
        return symbol + ".NS"

    if symbol in US_STOCKS:
        return symbol

    raise HTTPException(
        status_code=404,
        detail="Stock symbol not supported"
    )


def quote_history(ticker):
    # Aggregate regular-session bars by exchange-local date for prior close.
    if os.getenv("INTRADAY", "1") == "1":
        try:
            bars = ticker.history(period="5d", interval="1m", prepost=False,
                                  auto_adjust=False, timeout=8)
            bars = bars.sort_index().dropna(subset=["Open", "High", "Low", "Close"])
            daily = bars.groupby(bars.index.normalize()).agg(
                {"Open": "first", "High": "max", "Low": "min", "Close": "last", "Volume": "sum"})
            if len(daily) >= 2:
                return daily, "1m", bars.index[-1].isoformat()
        except Exception:
            pass  # Daily data may be available when intraday is rate-limited.
    data = ticker.history(period="5d", interval="1d", auto_adjust=False, timeout=10)
    return data, "1d", None


# Fetch genuine market data

def get_stock_data(symbol):
    symbol = symbol.upper().strip()

    yahoo_symbol = get_yahoo_symbol(symbol)

    try:
        ticker = yf.Ticker(yahoo_symbol)

        data, interval, as_of = quote_history(ticker)
    except Exception as error:
        print("Market data error:", error)

        raise HTTPException(
            status_code=502,
            detail="Unable to connect to market data provider"
        ) from error

    if data.empty:
        raise HTTPException(
            status_code=503,
            detail="Stock data temporarily unavailable"
        )

    data = data.dropna(
        subset=["Open", "High", "Low", "Close"]
    )

    if len(data) < 2:
        raise HTTPException(
            status_code=503,
            detail="Insufficient stock history"
        )

    latest = data.iloc[-1]

    previous = data.iloc[-2]

    current_price = float(latest["Close"])

    previous_close = float(previous["Close"])

    if previous_close <= 0:
        raise HTTPException(
            status_code=502,
            detail="Invalid previous closing price"
        )

    change = current_price - previous_close

    change_percentage = (
        change / previous_close
    ) * 100

    is_indian = symbol in INDIAN_STOCKS

    nyse_stocks = {"JPM", "V", "DIS", "CRM"}

    if is_indian:
        exchange = "NSE"
    elif symbol in nyse_stocks:
        exchange = "NYSE"
    else:
        exchange = "NASDAQ"

    return {
        "symbol": symbol,

        "market": "India" if is_indian else "US",

        "exchange": exchange,

        "currency": "INR" if is_indian else "USD",

        "price": round(current_price, 2),

        "previous_close": round(previous_close, 2),

        "open": round(float(latest["Open"]), 2),

        "high": round(float(latest["High"]), 2),

        "low": round(float(latest["Low"]), 2),

        "change": round(change, 2),

        "change_percent": round(change_percentage, 2),

        "volume": (
            int(latest["Volume"])
            if pd.notna(latest["Volume"])
            else None
        ),

        "trading_date": data.index[-1].strftime(
            "%Y-%m-%d"
        ),

        "fetched_at": datetime.now(
            timezone.utc
        ).isoformat(),

        "source": "Yahoo Finance",

        "data_type": "Latest available quote",
        "interval": interval,
        "bar_time": as_of,

        "real_time_verified": False
    }