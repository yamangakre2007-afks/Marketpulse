import { useEffect, useState } from "react";
import { Star, Plus, X, Search, ArrowDownUp, RefreshCw, AlertTriangle } from "lucide-react";
import { useMarket } from "../../context/MarketContext";
import { useSettings } from "../../context/SettingsContext";
import { watchlists } from "../../services/personalWatchlists";

import { stocks as directory } from "../../data/marketData";

const catalogue = directory.reduce((all, item) => {
  (all[item.exchange] ||= []).push(item.symbol);
  return all;
}, {});

function keyOf(stock) {
  return stock.exchange + ":" + stock.symbol;
}

function formatPrice(price, currency) {
  return price.toLocaleString(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
  });
}

export default function Watchlist({ onSelectStock, selectedStock }) {
  const { stocks = [], loading, error, lastUpdated, refreshStocks } = useMarket();
  const { settings } = useSettings();
  const [lists, setLists] = useState([]);
  const [selected, setSelected] = useState("");
  const [pending, setPending] = useState(true);
  const [message, setMessage] = useState("");
  const [reload, setReload] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [search, setSearch] = useState("");
  const [market, setMarket] = useState("All");
  const [sort, setSort] = useState("default");
  const list = lists.find(item => String(item.id) === selected) || lists[0];
  const saved = list ? list.stocks : [];

  useEffect(() => {
    let active = true;
    // The API service applies a 15-second timeout.
    watchlists()
      .then(rows => {
        if (!active) return;
        setLists(rows);
        setSelected(old => rows.some(row => String(row.id) === old) ? old : "");
      })
      .catch(err => {
        if (active) setMessage(err.message);
      })
      .finally(() => {
        if (active) setPending(false);
      });
    return () => { active = false; };
  }, [reload]);

  function refresh() {
    setMessage("");
    setPending(true);
    setReload(n => n + 1);
    refreshStocks();
  }

  function resetView() {
    setMarket("All");
    setSearch("");
    setShowSearch(false);
    setMessage("");
  }

  async function update(stock, remove = false) {
    if (pending || !list) return;
    setPending(true);
    setMessage("");
    try {
      const path = "/" + list.id + "/stocks";
      const updated = remove
        ? await watchlists("DELETE", path + "/" + stock.id)
        : await watchlists("POST", path, {
            symbol: stock.symbol, exchange: stock.exchange,
          });
      // Both endpoints return the complete updated list, including database IDs.
      setLists(rows => rows.map(row => row.id === updated.id ? updated : row));
      if (!remove) resetView();
    } catch (err) {
      setMessage(err.message);
    } finally {
      setPending(false);
    }
  }

  const quotes = new Map(stocks.map(stock => [keyOf(stock), stock]));
  const existing = new Set(saved.map(keyOf));
  const query = search.trim().toLowerCase();
  const options = Object.entries(catalogue).flatMap(([exchange, symbols]) =>
    symbols.map(symbol => ({ symbol, exchange }))
  ).filter(stock => {
    const key = keyOf(stock);
    const quote = quotes.get(key);
    const name = quote && quote.name || "";
    return !existing.has(key) && (key + " " + name).toLowerCase().includes(query);
  });

  // Start with saved entries so a missing quote never hides a saved stock.
  const rows = saved.filter(stock => {
    if (market === "India") return stock.exchange === "NSE";
    if (market === "US") return ["NASDAQ", "NYSE"].includes(stock.exchange);
    return true;
  }).map(stock => {
    const quote = quotes.get(keyOf(stock));
    const available = Boolean(quote && quote.available !== false && Number.isFinite(quote.price));
    const change = available && Number.isFinite(quote.change) ? quote.change : null;
    return { stock, quote, available, change };
  });

  if (sort !== "default") {
    rows.sort((a, b) => {
      if (a.change === null) return b.change === null ? 0 : 1;
      if (b.change === null) return -1;
      return sort === "desc" ? b.change - a.change : a.change - b.change;
    });
  }

  const light = settings.theme === "light";
  const panel = light ? "bg-white text-slate-900 border-slate-200" : "bg-[#111A27] text-white border-[#233044]";
  const muted = light ? "text-slate-600" : "text-slate-400";
  const hover = light ? "hover:bg-slate-100" : "hover:bg-[#233044]";
  const accent = light ? "text-amber-800" : "text-[#E9B65B]";
  const red = light ? "text-red-700" : "text-[#F87171]";
  const green = light ? "text-emerald-700" : "text-[#35D6B1]";
  const icon = "rounded p-1 disabled:opacity-40 " + muted + " " + hover;

  return (
    <section aria-label="Dashboard watchlist" className={"border rounded-xl overflow-hidden " + panel}>
      <div className="flex items-center justify-between flex-wrap gap-2 p-4 border-b border-slate-500/20">
        <h2 className="flex items-center gap-2 font-semibold">
          <Star size={18} className={accent} /> Watchlist
          <span className={"text-xs bg-slate-500/15 rounded px-2 py-1 " + muted}>{saved.length}</span>
        </h2>
        <div className="flex gap-1">
          <button type="button" className={icon} disabled={pending || loading}
            onClick={refresh} title="Refresh lists and prices" aria-label="Refresh lists and prices">
            <RefreshCw size={16} className={pending || loading ? "animate-spin" : ""} />
          </button>
          <button type="button" className={icon} disabled={!list}
            title={"Sort by change (" + sort + ")"} aria-label={"Sort by change (" + sort + ")"}
            onClick={() => setSort(sort === "default" ? "desc" : sort === "desc" ? "asc" : "default")}>
            <ArrowDownUp size={17} />
          </button>
          <button type="button" className={"p-1 disabled:opacity-40 " + accent}
            disabled={pending || !list} aria-expanded={showSearch}
            aria-label={showSearch ? "Close search" : "Add stock"}
            onClick={() => { setSearch(""); setShowSearch(!showSearch); }}>
            {showSearch ? <X size={19} /> : <Plus size={19} />}
          </button>
        </div>
      </div>

      {message && <p role="alert" className={"p-4 text-xs " + red}>{message}</p>}
      {pending && <p role="status" className={"px-4 pt-3 text-xs " + muted}>Syncing watchlists…</p>}
      {!pending && !message && !list && (
        <p className={"p-4 text-sm " + muted}>Open Watchlist in the sidebar and choose New list to get started.</p>
      )}

      {list && (
        <>
          <div className="p-4 pb-3">
            <select aria-label="Current watchlist" className={"w-full rounded-lg border p-2 text-sm " + panel}
              disabled={pending} value={list.id}
              onChange={event => { setSelected(event.target.value); resetView(); }}>
              {lists.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
            <div className="flex items-center gap-2 mt-3">
              {["All", "India", "US"].map(item => (
                <button key={item} type="button" aria-pressed={market === item}
                  className={"px-3 py-1 text-xs rounded " + (market === item ? "bg-[#E9B65B]/15 " + accent : muted + " " + hover)}
                  onClick={() => setMarket(item)}>{item}</button>
              ))}
              {sort !== "default" && <span className={"ml-auto text-xs " + muted}>{sort === "desc" ? "% ↓" : "% ↑"}</span>}
            </div>
          </div>

          {showSearch && (
            <div className="px-4 pb-3">
              <label className={"flex items-center gap-2 border rounded-lg p-3 " + panel}>
                <Search size={16} className={muted} />
                <input autoFocus aria-label="Search stocks" placeholder="Add stock…" value={search}
                  onChange={event => setSearch(event.target.value)}
                  onKeyDown={event => { if (event.key === "Escape") setShowSearch(false); }}
                  className="min-w-0 w-full bg-transparent text-sm" />
              </label>
              <div className="mt-2 max-h-44 overflow-y-auto">
                {options.map(stock => (
                  <button key={keyOf(stock)} type="button" disabled={pending}
                    onClick={() => update(stock)} aria-label={"Add " + stock.symbol}
                    className={"flex items-center justify-between w-full p-3 text-sm rounded-lg " + hover}>
                    {stock.symbol} · {stock.exchange} <Plus size={16} className={green} />
                  </button>
                ))}
                {!options.length && <p className={"py-3 text-xs " + muted}>No more matching stocks.</p>}
              </div>
            </div>
          )}

          {error && <p role="alert" className={"flex gap-2 items-center p-3 text-xs bg-red-500/10 " + red}>
            <AlertTriangle size={16} className="shrink-0" />
            {lastUpdated ? "Refresh failed. Showing previous prices." : "Unable to load market prices."}
          </p>}

          <div className="max-h-[380px] overflow-y-auto">
            {rows.map(({ stock, quote, available, change }) => {
              const active = selectedStock && keyOf(selectedStock) === keyOf(stock);
              return (
                <div key={stock.id} className={"flex items-center gap-2 border-t border-slate-500/20 px-4 py-3 " +
                  (active ? "bg-[#E9B65B]/10" : hover)}>
                  <button type="button" disabled={!available} onClick={() => onSelectStock(quote)}
                    aria-label={"Chart " + stock.symbol} aria-pressed={Boolean(active)}
                    className="flex flex-1 min-w-0 flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-left font-semibold">{stock.symbol}
                      <span className={"block mt-1 text-[10px] font-normal " + muted}>{stock.exchange}</span>
                    </span>
                    <span className="text-right font-financial">
                      {available ? formatPrice(quote.price, stock.currency) :
                        <span className={"text-xs " + muted}>{loading ? "Loading…" : "Unavailable"}</span>}
                      {change !== null && <span className={"block mt-1 text-xs " + (change >= 0 ? green : red)}>
                        {change >= 0 ? "+" : ""}{change.toFixed(2)}%
                      </span>}
                    </span>
                  </button>
                  <button type="button" disabled={pending} aria-label={"Remove " + stock.symbol}
                    onClick={() => update(stock, true)} className={"p-1 hover:text-red-500 " + muted}>
                    <X size={15} />
                  </button>
                </div>
              );
            })}
            {!rows.length && <p className={"py-7 px-4 text-center text-sm " + muted}>
              {saved.length ? "No stocks in this market. Try All." : "Use + to add your first stock."}
            </p>}
          </div>
        </>
      )}

      <div className={"border-t border-slate-500/20 px-4 py-3 text-[10px] " + muted}>
        60s refresh · Prices may be delayed
        {lastUpdated && <p className="mt-1">Fetched {new Date(lastUpdated).toLocaleTimeString()}</p>}
      </div>
    </section>
  );
}
