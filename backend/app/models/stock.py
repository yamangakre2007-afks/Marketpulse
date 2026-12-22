from datetime import datetime

from sqlalchemy import (
    String,
    DateTime,
    UniqueConstraint,
    func,
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
)

from app.core.database import Base


class Stock(Base):

    __tablename__ = "stocks"

    __table_args__ = (
        UniqueConstraint(
            "symbol",
            "exchange",
            name="uq_stock_symbol_exchange"
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    symbol: Mapped[str] = mapped_column(
        String(30),
        nullable=False,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    exchange: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    market: Mapped[str] = mapped_column(
        String(30),
        nullable=False
    )

    currency: Mapped[str] = mapped_column(
        String(3),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )