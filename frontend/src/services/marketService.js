const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api/v1";

export async function getMarketIndices(signal) {
    const response = await fetch(
        `${API_BASE_URL}/markets/indices`, {
            method: "GET",

            headers: {
                Accept: "application/json",
            },

            signal,
        }
    );

    if (!response.ok) {
        throw new Error(
            "Unable to fetch market indices"
        );
    }

    const data = await response.json();

    if (!Array.isArray(data.indices)) {
        throw new Error(
            "Invalid market data response"
        );
    }

    return data;
}