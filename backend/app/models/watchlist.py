from datetime import datetime

from sqlalchemy import (
    String,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    func,
)

from sqlalchemy.orm import (
    Mapped,
    mapped_column,
)

from app.core.database import Base


# ==========================================
# WATCHLIST MODEL
# ==========================================

class Watchlist(Base):

    __tablename__ = "watchlists"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "name",
            name="uq_user_watchlist_name"
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        nullable=False
    )


# ==========================================
# WATCHLIST ITEM MODEL
# ==========================================

class WatchlistItem(Base):

    __tablename__ = "watchlist_items"

    __table_args__ = (
        UniqueConstraint(
            "watchlist_id",
            "stock_id",
            name="uq_watchlist_stock"
        ),
    )

    id: Mapped[int] = mapped_column(
        primary_key=True
    )

    watchlist_id: Mapped[int] = mapped_column(
        ForeignKey(
            "watchlists.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    stock_id: Mapped[int] = mapped_column(
        ForeignKey(
            "stocks.id",
            ondelete="RESTRICT"
        ),
        nullable=False,
        index=True
    )

    added_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )