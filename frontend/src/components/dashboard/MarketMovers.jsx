import { useState } from "react";

import {
  TrendingUp,
  TrendingDown,
  Activity,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  useMarket,
} from "../../context/MarketContext";

function MarketMovers({ onSelectStock }) {
  const {
  availableStocks: stocks,
  loading,
  error,
} = useMarket();
  const [activeTab, setActiveTab] = useState("Gainers");

  const [market, setMarket] = useState("All");

  const [showAll, setShowAll] = useState(false);

  const tabs = [
    {
      name: "Gainers",
      label: "Top Gainers",
      icon: TrendingUp,
    },
    {
      name: "Losers",
      label: "Top Losers",
      icon: TrendingDown,
    },
    {
      name: "Active",
      label: "Most Active",
      icon: Activity,
    },
  ];

  // Filter stocks by market

  let filteredStocks = stocks.filter((stock) => {
    if (market === "India") {
      return stock.exchange === "NSE";
    }

    if (market === "US") {
      return (
        stock.exchange === "NASDAQ" ||
        stock.exchange === "NYSE"
      );
    }

    return true;
  });

  // Top Gainers

  if (activeTab === "Gainers") {
    filteredStocks = filteredStocks
      .filter((stock) => stock.change > 0)
      .sort((a, b) => b.change - a.change);
  }

  // Top Losers

  if (activeTab === "Losers") {
    filteredStocks = filteredStocks
      .filter((stock) => stock.change < 0)
      .sort((a, b) => a.change - b.change);
  }

  // Most Active

if (activeTab === "Active") {
  filteredStocks = filteredStocks
    .filter((stock) => stock.volume !== null)
    .sort((a, b) => b.volume - a.volume);
}

  const displayedStocks = showAll
    ? filteredStocks
    : filteredStocks.slice(0, 7);

  return (
    <section className="bg-[#111A27] border border-[#233044] rounded-xl overflow-hidden">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-[#233044]">

        <div className="flex items-center gap-3">

          <ChartNoAxesCombined
            size={21}
            className="text-[#E9B65B]"
          />

          <h2 className="text-lg font-semibold">
            Market Movers
          </h2>

          <span className="text-[10px] text-[#E9B65B] border border-[#E9B65B]/20 px-2 py-1 rounded">
            {loading
  ? "UPDATING"
  : error
  ? "REFRESH FAILED"
  : "DAILY DATA"}
          </span>

        </div>

        {/* Market Filters */}

        <div className="flex items-center gap-1 bg-[#090E17] p-1 rounded-lg">

          {["All", "India", "US"].map((item) => (
            <button
              key={item}
              onClick={() => {
                setMarket(item);
                setShowAll(false);
              }}
              className={`
                px-4 py-1.5
                text-xs rounded-md
                cursor-pointer
                transition-colors

                ${
                  market === item
                    ? "bg-[#E9B65B]/15 text-[#E9B65B]"
                    : "text-slate-400 hover:text-white"
                }
              `}
            >
              {item}
            </button>
          ))}

        </div>

      </div>

      {/* Tabs */}

      <div className="flex gap-6 px-5 border-b border-[#233044] overflow-x-auto">

        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.name}
              onClick={() => {
                setActiveTab(tab.name);
                setShowAll(false);
              }}
              className={`
                flex items-center gap-2
                py-4
                text-sm font-medium
                whitespace-nowrap
                border-b-2
                cursor-pointer
                transition-colors

                ${
                  activeTab === tab.name
                    ? "border-[#E9B65B] text-[#E9B65B]"
                    : "border-transparent text-slate-400 hover:text-white"
                }
              `}
            >
              <Icon size={17} />

              {tab.label}

            </button>
          );
        })}

      </div>

      {/* Financial Table */}

      <div className="overflow-x-auto">

        <table className="w-full min-w-[850px]">

          <thead>

            <tr className="bg-[#0D1522] text-xs uppercase tracking-wider text-slate-500">

              <th className="text-left font-medium px-5 py-4">
                Stock
              </th>

              <th className="text-left font-medium px-4 py-4">
                Exchange
              </th>

              <th className="text-right font-medium px-4 py-4">
                Last Price
              </th>

              <th className="text-right font-medium px-4 py-4">
                Change
              </th>

              <th className="text-right font-medium px-4 py-4">
                Change %
              </th>

              <th className="text-right font-medium px-4 py-4">
                Volume
              </th>

              <th className="text-right font-medium px-4 py-4">
                Trading Date
              </th>

              <th className="text-center font-medium px-5 py-4">
                Chart
              </th>

            </tr>

          </thead>

          <tbody>

            {displayedStocks.map((stock) => {
              const isPositive = stock.change >= 0;

              const currency =
                stock.exchange === "NSE" ? "₹" : "$";

const absoluteChange = stock.absoluteChange;

              return (
                <tr
                  key={stock.symbol}
                  onClick={() => onSelectStock(stock)}
                  className="border-t border-[#1C293B] hover:bg-[#162131] cursor-pointer transition-colors"
                >

                  {/* Stock Name */}

                  <td className="px-5 py-4">

                    <div className="flex items-center gap-3">

                      <div className="w-9 h-9 rounded-lg bg-[#1C293B] border border-[#2A3A50] flex items-center justify-center text-xs font-semibold text-[#E9B65B]">

                        {stock.symbol.slice(0, 2)}

                      </div>

                      <div>

                        <p className="text-sm font-semibold text-white">
                          {stock.symbol}
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                          {stock.name}
                        </p>

                      </div>

                    </div>

                  </td>

                  {/* Exchange */}

                  <td className="px-4 py-4">

                    <span className="text-[10px] bg-[#1C293B] text-slate-400 px-2 py-1 rounded">
                      {stock.exchange}
                    </span>

                  </td>

                  {/* Last Price */}

                  <td className="px-4 py-4 text-right font-financial text-sm">

                    {currency}

                    {stock.price.toLocaleString(
                      stock.exchange === "NSE"
                        ? "en-IN"
                        : "en-US",
                      {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }
                    )}

                  </td>

                  {/* Absolute Change */}

                  <td
                    className={`
                      px-4 py-4
                      text-right text-sm font-financial

                      ${
                        isPositive
                          ? "text-[#35D6B1]"
                          : "text-[#F87171]"
                      }
                    `}
                  >

                    {isPositive ? "+" : ""}
                    {absoluteChange.toFixed(2)}

                  </td>

                  {/* Percentage */}

                  <td className="px-4 py-4 text-right">

                    <span
                      className={`
                        font-financial text-xs
                        px-3 py-1.5
                        rounded-md
                        inline-block

                        ${
                          isPositive
                            ? "bg-[#35D6B1]/10 text-[#35D6B1]"
                            : "bg-[#F87171]/10 text-[#F87171]"
                        }
                      `}
                    >

                      {isPositive ? "+" : ""}
                      {stock.change.toFixed(2)}%

                    </span>

                  </td>

                  {/* Volume */}

                  <td className="px-4 py-4 text-right text-sm text-slate-300 font-financial">

                    {stock.volume !== null
  ? `${(stock.volume / 1000000).toFixed(2)}M`
  : "N/A"}

                  </td>

                  {/* Market Cap */}

                  <td className="px-4 py-4 text-right text-sm text-slate-300 font-financial">

                    {stock.tradingDate}

                  </td>

                  {/* Open Chart */}

                  <td className="px-5 py-4 text-center">

                    <button
                      aria-label={`View ${stock.symbol} chart`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onSelectStock(stock);
                      }}
                      className="p-2 rounded-lg text-slate-400 hover:text-[#E9B65B] hover:bg-[#E9B65B]/10 cursor-pointer"
                    >

                      <ArrowUpRight size={17} />

                    </button>

                  </td>

                </tr>
              );
            })}

          </tbody>

        </table>

      </div>

      {/* Show More */}

      {filteredStocks.length > 7 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full flex items-center justify-center gap-2 py-4 text-sm text-[#E9B65B] border-t border-[#233044] hover:bg-[#162131] cursor-pointer"
        >

          {showAll ? "Show Less" : "View All Stocks"}

          {showAll ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}

        </button>
      )}

    </section>
  );
}

export default MarketMovers;