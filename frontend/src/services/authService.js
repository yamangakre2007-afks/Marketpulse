const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL ||
    "http://127.0.0.1:8000/api/v1"
).replace(/\/+$/, "");


// Handle API requests

async function authRequest(endpoint, options = {}) {
    let response;

    try {
        response = await fetch(
            `${API_BASE_URL}/auth${endpoint}`, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...options.headers,
                },
                signal: AbortSignal.timeout(15000),
            }
        );
    } catch (error) {
        if (error.name === "TimeoutError") {
            throw new Error(
                "Request timed out. Please try again."
            );
        }

        throw new Error(
            "Unable to connect to the MarketPulse server."
        );
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        let message = "Something went wrong.";

        if (data && typeof data.detail === "string") {
            message = data.detail;
        }

        if (data && Array.isArray(data.detail)) {
            message = data.detail
                .map((item) => item.msg)
                .join(", ");
        }

        const error = new Error(message);
        error.status = response.status;

        throw error;
    }

    if (!data) {
        throw new Error("Invalid server response.");
    }

    return data;
}


// Register user

export async function registerUser(
    fullName,
    email,
    password
) {
    return authRequest("/register", {
        method: "POST",
        body: JSON.stringify({
            full_name: fullName.trim(),
            email: email.trim().toLowerCase(),
            password,
        }),
    });
}


// Login user

export async function loginUser(email, password) {
    return authRequest("/login", {
        method: "POST",
        body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
        }),
    });
}


// Get authenticated user

export async function getCurrentUser(token) {
    return authRequest("/me", {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
}