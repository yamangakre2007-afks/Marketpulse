from fastapi import APIRouter, HTTPException

from app.services.market_service import (
    get_market_indices
)


router = APIRouter(
    prefix="/api/v1/markets",
    tags=["Market Overview"]
)


# Get Market Indices

@router.get("/indices")
def fetch_market_indices():

    data = get_market_indices()

    if data["available_indices"] == 0:

        raise HTTPException(
            status_code=503,
            detail="Market indices temporarily unavailable"
        )

    return data