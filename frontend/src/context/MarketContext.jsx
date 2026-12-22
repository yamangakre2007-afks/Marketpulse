import { pollQuotes } from "../utils/quotePolling";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { stocks as stockDirectory } from "../data/marketData";

const MarketContext = createContext(null);

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "/api/v1";

export function MarketProvider({ children }) {
  const [quotes, setQuotes] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [lastUpdated, setLastUpdated] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const [failedStocks, setFailedStocks] = useState([]);

  // Fetch all supported stock prices

  useEffect(() => {
    const controller = new AbortController();

    let pending = false;

    async function fetchStocks() {
      if (pending || controller.signal.aborted) return;

      pending = true;

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_BASE_URL}/stocks/bulk`,
          {
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(
            "Unable to retrieve stock prices."
          );
        }

        const data = await response.json();

        if (!Array.isArray(data.stocks)) {
          throw new Error(
            "Invalid market data response."
          );
        }

        if (!controller.signal.aborted) {
          setQuotes(data.stocks);

          setLastUpdated(data.fetched_at);

          setFailedStocks(data.failed_stocks || []);
        }

      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Market API Error:", err);

        setError(
          "Market data unavailable. Check your backend connection."
        );

      } finally {
        pending = false;

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    const stopPolling = pollQuotes(fetchStocks);
    return () => {
      stopPolling();
      controller.abort();
    };
  }, [refreshKey]);

  // Combine company information with genuine prices

  const stocks = useMemo(() => {
    const quoteMap = new Map(
      quotes.map((quote) => [
        quote.symbol,
        quote,
      ])
    );

    return stockDirectory.map((stock) => {
      const quote = quoteMap.get(stock.symbol);

      if (
        !quote ||
        !quote.available ||
        !Number.isFinite(quote.price) ||
        !Number.isFinite(quote.change_percent)
      ) {
        return {
          symbol: stock.symbol,
          name: stock.name,
          exchange: stock.exchange,
          available: false,
          price: null,
          change: null,
          volume: null,
        };
      }

      return {
        symbol: stock.symbol,

        name: stock.name,

        exchange: quote.exchange,

        market: quote.market,

        currency: quote.currency,

        price: quote.price,

        change: quote.change_percent,

        absoluteChange: quote.change,

        previousClose: quote.previous_close,

        open: quote.open,

        high: quote.high,

        low: quote.low,

        volume: quote.volume,

        tradingDate: quote.trading_date,
        interval: quote.interval,
        barTime: quote.bar_time,

        available: true,
      };
    });
  }, [quotes]);

  const availableStocks = stocks.filter(
    (stock) => stock.available
  );

  // Refresh manually

  function refreshStocks() {
    setRefreshKey((previous) => previous + 1);
  }

  return (
    <MarketContext.Provider
      value={{
        stocks,
        availableStocks,
        loading,
        error,
        lastUpdated,
        failedStocks,
        refreshStocks,
      }}
    >
      {children}
    </MarketContext.Provider>
  );
}

// Provider and its public hook share one context instance.
// eslint-disable-next-line react-refresh/only-export-components
export function useMarket() {
  const context = useContext(MarketContext);

  if (!context) {
    throw new Error(
      "useMarket must be used inside MarketProvider"
    );
  }

  return context;
}