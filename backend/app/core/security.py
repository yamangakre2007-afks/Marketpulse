from datetime import datetime, timedelta, timezone
from typing import Optional

import jwt

from argon2 import PasswordHasher
from argon2.exceptions import (
    InvalidHashError,
    VerificationError,
)

from app.core.config import settings


# Password security

password_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:

    try:
        return password_hasher.verify(
            hashed_password,
            plain_password
        )

    except (VerificationError, InvalidHashError):
        return False


# JWT token creation

def create_access_token(
    user_id: int,
    expires_delta: Optional[timedelta] = None, *, version: int = 0
) -> str:

    now = datetime.now(timezone.utc)

    if expires_delta is None:
        expires_delta = timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )

    payload = {
        "sub": str(user_id), "version": version,
        "iat": now,
        "exp": now + expires_delta,
        "type": "access",
    }

    return jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )


# JWT token verification

def token_identity(token: str):

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM],
            options={
                "require": ["sub", "iat", "exp", "type"]
            }
        )

        if payload["type"] != "access":
            return None

        user_id = int(payload["sub"])

        if user_id <= 0:
            return None

        return user_id, payload.get("version", 0)

    except (jwt.InvalidTokenError, ValueError, TypeError):
        return None

def verify_access_token(token: str) -> Optional[int]:
    identity = token_identity(token)
    return identity[0] if identity else None
