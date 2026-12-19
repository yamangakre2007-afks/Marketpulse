import { useState, useMemo } from "react";

import {
  GitCompare,
  Plus,
  X,
  Trophy,
  TrendingUp,
  Activity,
  Shield,
  RotateCcw,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  Legend,
} from "recharts";

import { stocks } from "../data/marketData";

import { compareStocks } from "../utils/stockComparison";

const colors = [
  "#E9B65B",
  "#35D6B1",
  "#60A5FA",
  "#A78BFA",
];

const ranges = {
  "1M": 21,
  "3M": 63,
  "6M": 126,
  "1Y": 252,
};

const presets = [
  {
    name: "US Technology",
    symbols: ["AAPL", "MSFT", "NVDA"],
  },
  {
    name: "Indian IT",
    symbols: ["TCS", "INFY", "WIPRO"],
  },
  {
    name: "Indian Banking",
    symbols: ["HDFCBANK", "ICICIBANK", "SBIN"],
  },
  {
    name: "Semiconductors",
    symbols: ["NVDA", "AMD", "INTC"],
  },
];

function StockComparison() {
  const [selectedSymbols, setSelectedSymbols] =
    useState(["AAPL", "MSFT", "NVDA"]);

  const [range, setRange] = useState("3M");

  const selectedStocks = useMemo(() => {
    return selectedSymbols
      .map((symbol) =>
        stocks.find((stock) => stock.symbol === symbol)
      )
      .filter(Boolean);
  }, [selectedSymbols]);

  const { chartData, rankings } = useMemo(() => {
    return compareStocks(
      selectedStocks,
      ranges[range]
    );
  }, [selectedStocks, range]);

  const availableStocks = stocks.filter(
    (stock) => !selectedSymbols.includes(stock.symbol)
  );

  function addStock(symbol) {
    if (
      symbol &&
      selectedSymbols.length < 4 &&
      !selectedSymbols.includes(symbol)
    ) {
      setSelectedSymbols([
        ...selectedSymbols,
        symbol,
      ]);
    }
  }

  function removeStock(symbol) {
    if (selectedSymbols.length <= 2) return;

    setSelectedSymbols(
      selectedSymbols.filter((item) => item !== symbol)
    );
  }

  function resetComparison() {
    setSelectedSymbols(["AAPL", "MSFT", "NVDA"]);
    setRange("3M");
  }

  const bestPerformer = rankings[0];

  const lowestVolatility = [...rankings].sort(
    (a, b) => a.volatility - b.volatility
  )[0];

  const smallestDrawdown = [...rankings].sort(
    (a, b) => b.maxDrawdown - a.maxDrawdown
  )[0];

  function formatPercentage(value) {
    return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
  }

  return (
    <div className="space-y-6">

      {/* Comparison Controls */}

      <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <GitCompare
              size={23}
              className="text-[#E9B65B]"
            />

            <div>

              <h2 className="text-lg font-semibold">
                Compare Stocks
              </h2>

              <p className="text-xs text-slate-400 mt-1">
                Compare performance across 2–4 companies
              </p>

            </div>

          </div>

          <button
            onClick={resetComparison}
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-white cursor-pointer"
          >

            <RotateCcw size={16} />

            Reset

          </button>

        </div>

        {/* Quick Comparisons */}

        <div className="flex flex-wrap gap-2 mt-6">

          {presets.map((preset) => (
            <button
              key={preset.name}
              onClick={() =>
                setSelectedSymbols(preset.symbols)
              }
              className={`
                px-4 py-2
                text-xs rounded-lg
                border cursor-pointer
                transition-colors

                ${
                  selectedSymbols.join(",") ===
                  preset.symbols.join(",")
                    ? "border-[#E9B65B]/40 bg-[#E9B65B]/10 text-[#E9B65B]"
                    : "border-[#233044] bg-[#162131] text-slate-400 hover:text-white"
                }
              `}
            >
              {preset.name}
            </button>
          ))}

        </div>

        {/* Selected Stocks */}

        <div className="flex flex-wrap items-center gap-3 mt-6">

          {selectedStocks.map((stock, index) => (
            <div
              key={stock.symbol}
              className="flex items-center gap-3 px-4 py-3 rounded-lg border"
              style={{
                color: colors[index],
                borderColor: `${colors[index]}50`,
                backgroundColor: `${colors[index]}10`,
              }}
            >

              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: colors[index],
                }}
              />

              <span className="text-sm font-semibold">
                {stock.symbol}
              </span>

              <button
                onClick={() =>
                  removeStock(stock.symbol)
                }
                disabled={selectedSymbols.length <= 2}
                aria-label={`Remove ${stock.symbol}`}
                className="cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <X size={15} />
              </button>

            </div>
          ))}

          {/* Add Company */}

          {selectedSymbols.length < 4 && (
            <div className="flex items-center gap-2 border border-dashed border-[#334155] rounded-lg px-4 py-3">

              <Plus
                size={16}
                className="text-[#E9B65B]"
              />

              <select
                value=""
                aria-label="Add stock"
                onChange={(event) =>
                  addStock(event.target.value)
                }
                className="bg-transparent outline-none text-sm text-slate-400 cursor-pointer max-w-48"
              >

                <option value="">
                  Add Stock
                </option>

                {availableStocks.map((stock) => (
                  <option
                    key={stock.symbol}
                    value={stock.symbol}
                    className="bg-[#111A27]"
                  >
                    {stock.symbol} · {stock.exchange}
                  </option>
                ))}

              </select>

            </div>
          )}

        </div>

      </div>

      {/* Performance Summary */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Best Performer */}

        <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

          <div className="flex justify-between items-center">

            <span className="text-sm text-slate-400">
              Highest Return
            </span>

            <Trophy
              size={21}
              className="text-[#E9B65B]"
            />

          </div>

          <h2 className="text-xl font-semibold mt-4">
            {bestPerformer.symbol}
          </h2>

          <p
            className={`text-xl font-financial mt-2 ${
              bestPerformer.totalReturn >= 0
                ? "text-[#35D6B1]"
                : "text-[#F87171]"
            }`}
          >
            {formatPercentage(
              bestPerformer.totalReturn
            )}
          </p>

        </div>

        {/* Lowest Volatility */}

        <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

          <div className="flex justify-between items-center">

            <span className="text-sm text-slate-400">
              Lowest Volatility
            </span>

            <Activity
              size={21}
              className="text-[#60A5FA]"
            />

          </div>

          <h2 className="text-xl font-semibold mt-4">
            {lowestVolatility.symbol}
          </h2>

          <p className="text-xl font-financial text-[#60A5FA] mt-2">

            {lowestVolatility.volatility.toFixed(2)}%

          </p>

        </div>

        {/* Drawdown */}

        <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

          <div className="flex justify-between items-center">

            <span className="text-sm text-slate-400">
              Smallest Drawdown
            </span>

            <Shield
              size={21}
              className="text-[#A78BFA]"
            />

          </div>

          <h2 className="text-xl font-semibold mt-4">
            {smallestDrawdown.symbol}
          </h2>

          <p className="text-xl font-financial text-[#A78BFA] mt-2">

            {smallestDrawdown.maxDrawdown.toFixed(2)}%

          </p>

        </div>

      </div>

      {/* Comparison Chart */}

      <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-6">

          <div>

            <div className="flex items-center gap-2">

              <TrendingUp
                size={20}
                className="text-[#E9B65B]"
              />

              <h2 className="font-semibold">
                Performance Comparison
              </h2>

            </div>

            <p className="text-xs text-slate-500 mt-2">
              Percentage returns from a common starting point
            </p>

          </div>

          {/* Range Filter */}

          <div className="flex gap-1 bg-[#090E17] rounded-lg p-1">

            {Object.keys(ranges).map((item) => (
              <button
                key={item}
                onClick={() => setRange(item)}
                className={`
                  px-4 py-2 text-xs
                  rounded-md cursor-pointer

                  ${
                    range === item
                      ? "text-[#E9B65B] bg-[#E9B65B]/15"
                      : "text-slate-400 hover:text-white"
                  }
                `}
              >
                {item}
              </button>
            ))}

          </div>

        </div>

        <div className="h-[420px] w-full">

          <ResponsiveContainer width="100%" height="100%">

            <LineChart data={chartData}>

              <CartesianGrid
                stroke="#233044"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="date"
                stroke="#64748B"
                fontSize={11}
                minTickGap={45}
              />

              <YAxis
                stroke="#64748B"
                orientation="right"
                fontSize={11}
                tickFormatter={(value) =>
                  `${value}%`
                }
              />

              <Tooltip
                contentStyle={{
                  backgroundColor: "#0C1320",
                  border: "1px solid #233044",
                  borderRadius: "10px",
                  fontSize: "12px",
                }}
                formatter={(value) =>
                  `${Number(value).toFixed(2)}%`
                }
              />

              <Legend
                wrapperStyle={{
                  fontSize: "13px",
                  paddingTop: "20px",
                }}
              />

              <ReferenceLine
                y={0}
                stroke="#64748B"
                strokeDasharray="5 5"
              />

              {selectedStocks.map((stock, index) => (
                <Line
                  key={stock.symbol}
                  type="linear"
                  dataKey={stock.symbol}
                  name={stock.symbol}
                  stroke={colors[index]}
                  strokeWidth={2.2}
                  dot={false}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              ))}

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* Statistics Table */}

      <div className="bg-[#111A27] border border-[#233044] rounded-xl overflow-hidden">

        <div className="p-5 border-b border-[#233044]">

          <h2 className="font-semibold">
            Performance Rankings
          </h2>

          <p className="text-xs text-slate-500 mt-1">
            Ranked by percentage return over {range}
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full min-w-[850px]">

            <thead>

              <tr className="bg-[#0C1320] text-xs text-slate-400">

                <th className="text-left p-4">
                  Rank
                </th>

                <th className="text-left p-4">
                  Company
                </th>

                <th className="text-right p-4">
                  Price
                </th>

                <th className="text-right p-4">
                  Return
                </th>

                <th className="text-right p-4">
                  Volatility
                </th>

                <th className="text-right p-4">
                  Max Drawdown
                </th>

                <th className="text-right p-4">
                  RSI (14)
                </th>

              </tr>

            </thead>

            <tbody>

              {rankings.map((stock, index) => (
                <tr
                  key={stock.symbol}
                  className="border-t border-[#233044] hover:bg-[#162131] transition-colors"
                >

                  <td className="p-4">

                    <span
                      className={`
                        text-sm font-semibold

                        ${
                          index === 0
                            ? "text-[#E9B65B]"
                            : "text-slate-400"
                        }
                      `}
                    >
                      #{index + 1}
                    </span>

                  </td>

                  <td className="p-4">

                    <h3 className="font-semibold text-sm">

                      {stock.symbol}

                    </h3>

                    <p className="text-xs text-slate-500 mt-1">

                      {stock.name}

                    </p>

                  </td>

                  <td className="text-right p-4 font-financial text-sm">

                    {stock.exchange === "NSE" ? "₹" : "$"}

                    {stock.price.toFixed(2)}

                  </td>

                  <td
                    className={`text-right p-4 font-financial text-sm ${
                      stock.totalReturn >= 0
                        ? "text-[#35D6B1]"
                        : "text-[#F87171]"
                    }`}
                  >
                    {formatPercentage(
                      stock.totalReturn
                    )}
                  </td>

                  <td className="text-right p-4 font-financial text-sm text-[#60A5FA]">

                    {stock.volatility.toFixed(2)}%

                  </td>

                  <td className="text-right p-4 font-financial text-sm text-[#F87171]">

                    {stock.maxDrawdown.toFixed(2)}%

                  </td>

                  <td className="text-right p-4 font-financial text-sm text-[#E9B65B]">

                    {stock.rsi.toFixed(2)}

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </div>

      {/* Disclaimer */}

      <p className="text-xs text-slate-500 leading-6">

        Comparison uses illustrative historical prices.
        Returns exclude dividends and currency conversion.
        Volatility is annualized. RSI uses the latest
        14-period calculation.

      </p>

    </div>
  );
}

export default StockComparison;