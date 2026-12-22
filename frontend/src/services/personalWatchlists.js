const base = (
    import.meta.env.VITE_API_BASE_URL ||
    "/api/v1"
).replace(/\/+$/, "");

const url = base + "/auth/session/watchlists";

export async function watchlists(
    method = "GET",
    path = "",
    body,
    signal
) {
    let response;

    try {
        response = await fetch(url + path, {
            method,
            credentials: "include",

            headers: {
                "X-MarketPulse": "1",
                "Content-Type": "application/json",
            },

            body: body ?
                JSON.stringify(body) :
                undefined,

            cache: "no-store",

            signal: signal || AbortSignal.timeout(15000),
        });
    } catch (error) {
        if (error.name === "AbortError") {
            throw error;
        }

        throw new Error("Could not reach FastAPI. Check the server, then reload the lists.", {cause: error});
    }

    if (response.status === 204) {
        return null;
    }

    const data = await response
        .json()
        .catch(() => null);

    if (response.status === 401) {
        throw new Error(
            "Session expired. Refresh the page and sign in again."
        );
    }

    if (!response.ok || !data) {
        let message = "Watchlist request failed";

        if (data && typeof data.detail === "string") {
            message = data.detail;
        }

        throw new Error(message);
    }

    return data;
}