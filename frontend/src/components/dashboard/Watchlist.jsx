import { useState } from "react";

import {
  Star,
  Plus,
  X,
  Search,
  ArrowDownUp,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";

import {
  useMarket,
} from "../../context/MarketContext";

import useWatchlist from "../../hooks/useWatchlist";

function Watchlist({
  onSelectStock,
  selectedStock,
}) {
  const {
    stocks,
    loading,
    error,
    lastUpdated,
    refreshStocks,
  } = useMarket();

  const {
    watchlist,
    toggleWatchlist,
  } = useWatchlist();

  const [showSearch, setShowSearch] =
    useState(false);

  const [search, setSearch] =
    useState("");

  const [market, setMarket] =
    useState("All");

  const [sortOrder, setSortOrder] =
    useState("default");

  // Add stock

  function addStock(symbol) {
    if (!watchlist.includes(symbol)) {
      toggleWatchlist(symbol);
    }

    setSearch("");
    setShowSearch(false);
    setMarket("All");
  }

  // Search Stocks

  const availableStocks = stocks.filter(
    (stock) =>
      !watchlist.includes(stock.symbol) &&
      (
        stock.symbol
          .toLowerCase()
          .includes(search.trim().toLowerCase()) ||

        stock.name
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      )
  );

  // Watchlist Filtering

  const watchlistStocks = stocks.filter((stock) => {
    if (!watchlist.includes(stock.symbol)) {
      return false;
    }

    if (market === "India") {
      return stock.exchange === "NSE";
    }

    if (market === "US") {
      return ["NASDAQ", "NYSE"].includes(
        stock.exchange
      );
    }

    return true;
  });

  // Sort by actual percentage change

  if (sortOrder !== "default") {
    watchlistStocks.sort((a, b) => {
      if (!a.available) return b.available ? 1 : 0;

      if (!b.available) return -1;

      return sortOrder === "desc"
        ? b.change - a.change
        : a.change - b.change;
    });
  }

  // Price Formatting

  function formatPrice(stock) {
    if (!stock.available) return "—";

    const isIndian = stock.currency === "INR";

    return stock.price.toLocaleString(
      isIndian ? "en-IN" : "en-US",
      {
        style: "currency",

        currency: stock.currency,

        minimumFractionDigits: 2,

        maximumFractionDigits: 2,
      }
    );
  }

  return (
    <div className="bg-[#111A27] border border-[#233044] rounded-xl overflow-hidden">

      {/* Header */}

      <div className="flex items-center justify-between p-4 border-b border-[#233044]">

        <div className="flex items-center gap-2">

          <Star
            size={18}
            className="text-[#E9B65B]"
          />

          <h2 className="font-semibold">
            Watchlist
          </h2>

          <span className="text-xs text-slate-400 bg-[#233044] px-2 py-1 rounded">

            {watchlist.length}

          </span>

        </div>

        <div className="flex items-center gap-3">

          <button
            onClick={refreshStocks}
            disabled={loading}
            title="Refresh stocks"
            aria-label="Refresh stocks"
            className="text-slate-400 hover:text-white cursor-pointer"
          >

            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />

          </button>

          <button
            title="Sort by percentage"
            aria-label="Sort by percentage"
            onClick={() =>
              setSortOrder(
                sortOrder === "desc" ? "asc" : "desc"
              )
            }
            className="text-slate-400 hover:text-white cursor-pointer"
          >

            <ArrowDownUp size={17} />

          </button>

          <button
            aria-label="Add stock"
            onClick={() =>
              setShowSearch(!showSearch)
            }
            className="text-[#E9B65B] cursor-pointer"
          >

            {showSearch ? (
              <X size={19} />
            ) : (
              <Plus size={19} />
            )}

          </button>

        </div>

      </div>

      {/* Market Filters */}

      <div className="flex gap-2 px-4 py-3">

        {["All", "India", "US"].map((item) => (
          <button
            key={item}
            onClick={() => setMarket(item)}
            className={`
              px-3 py-1 rounded text-xs
              cursor-pointer transition-colors

              ${
                market === item
                  ? "bg-[#E9B65B]/15 text-[#E9B65B]"
                  : "text-slate-400 hover:bg-[#233044]"
              }
            `}
          >

            {item}

          </button>
        ))}

      </div>

      {/* Add Stock Search */}

      {showSearch && (

        <div className="px-4 pb-4">

          <div className="flex items-center gap-2 bg-[#090E17] border border-[#233044] rounded-lg p-3">

            <Search
              size={16}
              className="text-slate-400"
            />

            <input
              autoFocus
              type="text"
              placeholder="Add stock..."
              aria-label="Search stocks"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className="bg-transparent outline-none text-sm w-full min-w-0"
            />

          </div>

          <div className="max-h-44 overflow-y-auto mt-2">

            {availableStocks.map((stock) => (
              <button
                key={stock.symbol}
                onClick={() => addStock(stock.symbol)}
                className="flex items-center justify-between w-full p-3 hover:bg-[#233044] rounded-lg cursor-pointer"
              >

                <span className="text-sm">

                  {stock.symbol}

                </span>

                <Plus
                  size={16}
                  className="text-[#35D6B1]"
                />

              </button>
            ))}

            {availableStocks.length === 0 && (

              <p className="text-xs text-slate-500 py-3">
                No available stocks found.
              </p>

            )}

          </div>

        </div>

      )}

      {/* Error Message */}

      {error && (

        <div className="flex items-center gap-2 mx-4 mb-3 p-3 bg-[#F87171]/10 rounded-lg">

          <AlertTriangle
            size={16}
            className="text-[#F87171] shrink-0"
          />

          <span className="text-xs text-[#F87171]">

            {lastUpdated
              ? "Refresh failed. Showing previous prices."
              : "Unable to load market prices."}

          </span>

        </div>

      )}

      {/* Watchlist Stocks */}

      <div className="max-h-[380px] overflow-y-auto">

        {watchlistStocks.map((stock) => (
          <div
            key={stock.symbol}
            className={`
              flex items-center gap-2
              px-4 py-3
              border-t border-[#1C293B]
              transition-colors

              ${
                selectedStock.symbol === stock.symbol
                  ? "bg-[#E9B65B]/5"
                  : "hover:bg-[#162131]"
              }
            `}
          >

            <button
              onClick={() => onSelectStock(stock)}
              disabled={!stock.available}
              className="flex flex-1 min-w-0 items-center justify-between gap-2 cursor-pointer disabled:cursor-default"
            >

              <div className="text-left">

                <p className="text-sm font-semibold">

                  {stock.symbol}

                </p>

                <p className="text-[10px] text-slate-500 mt-1">

                  {stock.exchange}

                </p>

              </div>

              <div className="text-right">

                {stock.available ? (
                  <>

                    <p className="font-financial text-sm">

                      {formatPrice(stock)}

                    </p>

                    <p
                      className={`font-financial text-xs mt-1 ${
                        stock.change >= 0
                          ? "text-[#35D6B1]"
                          : "text-[#F87171]"
                      }`}
                    >

                      {stock.change >= 0 ? "+" : ""}

                      {stock.change.toFixed(2)}%

                    </p>

                  </>
                ) : (

                  <span className="text-xs text-slate-500">

                    {loading ? "Loading..." : "Unavailable"}

                  </span>

                )}

              </div>

            </button>

            <button
              onClick={() =>
                toggleWatchlist(stock.symbol)
              }
              aria-label={`Remove ${stock.symbol}`}
              className="text-slate-500 hover:text-[#F87171] cursor-pointer p-1"
            >

              <X size={14} />

            </button>

          </div>
        ))}

        {watchlistStocks.length === 0 && (

          <div className="text-center py-8">

            <Star
              size={28}
              className="mx-auto text-slate-600 mb-3"
            />

            <p className="text-sm text-slate-400">

              No stocks in this view

            </p>

            <p className="text-xs text-slate-500 mt-2">

              Use + to add stocks

            </p>

          </div>

        )}

      </div>

      {/* Data Source */}

      <div className="border-t border-[#233044] px-4 py-3">

        <p className="text-[10px] text-slate-500">

          Yahoo Finance · Daily prices · May be delayed

        </p>

        {lastUpdated && (

          <p className="text-[10px] text-slate-500 mt-1">

            Fetched:{" "}

            {new Date(lastUpdated).toLocaleTimeString()}

          </p>

        )}

      </div>

    </div>
  );
}

export default Watchlist;