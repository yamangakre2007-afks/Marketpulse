import yfinance as yf

# Indian Stock
reliance = yf.Ticker("RELIANCE.NS")

# US Stock
apple = yf.Ticker("AAPL")

# Fetch historical data
reliance_data = reliance.history(
    period="5d",
    auto_adjust=False
)

apple_data = apple.history(
    period="5d",
    auto_adjust=False
)

print("\n===== RELIANCE INDUSTRIES =====\n")

print(
    reliance_data[
        ["Open", "High", "Low", "Close", "Volume"]
    ]
)

print("\n===== APPLE INC =====\n")

print(
    apple_data[
        ["Open", "High", "Low", "Close", "Volume"]
    ]
)

if not reliance_data.empty:
    print(
        "\nLatest Reliance Price: ₹",
        round(reliance_data["Close"].iloc[-1], 2)
    )

if not apple_data.empty:
    print(
        "\nLatest Apple Price: $",
        round(apple_data["Close"].iloc[-1], 2)
    )