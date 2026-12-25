from time import time
from app.core.activity import is_admin

import jwt

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
    Response,
)

from sqlalchemy.orm import Session

from app.api.auth import login_user
from app.core.config import settings
from app.core.database import get_db
from app.core.security import token_identity
from app.models.user import User
from app.schemas.user import UserLogin, UserResponse


COOKIE = "marketpulse_session"

PATH = "/api/v1/auth/session"


def browser_request(
    request: Request,
    response: Response
):
    if request.headers.get("X-MarketPulse") != "1":
        raise HTTPException(
            status_code=403,
            detail="Missing browser request header"
        )

    response.headers["Cache-Control"] = "no-store"


router = APIRouter(
    prefix=PATH,
    tags=["Browser session"],
    dependencies=[Depends(browser_request)]
)


class BrowserSession(UserResponse):
    expires_at: int
    is_admin: bool


def session_info(user: User, token: str):

    claims = jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[settings.ALGORITHM],
        options={
            "require": ["exp", "sub", "type", "iat"]
        }
    )

    profile = UserResponse.model_validate(user)

    return BrowserSession(
        **profile.model_dump(),
        is_admin=is_admin(user),
        expires_at=claims["exp"]
    )


# LOGIN SESSION

@router.post("", response_model=BrowserSession)
def sign_in(
    credentials: UserLogin,
    request: Request,
    response: Response,
    db: Session = Depends(get_db)
):

    result = login_user(
        credentials=credentials,
        db=db
    )

    token = result["access_token"]

    profile = session_info(
        result["user"],
        token
    )

    local_http = (
        request.url.scheme == "http"
        and request.url.hostname in (
            "localhost",
            "127.0.0.1",
            "::1"
        )
    )

    response.set_cookie(
        key=COOKIE,
        value=token,
        path=PATH,
        max_age=max(
            0,
            profile.expires_at - int(time())
        ),
        httponly=True,
        secure=not local_http,
        samesite="strict"
    )

    return profile


# RESTORE SESSION

@router.get("", response_model=BrowserSession)
def restore_session(
    request: Request,
    db: Session = Depends(get_db)
):

    token = request.cookies.get(COOKIE)

    user_id = (
        token_identity(token)
        if token else None
    )

    user = (
        db.get(User, user_id[0])
        if user_id else None
    )

    if user is None or user.session_version != user_id[1] or not user.is_active:
        raise HTTPException(
            status_code=401,
            detail="Sign in again"
        )

    try:
        return session_info(user, token)

    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Session expired"
        ) from None


# LOGOUT

@router.post("/logout")
def sign_out(response: Response):

    response.delete_cookie(
        key=COOKIE,
        path=PATH,
        httponly=True,
        samesite="strict"
    )

    return {
        "signed_out": True
    }