import {
  AreaChart,
  Area,
  ResponsiveContainer,
  YAxis,
  Tooltip,
} from "recharts";

import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Minus,
} from "lucide-react";

import {
  useSettings,
} from "../../context/SettingsContext";

function MarketIndexCard({ index }) {
  const { settings } = useSettings();

  const isDark = settings.theme === "dark";

  if (!index.available) {
    return (
      <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

        <h3 className="text-sm font-semibold">
          {index.name}
        </h3>

        <div className="flex flex-col items-center justify-center h-32 gap-3">

          <AlertTriangle
            size={24}
            className="text-[#E9B65B]"
          />

          <p className="text-xs text-slate-400">
            Data unavailable
          </p>

        </div>

      </div>
    );
  }

  const isPositive = index.change > 0;

  const isNegative = index.change < 0;

  const color = isPositive
    ? isDark
      ? "#35D6B1"
      : "#059669"
    : isNegative
    ? isDark
      ? "#F87171"
      : "#DC2626"
    : "#94A3B8";

  const chartData = index.chart.map((value) => ({
    value,
  }));

  const sign = isPositive ? "+" : "";

  return (
    <div className="bg-[#111A27] border border-[#233044] rounded-xl p-4 min-w-0 hover:border-[#475569] transition-colors">

      {/* Header */}

      <div className="flex items-center justify-between gap-2">

        <h3 className="text-xs font-semibold tracking-wide text-slate-300">

          {index.name}

        </h3>

        <span className="text-[10px] text-slate-400 bg-[#1B283B] px-2 py-1 rounded">

          {index.country}

        </span>

      </div>

      {/* Index Value */}

      <h2 className="font-financial text-xl font-semibold text-white mt-3">

        {index.value.toLocaleString(
          index.country === "IND"
            ? "en-IN"
            : "en-US",
          {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }
        )}

      </h2>

      {/* Actual Daily Change */}

      <div
        className="flex items-center flex-wrap gap-2 mt-2"
        style={{ color }}
      >

        {isPositive ? (
          <TrendingUp size={15} />
        ) : isNegative ? (
          <TrendingDown size={15} />
        ) : (
          <Minus size={15} />
        )}

        <span className="font-financial text-xs">

          {sign}
          {index.absolute_change.toFixed(2)}

        </span>

        <span className="font-financial text-xs">

          ({sign}{index.change.toFixed(2)}%)

        </span>

      </div>

      {/* Historical Sparkline */}

      <div className="h-14 w-full mt-3">

        <ResponsiveContainer width="100%" height="100%">

          <AreaChart
            data={chartData}
            margin={{
              top: 4,
              right: 0,
              left: 0,
              bottom: 0,
            }}
          >

            <defs>

              <linearGradient
                id={`gradient-${index.id}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >

                <stop
                  offset="0%"
                  stopColor={color}
                  stopOpacity={0.35}
                />

                <stop
                  offset="100%"
                  stopColor={color}
                  stopOpacity={0.01}
                />

              </linearGradient>

            </defs>

            <YAxis
              hide
              domain={["dataMin", "dataMax"]}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: isDark
                  ? "#0C1320"
                  : "#FFFFFF",

                border: "1px solid #334155",

                borderRadius: "8px",

                fontSize: "11px",
              }}

              labelFormatter={() => "Historical Close"}

              formatter={(value) => [
                Number(value).toFixed(2),
                index.name,
              ]}
            />

            <Area
              type="linear"
              dataKey="value"
              stroke={color}
              strokeWidth={1.8}
              fill={`url(#gradient-${index.id})`}
              baseValue="dataMin"
              dot={false}
              activeDot={{ r: 3 }}
              isAnimationActive={false}
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>

      {/* Trading Date */}

      <div className="flex justify-between items-center mt-3">

        <span className="text-[10px] text-slate-500">

          {index.trading_date}

        </span>

        <span className="text-[10px] text-slate-500">

          {index.chart.length}D Trend

        </span>

      </div>

    </div>
  );
}

export default MarketIndexCard;