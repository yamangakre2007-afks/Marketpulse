from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class WatchlistName(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=100)


class StockInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    symbol: str = Field(min_length=1, max_length=30)
    exchange: str = Field(min_length=1, max_length=20)

    @field_validator("symbol", "exchange", mode="before")
    @classmethod
    def normalize(cls, value):
        return value.strip().upper() if isinstance(value, str) else value


class SavedStock(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    symbol: str
    exchange: str
    name: str
    market: str
    currency: str


class WatchlistOut(BaseModel):
    id: int
    name: str
    updated_at: datetime
    stocks: list[SavedStock]
