import {
  BrainCircuit,
  TrendingUp,
  TrendingDown,
  Activity,
  Sparkles,
  ChartColumn,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

import {useMarket} from "../../context/MarketContext";

import {
  calculateMarketAnalytics,
} from "../../utils/marketAnalytics";



function AIInsights() {
  const {availableStocks:stocks} = useMarket();
  if (!stocks.length) return <div className="desk-card">Market breadth requires available quotes.</div>;
  const analytics = calculateMarketAnalytics(stocks);
  const {
    advancing,
    declining,
    unchanged,
    sentiment,
    sentimentScore,
    sectors,
    averageChange,
    volatility,
    topGainer,
    topLoser,
  } = analytics;

  const sentimentColor =
    sentiment === "Bullish"
      ? "#35D6B1"
      : sentiment === "Bearish"
      ? "#F87171"
      : "#E9B65B";

  const gaugeData = [
    { value: sentimentScore },
    { value: 100 - sentimentScore },
  ];

  const maxSectorChange = Math.max(
    ...sectors.map((sector) => Math.abs(sector.change)),
    0.01
  );

  return (
    <section className="bg-[#111A27] border border-[#233044] rounded-xl overflow-hidden">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b border-[#233044]">

        <div className="flex items-center gap-3">

          <div className="p-2 bg-[#E9B65B]/10 rounded-lg">

            <BrainCircuit
              size={23}
              className="text-[#E9B65B]"
            />

          </div>

          <div>

            <h2 className="text-lg font-semibold">
              Market breadth
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Market breadth and statistical analysis
            </p>

          </div>

        </div>

        <span className="flex items-center gap-2 text-[10px] font-semibold tracking-wider text-[#E9B65B] bg-[#E9B65B]/10 border border-[#E9B65B]/20 rounded-md px-3 py-2">

          <Sparkles size={14} />

          DELAYED

        </span>

      </div>

      {/* Analytics Grid */}

      <div className="grid grid-cols-1 lg:grid-cols-3">

        {/* Market Sentiment */}

        <div className="p-6 border-b lg:border-b-0 lg:border-r border-[#233044]">

          <h3 className="text-sm font-semibold text-slate-300">
            Market Sentiment
          </h3>

          <p className="text-xs text-slate-500 mt-1">
            Based on {stocks.length} tracked stocks
          </p>

          {/* Sentiment Gauge */}

          <div className="relative h-44">

            <ResponsiveContainer width="100%" height="100%">

              <PieChart>

                <Pie
                  data={gaugeData}
                  dataKey="value"
                  cx="50%"
                  cy="80%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={80}
                  outerRadius={100}
                  stroke="none"
                  isAnimationActive={false}
                >

                  <Cell fill={sentimentColor} />

                  <Cell fill="#233044" />

                </Pie>

              </PieChart>

            </ResponsiveContainer>

            <div className="absolute bottom-7 left-1/2 -translate-x-1/2 text-center">

              <h2 className="text-4xl font-bold font-financial">
                {sentimentScore}
              </h2>

              <p
                className="text-sm font-semibold mt-1"
                style={{ color: sentimentColor }}
              >
                {sentiment}
              </p>

            </div>

          </div>

          {/* Market Breadth */}

          <div className="grid grid-cols-3 gap-2 text-center">

            <div>

              <p className="text-xl font-financial font-semibold text-[#35D6B1]">
                {advancing}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Advancing
              </p>

            </div>

            <div>

              <p className="text-xl font-financial font-semibold text-[#F87171]">
                {declining}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Declining
              </p>

            </div>

            <div>

              <p className="text-xl font-financial font-semibold text-slate-300">
                {unchanged}
              </p>

              <p className="text-xs text-slate-500 mt-1">
                Unchanged
              </p>

            </div>

          </div>

        </div>

        {/* Sector Performance */}

        <div className="p-6 border-b lg:border-b-0 lg:border-r border-[#233044]">

          <div className="flex items-center gap-2 mb-5">

            <ChartColumn
              size={18}
              className="text-[#E9B65B]"
            />

            <h3 className="text-sm font-semibold text-slate-300">
              Sector Performance
            </h3>

          </div>

          <div className="space-y-4">

            {sectors.map((sector) => {
              const positive = sector.change >= 0;

              return (
                <div key={sector.name}>

                  <div className="flex justify-between items-center mb-2">

                    <span className="text-xs text-slate-400">
                      {sector.name}
                    </span>

                    <span
                      className={`text-xs font-financial ${
                        positive
                          ? "text-[#35D6B1]"
                          : "text-[#F87171]"
                      }`}
                    >

                      {positive ? "+" : ""}
                      {sector.change.toFixed(2)}%

                    </span>

                  </div>

                  <div className="h-1.5 bg-[#233044] rounded-full overflow-hidden">

                    <div
                      className={`h-full rounded-full ${
                        positive
                          ? "bg-[#35D6B1]"
                          : "bg-[#F87171]"
                      }`}
                      style={{
                        width: `${
                          (Math.abs(sector.change) /
                            maxSectorChange) *
                          100
                        }%`,
                      }}
                    />

                  </div>

                </div>
              );
            })}

          </div>

        </div>

        {/* Market Observations */}

        <div className="p-6">

          <div className="flex items-center gap-2 mb-5">

            <Sparkles
              size={18}
              className="text-[#E9B65B]"
            />

            <h3 className="text-sm font-semibold text-slate-300">
              Market Observations
            </h3>

          </div>

          <div className="space-y-4">

            {/* Average Return */}

            <div className="bg-[#0C1320] border border-[#233044] rounded-lg p-4">

              <div className="flex items-center justify-between">

                <span className="text-xs text-slate-400">
                  Average Return
                </span>

                <TrendingUp
                  size={17}
                  className="text-[#E9B65B]"
                />

              </div>

              <h3
                className={`font-financial text-xl font-semibold mt-2 ${
                  averageChange >= 0
                    ? "text-[#35D6B1]"
                    : "text-[#F87171]"
                }`}
              >

                {averageChange >= 0 ? "+" : ""}
                {averageChange.toFixed(2)}%

              </h3>

            </div>

            {/* Volatility */}

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                <Activity
                  size={18}
                  className="text-[#E9B65B]"
                />

                <span className="text-xs text-slate-400">
                  Avg. 20D Volatility
                </span>

              </div>

              <span className="text-sm font-financial text-white">
                {volatility.toFixed(2)}%
              </span>

            </div>

            {/* Top Gainer */}

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                <ArrowUpRight
                  size={18}
                  className="text-[#35D6B1]"
                />

                <span className="text-xs text-slate-400">
                  {topGainer.symbol}
                </span>

              </div>

              <span className="text-sm font-financial text-[#35D6B1]">
                {topGainer.change > 0 ? "+" : ""}{topGainer.change.toFixed(2)}%
              </span>

            </div>

            {/* Top Loser */}

            <div className="flex items-center justify-between">

              <div className="flex items-center gap-3">

                <ArrowDownRight
                  size={18}
                  className="text-[#F87171]"
                />

                <span className="text-xs text-slate-400">
                  {topLoser.symbol}
                </span>

              </div>

              <span className="text-sm font-financial text-[#F87171]">
                {topLoser.change.toFixed(2)}%
              </span>

            </div>

            {/* Market Summary */}

            <div className="border-t border-[#233044] pt-4">

              <div className="flex items-center gap-2 mb-2">

                {averageChange >= 0 ? (
                  <TrendingUp
                    size={16}
                    className="text-[#35D6B1]"
                  />
                ) : (
                  <TrendingDown
                    size={16}
                    className="text-[#F87171]"
                  />
                )}

                <h4 className="text-xs font-semibold">
                  Market Summary
                </h4>

              </div>

              <p className="text-xs leading-6 text-slate-400">

                {advancing} out of {stocks.length} tracked
                stocks are advancing. {sectors[0].name} leads
                sector performance with a return of{" "}
                {sectors[0].change.toFixed(2)}%, while{" "}
                {sectors[sectors.length - 1].name} recorded
                the lowest average return.

              </p>

            </div>

          </div>

        </div>

      </div>

      {/* Disclaimer */}

      <div className="px-5 py-3 border-t border-[#233044]">

        <p className="text-[11px] text-slate-500">
          Delayed quote snapshot. Volatility uses illustrative historical data.
          AI integration coming in Phase 6.
          Educational purposes only.
        </p>

      </div>

    </section>
  );
}

export default AIInsights;