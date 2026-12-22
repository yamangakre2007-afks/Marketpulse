import { useEffect, useState } from "react";

import {
  Star,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  X,
} from "lucide-react";

import { useMarket } from "../context/MarketContext";
import { useSettings } from "../context/SettingsContext";
import { watchlists } from "../services/personalWatchlists";

import { stocks } from "../data/marketData";

const choices = stocks.map(({symbol, exchange})=>({symbol, exchange}));

export default function PersonalWatchlists() {
  const { availableStocks = [] } = useMarket();

  const { settings } = useSettings();

  const [lists, setLists] = useState([]);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const list =
    lists.find((row) => row.id === selected) ||
    lists[0];

  // Theme configuration

  const light = settings.theme === "light";

  const panel = light
    ? "bg-white text-slate-900 border-slate-200"
    : "bg-[#111A27] text-white border-[#233044]";

  const muted = light
    ? "text-slate-600"
    : "text-slate-400";

  const control =
    "rounded-lg border px-3 py-2 text-sm disabled:opacity-50 " +
    panel;

  const gold =
    "inline-flex items-center justify-center gap-2 rounded-lg bg-[#E9B65B] px-4 py-2 text-sm font-semibold text-slate-950 disabled:opacity-50";

  // Fetch watchlists from backend

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    const timer = setTimeout(
      () => controller.abort(),
      15000
    );

    watchlists(
      "GET",
      "",
      undefined,
      controller.signal
    )
      .then((rows) => {
        if (active) {
          setLists(rows);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        clearTimeout(timer);

        if (active) {
          setBusy(false);
        }
      });

    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [reload]);

  // Create and rename mode

  function edit(mode) {
    setEditing(mode);

    setName(
      mode === "rename" ? list.name : ""
    );

    setError("");
  }

  // Handle backend operations

  async function change(method, path, body) {
    if (busy) return;

    setBusy(true);
    setError("");

    try {
      const result = await watchlists(
        method,
        path,
        body
      );

      if (result === null) {
        setLists((rows) =>
          rows.filter(
            (row) => row.id !== list.id
          )
        );

        setSelected(null);
      } else {
        setLists((rows) =>
          rows.some(
            (row) => row.id === result.id
          )
            ? rows.map((row) =>
                row.id === result.id
                  ? result
                  : row
              )
            : [...rows, result]
        );

        setSelected(result.id);
      }

      edit("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const rename = editing === "rename";

  // Prevent duplicate stocks

  const remaining = choices.filter(
    (option) =>
      !list?.stocks.some(
        (stock) =>
          stock.symbol === option.symbol &&
          stock.exchange === option.exchange
      )
  );

  return (
    <section
      className={
        "rounded-xl border p-4 sm:p-6 " + panel
      }
    >
      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-3">

        <h2 className="flex items-center gap-2 text-xl font-semibold">

          <Star
            size={22}
            className="text-[#E9B65B]"
          />

          My watchlists

        </h2>

        <div className="flex gap-2">

          <button
            type="button"
            className={control}
            disabled={busy}
            aria-label="Reload lists"
            onClick={() => {
              edit("");
              setBusy(true);
              setReload((n) => n + 1);
            }}
          >
            <RefreshCw
              size={16}
              className={
                busy ? "animate-spin" : ""
              }
            />
          </button>

          <button
            type="button"
            disabled={busy}
            className={gold}
            onClick={() => edit("create")}
          >
            <Plus size={16} />

            New list

          </button>

        </div>

      </div>

      {/* Error message */}

      {error && (
        <p
          role="alert"
          className="mt-4 text-sm text-red-500"
        >
          {error}
        </p>
      )}

      {/* Loading state */}

      {busy && (
        <p
          role="status"
          className={"mt-3 text-sm " + muted}
        >
          Syncing watchlists…
        </p>
      )}

      {/* Create and rename form */}

      {editing && (
        <form
          className="mt-5 flex flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();

            if (name.trim()) {
              change(
                rename ? "PATCH" : "POST",
                rename ? "/" + list.id : "",
                {
                  name: name.trim(),
                }
              );
            }
          }}
        >

          <input
            autoFocus
            required
            maxLength={100}
            disabled={busy}
            value={name}
            onChange={(event) =>
              setName(event.target.value)
            }
            placeholder="Watchlist name"
            aria-label="Watchlist name"
            className={
              "min-w-0 flex-1 " + control
            }
          />

          <button
            disabled={busy || !name.trim()}
            className={gold}
          >
            {rename ? "Save" : "Create"}
          </button>

          <button
            disabled={busy}
            type="button"
            className={control}
            onClick={() => edit("")}
          >
            Cancel
          </button>

        </form>
      )}

      {/* Empty state */}

      {!list && !busy && !editing && !error && (
        <p className={"mt-6 " + muted}>
          Choose New list to save your first stocks.
        </p>
      )}

      {/* Watchlist management */}

      {list && !editing && (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-2">

            <select
              aria-label="Current watchlist"
              className={
                "min-w-0 max-w-full flex-1 " +
                control
              }
              disabled={busy}
              value={list.id}
              onChange={(event) => {
                setSelected(
                  Number(event.target.value)
                );

                setError("");
              }}
            >
              {lists.map((row) => (
                <option
                  key={row.id}
                  value={row.id}
                >
                  {row.name} ({row.stocks.length})
                </option>
              ))}
            </select>

            {/* Rename button */}

            <button
              type="button"
              disabled={busy}
              className={control}
              aria-label="Rename list"
              title="Rename list"
              onClick={() => edit("rename")}
            >
              <Pencil size={16} />
            </button>

            {/* Delete button */}

            <button
              type="button"
              disabled={busy}
              className={control}
              aria-label="Delete list"
              title="Delete list"
              onClick={() => {
                if (
                  window.confirm(
                    "Delete " +
                      list.name +
                      " and all its saved entries?"
                  )
                ) {
                  change(
                    "DELETE",
                    "/" + list.id
                  );
                }
              }}
            >
              <Trash2
                size={16}
                className="text-red-500"
              />
            </button>

          </div>

          {/* Add stock form */}

          <form
            className="mt-3 flex flex-wrap gap-2"
            onSubmit={(event) => {
              event.preventDefault();

              const choice = remaining.find(
                (item) =>
                  item.symbol ===
                  event.currentTarget.elements
                    .symbol.value
              );

              if (choice) {
                change(
                  "POST",
                  "/" + list.id + "/stocks",
                  choice
                );
              }
            }}
          >

            <select
              key={
                list.id + "-" + list.stocks.length
              }
              name="symbol"
              aria-label="Choose stock"
              required
              defaultValue=""
              disabled={
                busy || !remaining.length
              }
              className={
                "min-w-0 flex-1 " + control
              }
            >

              <option disabled value="">
                {remaining.length
                  ? "Choose stock"
                  : "All stocks added"}
              </option>

              {remaining.map((item) => (
                <option
                  key={item.symbol}
                  value={item.symbol}
                >
                  {item.symbol} · {item.exchange}
                </option>
              ))}

            </select>

            <button
              className={gold}
              disabled={
                busy || !remaining.length
              }
            >
              Add stock
            </button>

          </form>

          {/* Price information */}

          <p className={"mt-5 text-xs " + muted}>
            Prices follow your dashboard feed.
            A dash means no quote is available.
          </p>

          {/* Empty watchlist */}

          {!list.stocks.length && (
            <p className={"mt-5 text-sm " + muted}>
              This watchlist is empty.
            </p>
          )}

          {/* Stock list */}

          {list.stocks.map((stock) => {
            const quote = availableStocks.find(
              (item) =>
                item.symbol === stock.symbol &&
                item.exchange === stock.exchange
            );

            const pct =
              quote?.change_percent ??
              quote?.change;

            const price = Number.isFinite(
              quote?.price
            )
              ? quote.price.toLocaleString(
                  stock.currency === "INR"
                    ? "en-IN"
                    : "en-US",
                  {
                    style: "currency",
                    currency: stock.currency,
                  }
                )
              : "—";

            return (
              <div
                key={stock.id}
                className="mt-3 flex items-center gap-3 border-t border-slate-500/20 pt-3"
              >

                {/* Stock details */}

                <div className="min-w-0 flex-1">

                  <strong>
                    {stock.symbol}
                  </strong>{" "}

                  <span
                    className={
                      "text-xs " + muted
                    }
                  >
                    {stock.exchange}
                  </span>

                  <p
                    className={
                      "truncate text-xs " +
                      muted
                    }
                  >
                    {stock.name}
                  </p>

                </div>

                {/* Stock price */}

                <div className="text-right font-mono text-sm">

                  {price}

                  {Number.isFinite(pct) && (
                    <p
                      className={
                        pct < 0
                          ? "text-red-500"
                          : light
                          ? "text-emerald-700"
                          : "text-[#35D6B1]"
                      }
                    >
                      {pct > 0 ? "+" : ""}
                      {pct.toFixed(2)}%
                    </p>
                  )}

                </div>

                {/* Remove stock */}

                <button
                  type="button"
                  disabled={busy}
                  className={control}
                  aria-label={
                    "Remove " + stock.symbol
                  }
                  onClick={() =>
                    change(
                      "DELETE",
                      "/" +
                        list.id +
                        "/stocks/" +
                        stock.id
                    )
                  }
                >
                  <X size={16} />
                </button>

              </div>
            );
          })}
        </>
      )}

    </section>
  );
}