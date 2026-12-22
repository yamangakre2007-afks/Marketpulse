from fastapi import HTTPException
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError

from app.models.stock import Stock
from app.models.watchlist import Watchlist, WatchlistItem
from app.schemas.watchlist import WatchlistOut

# Only server-defined metadata is added to the shared stocks table.
# Existing stock records also work. Extend this mapping as coverage grows.
CATALOG = {
    ("NSE", "RELIANCE"): "Reliance Industries",
    ("NSE", "TCS"): "Tata Consultancy Services",
    ("NSE", "INFY"): "Infosys",
    ("NSE", "HDFCBANK"): "HDFC Bank",
    ("NSE", "ICICIBANK"): "ICICI Bank",
    ("NASDAQ", "AAPL"): "Apple Inc.",
    ("NASDAQ", "NVDA"): "NVIDIA Corporation",
    ("NASDAQ", "MSFT"): "Microsoft Corporation",
    ("NASDAQ", "TSLA"): "Tesla Inc.",
    ("NASDAQ", "GOOGL"): "Alphabet Inc.",
    ("NSE", "SBIN"): "State Bank of India",
    ("NSE", "ITC"): "ITC Limited",
    ("NSE", "WIPRO"): "Wipro Limited",
    ("NSE", "BHARTIARTL"): "Bharti Airtel",
    ("NSE", "LT"): "Larsen & Toubro",
    ("NSE", "MARUTI"): "Maruti Suzuki",
    ("NSE", "SUNPHARMA"): "Sun Pharmaceutical",
    ("NSE", "AXISBANK"): "Axis Bank",
    ("NSE", "BAJFINANCE"): "Bajaj Finance",
    ("NSE", "TITAN"): "Titan Company",
    ("NASDAQ", "AMZN"): "Amazon",
    ("NASDAQ", "META"): "Meta Platforms",
    ("NASDAQ", "NFLX"): "Netflix",
    ("NASDAQ", "AMD"): "Advanced Micro Devices",
    ("NASDAQ", "INTC"): "Intel Corporation",
    ("NYSE", "JPM"): "JPMorgan Chase",
    ("NYSE", "V"): "Visa Inc.",
    ("NASDAQ", "WMT"): "Walmart",
    ("NYSE", "DIS"): "Walt Disney",
    ("NYSE", "CRM"): "Salesforce",
}


def owned(db, user_id, list_id):
    row = db.scalar(select(Watchlist).where(
        Watchlist.id == list_id, Watchlist.user_id == user_id
    ).with_for_update())
    if row is None:
        raise HTTPException(404, "Watchlist not found")
    return row


def read_lists(db, user_id, list_id=None):
    stmt = (select(Watchlist, Stock)
            .outerjoin(WatchlistItem, WatchlistItem.watchlist_id == Watchlist.id)
            .outerjoin(Stock, Stock.id == WatchlistItem.stock_id)
            .where(Watchlist.user_id == user_id)
            .order_by(Watchlist.id, WatchlistItem.id))
    if list_id is not None:
        stmt = stmt.where(Watchlist.id == list_id)
    groups = {}
    for row, stock in db.execute(stmt):
        if row.id not in groups:
            groups[row.id] = dict(id=row.id, name=row.name,
                                  updated_at=row.updated_at, stocks=[])
        if stock is not None:
            groups[row.id]["stocks"].append(stock)
    return [WatchlistOut(**group) for group in groups.values()]


def save(db, row):
    try:
        db.flush()
        result = read_lists(db, row.user_id, row.id)[0]
        db.commit()
        return result
    except IntegrityError as exc:
        db.rollback()
        if getattr(exc.orig, "sqlstate", None) == "23505" or "UNIQUE constraint failed" in str(exc.orig):
            raise HTTPException(409, "Watchlist name or stock already exists") from None
        raise


def resolve_stock(db, data):
    stmt = select(Stock).where(Stock.exchange == data.exchange,
                               Stock.symbol == data.symbol)
    stock = db.scalar(stmt)
    if stock is not None:
        return stock
    name = CATALOG.get((data.exchange, data.symbol))
    if not name:
        raise HTTPException(422, "Unsupported exchange and symbol combination")
    india = data.exchange == "NSE"
    stock = Stock(exchange=data.exchange, symbol=data.symbol, name=name,
                  market="India" if india else "US", currency="INR" if india else "USD")
    try:
        with db.begin_nested():
            db.add(stock)
            db.flush()
    except IntegrityError:
        # Another request may have created the shared stock concurrently.
        stock = db.scalar(stmt)
        if stock is None:
            raise
    return stock


def add_stock(db, row, data):
    stock = resolve_stock(db, data)
    db.add(WatchlistItem(watchlist_id=row.id, stock_id=stock.id))
    row.updated_at = func.now()
    return save(db, row)


def remove_stock(db, row, stock_id):
    item = db.scalar(select(WatchlistItem).where(
        WatchlistItem.watchlist_id == row.id, WatchlistItem.stock_id == stock_id))
    if item is None:
        raise HTTPException(404, "Stock not found in this watchlist")
    db.delete(item)
    row.updated_at = func.now()
    return save(db, row)
