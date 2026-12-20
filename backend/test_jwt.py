from datetime import timedelta

from app.core.security import (
    create_access_token,
    verify_access_token
)


def test_jwt():

    print("\n==============================")
    print("MarketPulse JWT Security Test")
    print("==============================")

    # Test 1 — Create token

    token = create_access_token(user_id=1)

    assert isinstance(token, str)

    print("Token generation: SUCCESS")

    # Test 2 — Verify valid token

    user_id = verify_access_token(token)

    assert user_id == 1

    print("Token verification: SUCCESS")
    print("User ID:", user_id)

    # Test 3 — Invalid token

    invalid_token = verify_access_token(
        "invalid.token.value"
    )

    assert invalid_token is None

    print("Invalid token: REJECTED")

    # Test 4 — Expired token

    expired_token = create_access_token(
        user_id=1,
        expires_delta=timedelta(minutes=-1)
    )

    assert verify_access_token(expired_token) is None

    print("Expired token: REJECTED")

    print("==============================")
    print("ALL JWT TESTS PASSED")
    print("==============================\n")


if __name__ == "__main__":
    test_jwt()