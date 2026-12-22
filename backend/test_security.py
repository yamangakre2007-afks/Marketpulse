import secrets
from app.core.security import (
    hash_password,
    verify_password
)


def test_password_security():

    password = secrets.token_urlsafe(24)

    hashed = hash_password(password)

    assert hashed != password

    assert verify_password(
        password, hashed
    ) is True

    assert verify_password(
        "WrongPassword", hashed
    ) is False

    print("\n==============================")
    print("MarketPulse Security Test")
    print("==============================")

    print("Password hashing: SUCCESS")
    print("Correct password: ACCEPTED")
    print("Wrong password: REJECTED")

    print("==============================\n")


if __name__ == "__main__":
    test_password_security()