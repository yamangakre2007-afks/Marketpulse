const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api/v1";

// Common API Request

async function fetchData(endpoint, signal) {
    const response = await fetch(
        `${API_BASE_URL}${endpoint}`, {
            method: "GET",
            headers: {
                Accept: "application/json",
            },
            signal,
        }
    );

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));

        throw new Error(
            errorData.detail ||
            `API request failed: ${response.status}`
        );
    }

    return response.json();
}

// Fetch Stock Quote

export async function getStockQuote(symbol, signal) {
    return fetchData(
        `/stocks/${encodeURIComponent(symbol)}`,
        signal
    );
}

// Fetch Historical Candlestick Data

export async function getHistoricalData(
    symbol,
    period = "3M",
    signal
) {
    return fetchData(
        `/history/${encodeURIComponent(symbol)}?period=${encodeURIComponent(period)}`,
        signal
    );
}

// Fetch All Supported Stocks

export async function getAvailableStocks(signal) {
    return fetchData("/stocks/", signal);
}