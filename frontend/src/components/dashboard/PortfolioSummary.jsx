import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

import {
  AreaChart,
  Area,
  ResponsiveContainer,
  YAxis,
  Tooltip,
} from "recharts";

import { useSettings } from "../../context/SettingsContext";

// Demo Portfolio Data

const portfolioData = [
  { month: "Jan", value: 220000 },
  { month: "Feb", value: 224000 },
  { month: "Mar", value: 222000 },
  { month: "Apr", value: 229000 },
  { month: "May", value: 227000 },
  { month: "Jun", value: 235000 },
  { month: "Jul", value: 232000 },
  { month: "Aug", value: 240000 },
  { month: "Sep", value: 238000 },
  { month: "Oct", value: 244000 },
  { month: "Nov", value: 246220 },
  { month: "Dec", value: 248560 },
];

function PortfolioSummary() {
  // Access Global Settings

  const { settings } = useSettings();

  // Demo Exchange Rate

  const demoExchangeRate = 85;

  // Portfolio Values in INR

  const totalValue = 248560;
  const invested = 230140;
  const previousValue = 246220;

  // Financial Calculations

  const profit = totalValue - invested;

  const returnPercentage =
    (profit / invested) * 100;

  const todayProfit = totalValue - previousValue;

  const todayPercentage =
    (todayProfit / previousValue) * 100;

  const isPositive = profit >= 0;

  const isTodayPositive = todayProfit >= 0;

  const chartColor = isPositive
    ? "#35D6B1"
    : "#F87171";

  // Currency Conversion

  function convertCurrency(value) {
    return settings.currency === "USD"
      ? value / demoExchangeRate
      : value;
  }

  // Currency Formatting

  function formatCurrency(value) {
    return convertCurrency(value).toLocaleString(
      settings.currency === "USD" ? "en-US" : "en-IN",
      {
        style: "currency",
        currency: settings.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  }

  return (
    <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

      {/* Portfolio Header */}

      <div className="flex items-center justify-between">

        <div className="flex items-center gap-2">

          <Wallet
            size={19}
            className="text-[#E9B65B]"
          />

          <h2 className="font-semibold text-white">
            Portfolio
          </h2>

        </div>

        <span className="text-[10px] text-slate-400 tracking-wider">

          {settings.currency} · DEMO

        </span>

      </div>

      {/* Total Portfolio Value */}

      <div className="mt-5">

        <p className="text-xs text-slate-400">
          Total Portfolio Value
        </p>

        <h1 className="font-financial text-2xl 2xl:text-3xl font-semibold mt-2">

          {formatCurrency(totalValue)}

        </h1>

      </div>

      {/* Total Profit and Loss */}

      <div
        className={`flex flex-wrap items-center gap-2 mt-3 ${
          isPositive
            ? "text-[#35D6B1]"
            : "text-[#F87171]"
        }`}
      >

        {isPositive ? (
          <TrendingUp size={17} />
        ) : (
          <TrendingDown size={17} />
        )}

        <span className="font-financial text-sm">

          {isPositive ? "+" : ""}
          {formatCurrency(profit)}

        </span>

        <span
          className={`text-xs px-2 py-1 rounded ${
            isPositive
              ? "bg-[#35D6B1]/10"
              : "bg-[#F87171]/10"
          }`}
        >

          {isPositive ? "+" : ""}
          {returnPercentage.toFixed(2)}%

        </span>

      </div>

      {/* Exchange Rate Information */}

      {settings.currency === "USD" && (
        <p className="text-xs text-slate-500 mt-3">

          Demo exchange rate: $1 = ₹85

        </p>
      )}

      {/* Portfolio Performance Chart */}

      <div className="h-24 w-full mt-5">

        <ResponsiveContainer width="100%" height="100%">

          <AreaChart
            data={portfolioData}
            margin={{
              top: 5,
              right: 0,
              left: 0,
              bottom: 0,
            }}
          >

            <defs>

              <linearGradient
                id="portfolioGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >

                <stop
                  offset="0%"
                  stopColor={chartColor}
                  stopOpacity={0.4}
                />

                <stop
                  offset="100%"
                  stopColor={chartColor}
                  stopOpacity={0}
                />

              </linearGradient>

            </defs>

            <YAxis
              hide
              domain={["dataMin", "dataMax"]}
            />

            <Tooltip
              contentStyle={{
                backgroundColor:
                  settings.theme === "dark"
                    ? "#0C1320"
                    : "#FFFFFF",

                border:
                  settings.theme === "dark"
                    ? "1px solid #233044"
                    : "1px solid #CBD5E1",

                borderRadius: "10px",
                fontSize: "12px",
              }}

              labelFormatter={(_, payload) =>
                payload && payload.length > 0
                  ? payload[0].payload.month
                  : ""
              }

              formatter={(value) => [
                formatCurrency(Number(value)),
                "Portfolio Value",
              ]}
            />

            <Area
              type="monotone"
              dataKey="value"
              stroke={chartColor}
              strokeWidth={2}
              fill="url(#portfolioGradient)"
              baseValue="dataMin"
              dot={false}
              activeDot={{
                r: 4,
                fill: chartColor,
              }}
              isAnimationActive={false}
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>

      {/* Portfolio Statistics */}

      <div className="border-t border-[#233044] mt-5 pt-4 space-y-4">

        {/* Invested Amount */}

        <div className="flex justify-between items-center gap-2">

          <span className="text-xs text-slate-400">
            Total Invested
          </span>

          <span className="font-financial text-sm">

            {formatCurrency(invested)}

          </span>

        </div>

        {/* Total Profit */}

        <div className="flex justify-between items-center gap-2">

          <span className="text-xs text-slate-400">
            Total P&L
          </span>

          <span
            className={`font-financial text-sm ${
              isPositive
                ? "text-[#35D6B1]"
                : "text-[#F87171]"
            }`}
          >

            {isPositive ? "+" : ""}
            {formatCurrency(profit)}

          </span>

        </div>

        {/* Today's Profit */}

        <div className="flex flex-wrap justify-between items-center gap-2">

          <span className="text-xs text-slate-400">
            Today's P&L
          </span>

          <div
            className={`flex items-center gap-1 ${
              isTodayPositive
                ? "text-[#35D6B1]"
                : "text-[#F87171]"
            }`}
          >

            {isTodayPositive ? (
              <ArrowUpRight size={15} />
            ) : (
              <ArrowDownRight size={15} />
            )}

            <span className="font-financial text-xs">

              {isTodayPositive ? "+" : ""}
              {formatCurrency(todayProfit)}

              {" "}({todayPercentage.toFixed(2)}%)

            </span>

          </div>

        </div>

        {/* Overall Returns */}

        <div className="flex justify-between items-center gap-2">

          <span className="text-xs text-slate-400">
            Overall Return
          </span>

          <span
            className={`font-financial text-sm ${
              isPositive
                ? "text-[#35D6B1]"
                : "text-[#F87171]"
            }`}
          >

            {isPositive ? "+" : ""}
            {returnPercentage.toFixed(2)}%

          </span>

        </div>

      </div>

    </div>
  );
}

export default PortfolioSummary;