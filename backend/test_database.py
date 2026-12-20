from sqlalchemy import text

from app.core.database import engine


def test_connection():
    with engine.connect() as connection:
        result = connection.execute(
            text("SELECT current_database(), current_user")
        )

        database, username = result.one()

        print("\n==============================")
        print("MarketPulse Database")
        print("==============================")
        print("Connection successful!")
        print("Database:", database)
        print("Username:", username)
        print("==============================\n")


if __name__ == "__main__":
    test_connection()