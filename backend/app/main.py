from app.api.admin import router as admin_router
from app.api.portfolio import router as portfolio_router
from app.api.research import router as research_router
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import os
from app.services.alerts import lifespan
from app.api.watchlist import router as watchlist_router
from app.api.browser_session import router as session_router
from app.api.auth import router as auth_router
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.exception_handlers import (
    request_validation_exception_handler,
)
from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from datetime import datetime, timezone

from app.api.stocks import router as stocks_router

from app.api.history import router as history_router

from app.api.markets import router as markets_router


# Application Configuration

app = FastAPI(
    lifespan=lifespan,
    title="MarketPulse API",

    description=(
        "Financial Analytics and Portfolio "
        "Intelligence Platform"
    ),

    version="2.0.0"
)


# Allowed Frontend URLs

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]


# CORS Configuration
origins.extend(url.strip() for url in os.getenv("FRONTEND_ORIGINS", "").split(",") if url.strip())

app.add_middleware(
    CORSMiddleware,

    allow_origins=origins,

    allow_credentials=True,

    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],

    allow_headers=["Content-Type","Authorization","X-MarketPulse"],
)


@app.middleware("http")
async def response_headers(request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "same-origin"
    if request.url.path.startswith("/api/v1/auth"):
        response.headers["Cache-Control"] = "no-store"
    return response


# Register API Routers

app.include_router(stocks_router)

app.include_router(history_router)

app.include_router(markets_router)


# Home Endpoint

@app.get("/api/v1", tags=["General"])
def home():

    return {
        "application": "MarketPulse",

        "message": "MarketPulse Backend is Running",

        "version": "2.0.0",

        "developer": "Yaman Gakre",

        "supported_markets": [
            "India",
            "United States"
        ],

        "features": [
            "Stock Quotes",
            "Historical Market Data",
            "Candlestick Data",
            "Market Indices",
            "Index Data Caching"
        ],

        "documentation": "/docs"
    }


# Health Check

@app.get("/api/v1/health", tags=["General"])
def health_check():

    return {
        "status": "healthy",

        "server": "online",

        "timestamp": datetime.now(
            timezone.utc
        ).isoformat()
    }

app.include_router(auth_router)
app.include_router(admin_router)
app.include_router(session_router)
app.include_router(watchlist_router)


@app.exception_handler(RequestValidationError)
async def validation_error_handler(request, exc):

    if request.url.path.startswith("/api/v1/auth/"):
        return JSONResponse(
            status_code=422,
            content={
                "detail": [
                    {
                        "loc": list(error["loc"]),
                        "msg": error["msg"],
                        "type": error["type"]
                    }
                    for error in exc.errors()
                ]
            }
        )

    return await request_validation_exception_handler(
        request, exc
    )



app.include_router(portfolio_router)
app.include_router(research_router)

# Static build is optional during Vite development.
static = Path(__file__).resolve().parents[1] / "public"
if (static / "index.html").is_file():
    app.mount("/", StaticFiles(directory=static, html=True), name="site")
