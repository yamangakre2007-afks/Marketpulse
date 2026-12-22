from sqlalchemy import (Column, Integer, String, ForeignKey, Numeric, DateTime,
                        CheckConstraint, UniqueConstraint, func)
from sqlalchemy.orm import declarative_base
from alembic import op

revision = "b203ac4c3129"
down_revision = "59d8168761b8"
Base = declarative_base()
from sqlalchemy import Table
Table("users", Base.metadata, Column("id", Integer, primary_key=True))


class Trade(Base):
    __tablename__ = "trades"
    id = Column(Integer, primary_key=True)
    user_id = Column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    book = Column(String(10), nullable=False)
    symbol = Column(String(20), nullable=False)
    side = Column(String(4), nullable=False)
    quantity = Column(Integer, nullable=False)
    price = Column(Numeric(14, 4), nullable=False)
    request_id = Column(String(36), nullable=False)
    created = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    __table_args__ = (
        UniqueConstraint("user_id", "request_id"),
        CheckConstraint("quantity > 0 and price > 0"),
        CheckConstraint("side in ('BUY','SELL') and book in ('portfolio','paper')"),
    )


class Alert(Base):
    __tablename__ = "price_alerts"
    id = Column(Integer, primary_key=True)
    user_id = Column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    symbol = Column(String(20), nullable=False)
    direction = Column(String(5), nullable=False)
    target = Column(Numeric(14, 4), nullable=False)
    hit_price = Column(Numeric(14, 4))
    fired = Column(DateTime(timezone=True))
    seen = Column(DateTime(timezone=True))
    __table_args__ = (CheckConstraint("target > 0 and direction in ('above','below')"),)


def upgrade():
    Trade.__table__.create(op.get_bind())
    Alert.__table__.create(op.get_bind())


def downgrade():
    op.drop_table("price_alerts")
    op.drop_table("trades")
