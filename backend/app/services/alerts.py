"""One-shot checks against provider quotes, independent of open browser tabs."""
import logging
from datetime import datetime, timezone
from decimal import Decimal
from threading import Event, Thread
from contextlib import asynccontextmanager
import os

from sqlalchemy import select, update
from app.core.database import SessionLocal
from app.models.portfolio import Alert
from app.services.stock_service import get_stock_data


def check_alerts():
    with SessionLocal() as db:
        symbols = list(db.scalars(select(Alert.symbol).where(Alert.fired.is_(None)).distinct()))
    for symbol in symbols:
        try:
            value = Decimal(str(get_stock_data(symbol)["price"]))
            if not value.is_finite() or value <= 0:
                continue
            with SessionLocal.begin() as db:
                db.execute(update(Alert).where(
                    Alert.symbol == symbol, Alert.fired.is_(None),
                    ((Alert.direction == "above") & (Alert.target <= value)) |
                    ((Alert.direction == "below") & (Alert.target >= value))
                ).values(fired=datetime.now(timezone.utc), hit_price=value))
        except Exception:
            logging.warning("Unable to check %s. Retrying next cycle.", symbol)


def run(stop):
    while not stop.is_set():
        try:
            check_alerts()
        except Exception:
            logging.exception("Alert polling failed")
        stop.wait(60)


@asynccontextmanager
async def lifespan(app):
    stop = Event()
    if os.getenv("ALERT_WORKER", "1") == "1":
        Thread(target=run, args=(stop,), daemon=True).start()
    try:
        yield
    finally:
        stop.set()
