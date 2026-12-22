import { useCallback, useEffect, useState, useRef } from "react";

export const money = (n, currency) => n == null ? "—" :
  Number(n).toLocaleString(currency === "INR" ? "en-IN" : "en-US", {style:"currency", currency});

const root = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/+$/, "") + "/auth/session";

export async function request(path, method = "GET", payload) {
  const response = await fetch(root + path, {
    credentials: "include", method, cache: "no-store",
    headers: {"X-MarketPulse":"1","Content-Type":"application/json"},
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(35000),
  });
  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error("Session ended. Reload to sign in.");
  if (!response.ok || !data) {
    throw new Error(typeof data?.detail === "string" ? data.detail : "Request failed. Check your inputs and connection.");
  }
  return data;
}

export function useResource(path, interval = 0) {
  const [state, setState] = useState({});
  const sequence = useRef(0);
  const refresh = useCallback(async () => {
    const id = ++sequence.current;
    try {
      const data = await request(path);
      if (sequence.current === id) setState({path, data});
    } catch (err) {
      if (sequence.current === id) setState({path, error: err.message});
    }
  }, [path]);
  useEffect(() => {
    const start = setTimeout(refresh, 0);
    const timer = interval && setInterval(refresh, interval);
    return () => { clearTimeout(start); clearInterval(timer); };
  }, [refresh, interval]);
  return { ...(state.path === path ? state : {}), refresh };
}
