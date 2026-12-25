from app.core.activity import record
from app.core.dependencies import get_current_user
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings

from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
)

from app.models.user import User

from app.schemas.user import (
    UserRegister,
    UserResponse,
    UserLogin,
    TokenResponse,
)


router = APIRouter(
    prefix="/api/v1/auth",
    tags=["Authentication"]
)


DUMMY_HASH = hash_password(
    "dummy-password-for-login-verification"
)


# ==========================================
# USER REGISTRATION
# ==========================================

@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    user: UserRegister,
    db: Session = Depends(get_db)
):

    hashed_password = hash_password(
        user.password.get_secret_value()
    )

    statement = (
        insert(User)
        .values(
            full_name=user.full_name,
            email=user.email,
            hashed_password=hashed_password,
            is_active=True
        )
        .on_conflict_do_nothing(
            index_elements=["email"]
        )
        .returning(User)
    )

    new_user = db.scalars(statement).one_or_none()

    if new_user is None:

        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    db.commit()
    db.refresh(new_user)

    return new_user


# ==========================================
# USER LOGIN
# ==========================================

@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK
)
def login_user(
    credentials: UserLogin,
    db: Session = Depends(get_db)
):

    user = db.scalar(
        select(User).where(
            User.email == credentials.email
        )
    )

    stored_hash = (
        user.hashed_password
        if user is not None
        else DUMMY_HASH
    )

    password_valid = verify_password(
        credentials.password.get_secret_value(),
        stored_hash
    )

    if (
        user is None
        or not password_valid
        or not user.is_active
    ):

        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    access_token = create_access_token(
        user_id=user.id, version=user.session_version
    )
    record(db, "login", user.id)
    db.commit()

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "expires_in": (
            settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60
        ),
        "user": user
    }

# ==========================================
# GET CURRENT USER PROFILE
# ==========================================

@router.get(
    "/me",
    response_model=UserResponse
)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user