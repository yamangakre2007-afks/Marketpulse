import {
  useState,
  useEffect,
} from "react";

import {
  Globe,
  RefreshCw,
  AlertTriangle,
  Database,
} from "lucide-react";

import MarketIndexCard from "./MarketIndexCard";

import {
  getMarketIndices,
} from "../../services/marketService";

import {
  useSettings,
} from "../../context/SettingsContext";

function MarketOverview() {
  const { settings } = useSettings();

  const [selectedMarket, setSelectedMarket] =
    useState(settings.defaultMarket);

  const [indices, setIndices] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [lastUpdated, setLastUpdated] =
    useState(null);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const markets = ["All", "India", "US"];

  // Fetch Market Indices

  useEffect(() => {
    const controller = new AbortController();

    let pending = false;

    async function loadIndices() {
      if (pending || controller.signal.aborted) {
        return;
      }

      pending = true;

      try {
        setLoading(true);
        setError("");

        const data = await getMarketIndices(
          controller.signal
        );

        if (!controller.signal.aborted) {
          setIndices(data.indices);

          setLastUpdated(data.fetched_at);
        }

      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          "Unable to fetch market indices. Check your backend."
        );

      } finally {
        pending = false;

        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadIndices();

    // Refresh every five minutes

    const timer = setInterval(
      loadIndices,
      300000
    );

    return () => {
      controller.abort();

      clearInterval(timer);
    };
  }, [refreshKey]);

  // Market Filter

  const filteredIndices = indices.filter((index) => {
    if (selectedMarket === "India") {
      return index.country === "IND";
    }

    if (selectedMarket === "US") {
      return index.country === "US";
    }

    return true;
  });

  function refreshMarkets() {
    setRefreshKey((previous) => previous + 1);
  }

  return (
    <section className="mb-6">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">

        <div>

          <div className="flex flex-wrap items-center gap-3">

            <Globe
              size={20}
              className="text-[#E9B65B]"
            />

            <h2 className="text-lg font-semibold">

              Market Overview

            </h2>

            <span className="flex items-center gap-1 text-[10px] bg-[#35D6B1]/10 text-[#35D6B1] px-2 py-1 rounded">

              <Database size={12} />

              DAILY DATA

            </span>

            <button
              onClick={refreshMarkets}
              disabled={loading}
              title="Refresh market data"
              aria-label="Refresh market data"
              className="text-slate-400 hover:text-[#E9B65B] cursor-pointer"
            >

              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />

            </button>

          </div>

          {lastUpdated && (

            <p className="text-xs text-slate-500 mt-2">

              Yahoo Finance · Fetched{" "}

              {new Date(lastUpdated).toLocaleTimeString(
                "en-IN",
                {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                }
              )}

              {" "}· May be delayed

            </p>

          )}

        </div>

        {/* Filters */}

        <div className="flex items-center gap-1 bg-[#111A27] border border-[#233044] p-1 rounded-lg">

          {markets.map((market) => (
            <button
              key={market}
              onClick={() =>
                setSelectedMarket(market)
              }
              aria-pressed={selectedMarket === market}
              className={`
                px-4 py-1.5
                text-xs font-medium
                rounded-md
                cursor-pointer
                transition-colors

                ${
                  selectedMarket === market
                    ? "bg-[#E9B65B]/15 text-[#E9B65B]"
                    : "text-slate-400 hover:text-white"
                }
              `}
            >

              {market}

            </button>
          ))}

        </div>

      </div>

      {/* Loading Skeleton */}

      {loading && indices.length === 0 && (

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-3">

          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="bg-[#111A27] border border-[#233044] rounded-xl p-4 animate-pulse"
            >

              <div className="h-4 w-24 bg-[#233044] rounded" />

              <div className="h-7 w-32 bg-[#233044] rounded mt-4" />

              <div className="h-4 w-20 bg-[#233044] rounded mt-3" />

              <div className="h-16 bg-[#233044] rounded mt-4" />

            </div>
          ))}

        </div>

      )}

      {/* Error Message */}

      {error && (

        <div className="bg-[#F87171]/10 border border-[#F87171]/20 rounded-xl p-5 mb-4">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <div className="flex items-center gap-3">

              <AlertTriangle
                size={20}
                className="text-[#F87171]"
              />

              <p className="text-sm text-[#F87171]">

                {error}

                {indices.length > 0 &&
                  " Showing previously fetched values."}

              </p>

            </div>

            <button
              onClick={refreshMarkets}
              className="text-xs bg-[#F87171]/15 text-[#F87171] px-4 py-2 rounded-lg cursor-pointer"
            >

              Try Again

            </button>

          </div>

        </div>

      )}

      {/* Genuine Market Index Cards */}

      <div
        className={`
          grid grid-cols-1
          sm:grid-cols-2
          lg:grid-cols-3
          gap-3

          ${
            selectedMarket === "All"
              ? "2xl:grid-cols-6"
              : ""
          }
        `}
      >

        {filteredIndices.map((index) => (
          <MarketIndexCard
            key={index.id}
            index={index}
          />
        ))}

      </div>

    </section>
  );
}

export default MarketOverview;