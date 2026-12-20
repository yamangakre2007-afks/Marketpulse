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
    title="MarketPulse API",

    description=(
        "Financial Analytics and Portfolio "
        "Intelligence Platform"
    ),

    version="1.3.0"
)


# Allowed Frontend URLs

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]


# CORS Configuration

app.add_middleware(
    CORSMiddleware,

    allow_origins=origins,

    allow_credentials=True,

    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],

    allow_headers=["*"],
)


# Register API Routers

app.include_router(stocks_router)

app.include_router(history_router)

app.include_router(markets_router)


# Home Endpoint

@app.get("/", tags=["General"])
def home():

    return {
        "application": "MarketPulse",

        "message": "MarketPulse Backend is Running",

        "version": "1.3.0",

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
app.include_router(session_router)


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