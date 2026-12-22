import { useEffect, useState } from "react";

import {
  Search,
  RefreshCw,
  Star,
  Building2,
  ChartNoAxesCombined,
  TrendingUp,
  TrendingDown,
  Activity,
  Globe,
} from "lucide-react";

import {
  stocks as directory,
  stockStatistics,
} from "../data/marketData";

import { generateChartData } from "../data/chartData";

import { sectorMap } from "../utils/marketAnalytics";

import {useMarket} from "../context/MarketContext";
import StockChart from "../components/charts/StockChart";

import { watchlists } from "../services/personalWatchlists";

function stockKey(stock) {
  return stock.exchange + ":" + stock.symbol;
}

function StockExplorer({
  selectedStock: selection,
  setSelectedStock,
}) {
  const {availableStocks} = useMarket();
  const quotes = new Map(availableStocks.map(item=>[item.symbol,item]));
  const stocks = directory.map(stock=>quotes.get(stock.symbol) || stock);
  const selectedStock = quotes.get(selection.symbol) || directory.find(s=>s.symbol===selection.symbol) || selection;
  const [search, setSearch] = useState("");

  const [market, setMarket] = useState("All");

  const [lists, setLists] = useState([]);
  const [listId, setListId] = useState("");
  const [busy, setBusy] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);

  const current = lists.find(row => String(row.id) === listId) || lists[0];
  const saved = new Map(
    current ? current.stocks.map(item => [stockKey(item), item]) : []
  );

  useEffect(() => {
    let active = true;
    watchlists()
      .then(rows => {
        if (active) setLists(rows);
      })
      .catch(err => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => { active = false; };
  }, [revision]);

  function reloadLists() {
    setError("");
    setNotice("");
    setBusy(true);
    setRevision(n => n + 1);
  }

  async function toggle(stock) {
    if (!current || busy) return;
    const item = saved.get(stockKey(stock));
    const path = "/" + current.id + "/stocks";
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const updated = item
        ? await watchlists("DELETE", path + "/" + item.id)
        : await watchlists("POST", path, {
            symbol: stock.symbol,
            exchange: stock.exchange,
          });
      setLists(rows => rows.map(row => row.id === updated.id ? updated : row));
      setNotice(stock.symbol + (item ? " removed from " : " added to ") + updated.name + ".");
    } catch (err) {
      setError(err.message + " Refresh lists before trying again.");
    } finally {
      setBusy(false);
    }
  }

  function starButton(stock, compact = false) {
    const included = saved.has(stockKey(stock));
    const label = current
      ? (included ? "Remove " : "Add ") + stock.symbol +
        (included ? " from " : " to ") + current.name
      : "Choose a watchlist first";
    return (
      <button
        type="button"
        disabled={busy || !current}
        onClick={() => toggle(stock)}
        aria-label={label}
        title={label}
        aria-pressed={included}
        className={"inline-flex items-center justify-center gap-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-default cursor-pointer " +
          (compact
            ? "p-2 shrink-0 " + (included ? "text-[#E9B65B]" : "text-slate-400 hover:text-[#E9B65B]")
            : "px-4 py-2.5 text-sm font-medium " + (included
              ? "bg-[#E9B65B]/10 text-[#E9B65B] border border-[#E9B65B]/30"
              : "bg-[#E9B65B] text-[#090E17]"))}
      >
        <Star size={17} fill={included ? "currentColor" : "none"} />
        {!compact && (included ? "Remove from list" : "Add to watchlist")}
      </button>
    );
  }

  const filteredStocks = stocks.filter((stock) => {
    const searchMatch =
      stock.symbol
        .toLowerCase()
        .includes(search.trim().toLowerCase()) ||
      stock.name
        .toLowerCase()
        .includes(search.trim().toLowerCase());

    const marketMatch =
      market === "All" ||
      (market === "India" &&
        stock.exchange === "NSE") ||
      (market === "US" &&
        ["NASDAQ", "NYSE"].includes(stock.exchange));

    return searchMatch && marketMatch;
  });

  const chartData = generateChartData(selectedStock);

  const latestCandle = chartData[chartData.length - 1];

  const previousCandle = chartData[chartData.length - 2];

  const high52Week = Math.max(
    ...chartData.map((item) => item.high)
  );

  const low52Week = Math.min(
    ...chartData.map((item) => item.low)
  );

  const rangePosition =
    high52Week === low52Week
      ? 50
      : ((selectedStock.price - low52Week) /
          (high52Week - low52Week)) *
        100;

  const dayPosition =
    latestCandle.high === latestCandle.low
      ? 50
      : ((selectedStock.price - latestCandle.low) /
          (latestCandle.high - latestCandle.low)) *
        100;

  const sectorEntry =
    Object.entries(sectorMap).find(([, symbols]) =>
      symbols.includes(selectedStock.symbol)
    );
  const sector = sectorEntry ? sectorEntry[0] : "Other";

  const statistics =
    stockStatistics[selectedStock.symbol] || {};

  const isPositive = selectedStock.change >= 0;

  const isIndian = selectedStock.exchange === "NSE";

  function formatPrice(value) {
    return value.toLocaleString(
      isIndian ? "en-IN" : "en-US",
      {
        style: "currency",
        currency: isIndian ? "INR" : "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  }

  const stockDetails = [
    {
      title: "Open",
      value: formatPrice(latestCandle.open),
    },
    {
      title: "Previous Close",
      value: formatPrice(previousCandle.close),
    },
    {
      title: "Day High",
      value: formatPrice(latestCandle.high),
    },
    {
      title: "Day Low",
      value: formatPrice(latestCandle.low),
    },
    {
      title: "52 Week High",
      value: formatPrice(high52Week),
    },
    {
      title: "52 Week Low",
      value: formatPrice(low52Week),
    },
    {
      title: "Market Cap",
      value: statistics.marketCap || '—',
    },
    {
      title: "Volume",
      value: statistics.volume == null ? "—" : statistics.volume + "M",
    },
  ];

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div>

        <h1 className="text-2xl font-semibold">
          Stock Explorer
        </h1>

        <p className="text-sm text-slate-400 mt-2">
          Quotes may be delayed. DEMO marks illustrative fallback prices. Statistics and ranges are illustrative.
        </p>

      </div>

      <div className="rounded-xl border border-[#233044] bg-[#111A27] p-4">
        <div className="flex items-center flex-wrap gap-3">
          <label htmlFor="explorer-list" className="flex items-center gap-2 text-sm font-semibold">
            <Star size={16} className="text-[#E9B65B]" /> Watchlist
          </label>
          <select
            id="explorer-list"
            value={current ? String(current.id) : ""}
            disabled={busy || !current}
            onChange={event => {
              setListId(event.target.value);
              setNotice("");
              setError("");
            }}
            className="min-w-0 max-w-full flex-1 sm:flex-none sm:w-60 text-sm rounded-lg bg-[#090E17] border border-[#233044] px-3 py-2"
          >
            {!current && <option value="">{busy ? "Loading…" : "No list selected"}</option>}
            {lists.map(row => (
              <option key={row.id} value={row.id}>{row.name} ({row.stocks.length})</option>
            ))}
          </select>
          <button type="button" disabled={busy} onClick={reloadLists}
            aria-label="Refresh lists" title="Refresh lists"
            className="p-2 text-slate-400 hover:text-white">
            <RefreshCw size={16} className={busy ? "animate-spin" : ""} />
          </button>
          <span role="status" className="text-xs text-slate-400 break-words min-w-0">
            {busy ? "Syncing…" : notice || (current
              ? "Gold stars show stocks saved in this list."
              : !error && "Open Watchlist in the sidebar and choose New list to get started.")}
          </span>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-[#F87171]">{error}</p>}
      </div>

      {/* Main Layout */}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">

        {/* Company Directory */}

        <div className="xl:col-span-3 min-w-0">

          <div className="bg-[#111A27] border border-[#233044] rounded-xl overflow-hidden">

            <div className="p-4 border-b border-[#233044]">

              <div className="flex items-center justify-between mb-4">

                <h2 className="font-semibold">
                  All Stocks
                </h2>

                <span className="text-xs bg-[#233044] px-2 py-1 rounded text-slate-400">
                  {filteredStocks.length}
                </span>

              </div>

              {/* Search */}

              <div className="flex items-center gap-2 bg-[#090E17] border border-[#233044] p-3 rounded-lg">

                <Search
                  size={17}
                  className="text-slate-500"
                />

                <input
                  type="text"
                  placeholder="Search stocks..."
                  aria-label="Search stocks"
                  value={search}
                  onChange={(event) =>
                    setSearch(event.target.value)
                  }
                  className="bg-transparent text-sm outline-none w-full min-w-0"
                />

              </div>

              {/* Filters */}

              <div className="flex gap-2 mt-4">

                {["All", "India", "US"].map((item) => (
                  <button
                    key={item}
                    onClick={() => setMarket(item)}
                    className={`
                      flex-1 py-2 rounded-md
                      text-xs cursor-pointer
                      transition-colors

                      ${
                        market === item
                          ? "bg-[#E9B65B]/15 text-[#E9B65B]"
                          : "bg-[#162131] text-slate-400 hover:text-white"
                      }
                    `}
                  >
                    {item}
                  </button>
                ))}

              </div>

            </div>

            {/* Stock List */}

            <div className="max-h-[650px] overflow-y-auto">

              {filteredStocks.map((stock) => (
                <div
                  key={stockKey(stock)}
                  className={"flex items-center pr-2 border-b border-[#1C293B] " +
                    (stockKey(selectedStock) === stockKey(stock)
                      ? "bg-[#E9B65B]/10" : "hover:bg-[#162131]")}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedStock(stock)}
                    className="min-w-0 flex-1 flex items-center justify-between gap-2 pl-4 py-4 pr-1 cursor-pointer"
                  >
                    <span className="text-left min-w-0">
                      <span className="block text-sm font-semibold">{stock.symbol}{!quotes.has(stock.symbol) && " · DEMO"}</span>
                      <span className="block text-xs text-slate-500 mt-1 truncate">{stock.name}</span>
                    </span>
                    <span className="text-right shrink-0 font-financial text-xs">
                      {stock.exchange === "NSE" ? "₹" : "$"}{stock.price.toFixed(2)}
                      <span className={"block mt-1 " + (stock.change >= 0 ? "text-[#35D6B1]" : "text-[#F87171]")}>
                        {stock.change >= 0 ? "+" : ""}{stock.change.toFixed(2)}%
                      </span>
                    </span>
                  </button>
                  {starButton(stock, true)}
                </div>
              ))}

              {filteredStocks.length === 0 && (
                <p className="text-center text-slate-500 text-sm py-10">
                  No stocks found
                </p>
              )}

            </div>

          </div>

        </div>

        {/* Stock Analysis Section */}

        <div className="xl:col-span-9 min-w-0 space-y-5">

          {/* Company Information */}

          <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

            <div className="flex flex-wrap justify-between items-center gap-4">

              <div className="flex items-center gap-4">

                <div className="w-14 h-14 shrink-0 rounded-xl bg-[#E9B65B]/10 border border-[#E9B65B]/20 flex items-center justify-center text-[#E9B65B]">

                  <Building2 size={27} />

                </div>

                <div>

                  <h2 className="text-xl font-semibold">
                    {selectedStock.name} · {selectedStock.available ? (selectedStock.interval === "1m" ? "1m · delayed" : "Daily") + " · " + selectedStock.tradingDate : "DEMO"}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 mt-2">

                    <span className="text-xs text-slate-400">
                      {selectedStock.exchange}
                    </span>

                    <span className="text-xs text-slate-500">
                      •
                    </span>

                    <span className="text-xs text-slate-400">
                      {sector}
                    </span>

                    <span className="flex items-center gap-1 text-xs text-slate-400">

                      <Globe size={13} />

                      {isIndian ? "India" : "USA"}

                    </span>

                  </div>

                </div>

              </div>

              <div className="flex flex-wrap items-center gap-2 min-w-0">
                {current && <span className="text-xs text-slate-400 truncate max-w-40" title={current.name}>{current.name}</span>}
                {starButton(selectedStock)}
              </div>

            </div>

            {/* Price */}

            <div className="flex flex-wrap items-center gap-4 mt-6">

              <h1 className="font-financial text-3xl font-bold">
                {formatPrice(selectedStock.price)}
              </h1>

              <div
                className={`
                  flex items-center gap-2
                  px-3 py-1.5 rounded-md
                  text-sm font-financial

                  ${
                    isPositive
                      ? "bg-[#35D6B1]/10 text-[#35D6B1]"
                      : "bg-[#F87171]/10 text-[#F87171]"
                  }
                `}
              >

                {isPositive ? (
                  <TrendingUp size={17} />
                ) : (
                  <TrendingDown size={17} />
                )}

                {isPositive ? "+" : ""}
                {selectedStock.change.toFixed(2)}%

              </div>

            </div>

          </div>

          {/* Interactive Chart */}

          <StockChart
            key={selectedStock.symbol}
            stock={selectedStock}
          />

          {/* Stock Statistics */}

          <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

            <div className="flex items-center gap-2 mb-6">

              <ChartNoAxesCombined
                size={20}
                className="text-[#E9B65B]"
              />

              <h2 className="font-semibold">
                Key Statistics
              </h2>

            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

              {stockDetails.map((item) => (
                <div
                  key={item.title}
                  className="bg-[#0C1320] border border-[#233044] rounded-lg p-4"
                >

                  <p className="text-xs text-slate-500">
                    {item.title}
                  </p>

                  <h3 className="font-financial text-base font-semibold mt-2">
                    {item.value}
                  </h3>

                </div>
              ))}

            </div>

          </div>

          {/* Price Range */}

          <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

            <div className="flex items-center gap-2 mb-6">

              <Activity
                size={20}
                className="text-[#E9B65B]"
              />

              <h2 className="font-semibold">
                Price Range
              </h2>

            </div>

            {/* Daily Range */}

            <div className="mb-8">

              <div className="flex justify-between text-xs text-slate-400 mb-3">

                <span>Day Low</span>

                <span>Day High</span>

              </div>

              <div className="relative h-2 rounded-full bg-gradient-to-r from-[#F87171] via-[#E9B65B] to-[#35D6B1]">

                <div
                  className="absolute w-4 h-4 rounded-full bg-white border-2 border-[#111A27] top-1/2 -translate-y-1/2 -translate-x-1/2"
                  style={{
                    left: `${dayPosition}%`,
                  }}
                />

              </div>

              <div className="flex justify-between text-sm font-financial mt-3">

                <span>
                  {formatPrice(latestCandle.low)}
                </span>

                <span>
                  {formatPrice(latestCandle.high)}
                </span>

              </div>

            </div>

            {/* 52 Week Range */}

            <div>

              <div className="flex justify-between text-xs text-slate-400 mb-3">

                <span>52 Week Low</span>

                <span>52 Week High</span>

              </div>

              <div className="relative h-2 rounded-full bg-gradient-to-r from-[#F87171] via-[#E9B65B] to-[#35D6B1]">

                <div
                  className="absolute w-4 h-4 rounded-full bg-white border-2 border-[#111A27] top-1/2 -translate-y-1/2 -translate-x-1/2"
                  style={{
                    left: `${rangePosition}%`,
                  }}
                />

              </div>

              <div className="flex justify-between font-financial text-sm mt-3">

                <span>
                  {formatPrice(low52Week)}
                </span>

                <span>
                  {formatPrice(high52Week)}
                </span>

              </div>

            </div>

            <p className="text-xs text-slate-500 mt-6">
              Price ranges are calculated using illustrative
              historical data.
            </p>

          </div>

        </div>

      </div>

    </div>
  );
}

export default StockExplorer;