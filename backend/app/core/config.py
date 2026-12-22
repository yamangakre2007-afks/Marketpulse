import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]

load_dotenv(BASE_DIR / ".env")


class Settings:
    PROJECT_NAME = "MarketPulse"
    VERSION = "1.0.0"

    DATABASE_URL = (os.getenv("DATABASE_URL") or "").replace("postgresql://", "postgresql+psycopg://", 1).replace("postgres://", "postgresql+psycopg://", 1)

    SECRET_KEY = os.getenv("SECRET_KEY")

    ALGORITHM = "HS256"

    ACCESS_TOKEN_EXPIRE_MINUTES = 30


settings = Settings()


if not settings.DATABASE_URL:
    raise RuntimeError("DATABASE_URL is missing")


if not settings.SECRET_KEY:
    raise RuntimeError("SECRET_KEY is missing")


if len(settings.SECRET_KEY) < 32:
    raise RuntimeError("SECRET_KEY is too short")