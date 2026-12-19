import { useMemo, useState } from "react";

import {
  Activity,
  ChartNoAxesCombined,
  Settings2,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ComposedChart,
  Bar,
  Cell,
} from "recharts";

import { stocks } from "../data/marketData";

import { generateChartData } from "../data/chartData";

import {
  calculateSMA,
  calculateEMA,
  calculateRSI,
  calculateMACD,
  calculateBollingerBands,
  calculateVolatility,
} from "../utils/technicalIndicators";

const tooltipStyle = {
  backgroundColor: "#0C1320",
  border: "1px solid #233044",
  borderRadius: "8px",
  fontSize: "12px",
};

function TechnicalAnalysis({
  selectedStock,
  setSelectedStock,
}) {
  const [range, setRange] = useState("3M");

  const [indicators, setIndicators] = useState({
    sma20: true,
    sma50: true,
    ema20: false,
    bollinger: false,
  });

  const ranges = {
    "1M": 22,
    "3M": 66,
    "6M": 132,
    "1Y": 252,
  };

  const analysis = useMemo(() => {
    const candles = generateChartData(selectedStock);

    const prices = candles.map((item) => item.close);

    const sma20 = calculateSMA(prices, 20);
    const sma50 = calculateSMA(prices, 50);

    const ema20 = calculateEMA(prices, 20);

    const rsi = calculateRSI(prices);

    const macdData = calculateMACD(prices);

    const bands = calculateBollingerBands(prices);

    const volatility = calculateVolatility(prices);

    const data = candles.map((candle, index) => ({
      date: candle.time,
      price: candle.close,

      sma20: sma20[index],
      sma50: sma50[index],

      ema20: ema20[index],

      rsi: rsi[index],

      macd: macdData.macd[index],
      signal: macdData.signal[index],
      histogram: macdData.histogram[index],

      upperBand: bands[index].upper,
      lowerBand: bands[index].lower,
    }));

    return {
      data,
      volatility,
    };
  }, [selectedStock]);

  const chartData = analysis.data.slice(-ranges[range]);

  const latest = analysis.data[analysis.data.length - 1];

  const currency =
    selectedStock.exchange === "NSE" ? "₹" : "$";

  const rsiStatus =
    latest.rsi >= 70
      ? "Overbought"
      : latest.rsi <= 30
      ? "Oversold"
      : "Neutral";

  const indicatorCards = [
    {
      title: "RSI (14)",
      value: latest.rsi.toFixed(2),
      description: rsiStatus,
      color: "#E9B65B",
    },
    {
      title: "SMA (20)",
      value: `${currency}${latest.sma20.toFixed(2)}`,
      description: "20-session average",
      color: "#60A5FA",
    },
    {
      title: "SMA (50)",
      value: `${currency}${latest.sma50.toFixed(2)}`,
      description: "50-session average",
      color: "#A78BFA",
    },
    {
      title: "EMA (20)",
      value: `${currency}${latest.ema20.toFixed(2)}`,
      description: "Exponential average",
      color: "#35D6B1",
    },
    {
      title: "MACD",
      value: latest.macd.toFixed(2),
      description:
        latest.macd >= latest.signal
          ? "Above signal line"
          : "Below signal line",
      color:
        latest.macd >= latest.signal
          ? "#35D6B1"
          : "#F87171",
    },
    {
      title: "Volatility",
      value: `${analysis.volatility.toFixed(2)}%`,
      description: "20D annualized",
      color: "#F59E0B",
    },
  ];

  function toggleIndicator(indicator) {
    setIndicators((previous) => ({
      ...previous,
      [indicator]: !previous[indicator],
    }));
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-2xl font-semibold">
            Technical Analysis
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Explore price trends, momentum and volatility.
          </p>

        </div>

        {/* Stock Selector */}

        <select
          value={selectedStock.symbol}
          aria-label="Select stock"
          onChange={(event) => {
            const stock = stocks.find(
              (item) => item.symbol === event.target.value
            );

            if (stock) setSelectedStock(stock);
          }}
          className="bg-[#111A27] border border-[#233044] rounded-lg px-4 py-3 text-sm outline-none cursor-pointer max-w-full"
        >

          {stocks.map((stock) => (
            <option
              key={stock.symbol}
              value={stock.symbol}
            >
              {stock.symbol} · {stock.exchange}
            </option>
          ))}

        </select>

      </div>

      {/* Stock Information */}

      <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

        <div className="flex flex-wrap justify-between items-center gap-4">

          <div>

            <p className="text-xs text-slate-400">
              {selectedStock.exchange}
            </p>

            <h2 className="text-xl font-semibold mt-1">
              {selectedStock.name}
            </h2>

          </div>

          <div className="text-right">

            <h2 className="text-2xl font-financial font-semibold">

              {currency}
              {selectedStock.price.toFixed(2)}

            </h2>

            <p
              className={`text-sm font-financial mt-1 ${
                selectedStock.change >= 0
                  ? "text-[#35D6B1]"
                  : "text-[#F87171]"
              }`}
            >

              {selectedStock.change >= 0 ? "+" : ""}
              {selectedStock.change.toFixed(2)}%

            </p>

          </div>

        </div>

      </div>

      {/* Indicator Cards */}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6 gap-4">

        {indicatorCards.map((card) => (
          <div
            key={card.title}
            className="bg-[#111A27] border border-[#233044] rounded-xl p-5"
          >

            <p className="text-xs text-slate-400">
              {card.title}
            </p>

            <h3
              className="text-xl font-financial font-semibold mt-3"
              style={{ color: card.color }}
            >
              {card.value}
            </h3>

            <p className="text-xs text-slate-500 mt-2">
              {card.description}
            </p>

          </div>
        ))}

      </div>

      {/* Price Analysis Chart */}

      <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-5">

          <div className="flex items-center gap-2">

            <ChartNoAxesCombined
              size={20}
              className="text-[#E9B65B]"
            />

            <h2 className="font-semibold">
              Price & Moving Averages
            </h2>

          </div>

          {/* Time Ranges */}

          <div className="flex gap-2">

            {Object.keys(ranges).map((item) => (
              <button
                key={item}
                onClick={() => setRange(item)}
                className={`
                  px-3 py-1.5
                  rounded-md text-xs
                  cursor-pointer

                  ${
                    range === item
                      ? "bg-[#E9B65B]/15 text-[#E9B65B]"
                      : "text-slate-400 hover:bg-[#233044]"
                  }
                `}
              >
                {item}
              </button>
            ))}

          </div>

        </div>

        {/* Indicator Controls */}

        <div className="flex flex-wrap items-center gap-3 mb-6">

          <Settings2
            size={18}
            className="text-slate-400"
          />

          {[
            {
              id: "sma20",
              name: "SMA 20",
              color: "#60A5FA",
            },
            {
              id: "sma50",
              name: "SMA 50",
              color: "#A78BFA",
            },
            {
              id: "ema20",
              name: "EMA 20",
              color: "#E9B65B",
            },
            {
              id: "bollinger",
              name: "Bollinger Bands",
              color: "#F472B6",
            },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => toggleIndicator(item.id)}
              aria-pressed={indicators[item.id]}
              className="px-3 py-2 text-xs rounded-lg border cursor-pointer"
              style={{
                color: indicators[item.id]
                  ? item.color
                  : "#64748B",

                borderColor: indicators[item.id]
                  ? item.color
                  : "#233044",

                backgroundColor: indicators[item.id]
                  ? `${item.color}15`
                  : "transparent",
              }}
            >
              {item.name}
            </button>
          ))}

        </div>

        {/* Main Line Chart */}

        <div className="w-full h-[400px]">

          <ResponsiveContainer width="100%" height="100%">

            <LineChart
              data={chartData}
              syncId="technical"
            >

              <CartesianGrid
                stroke="#233044"
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="date"
                stroke="#64748B"
                fontSize={11}
                minTickGap={40}
              />

              <YAxis
                domain={["auto", "auto"]}
                orientation="right"
                stroke="#64748B"
                fontSize={11}
                width={75}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) =>
                  Number(value).toFixed(2)
                }
              />

              <Line
                type="linear"
                dataKey="price"
                name="Closing Price"
                stroke="#35D6B1"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />

              {indicators.sma20 && (
                <Line
                  dataKey="sma20"
                  name="SMA 20"
                  stroke="#60A5FA"
                  strokeWidth={1.8}
                  dot={false}
                  isAnimationActive={false}
                />
              )}

              {indicators.sma50 && (
                <Line
                  dataKey="sma50"
                  name="SMA 50"
                  stroke="#A78BFA"
                  strokeWidth={1.8}
                  dot={false}
                  isAnimationActive={false}
                />
              )}

              {indicators.ema20 && (
                <Line
                  dataKey="ema20"
                  name="EMA 20"
                  stroke="#E9B65B"
                  strokeWidth={1.8}
                  dot={false}
                  isAnimationActive={false}
                />
              )}

              {indicators.bollinger && (
                <Line
                  dataKey="upperBand"
                  name="Upper Band"
                  stroke="#F472B6"
                  strokeDasharray="5 5"
                  dot={false}
                  isAnimationActive={false}
                />
              )}

              {indicators.bollinger && (
                <Line
                  dataKey="lowerBand"
                  name="Lower Band"
                  stroke="#F472B6"
                  strokeDasharray="5 5"
                  dot={false}
                  isAnimationActive={false}
                />
              )}

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>

      {/* RSI Chart */}

      <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

        <div className="flex justify-between items-center mb-5">

          <div className="flex items-center gap-2">

            <Activity
              size={19}
              className="text-[#E9B65B]"
            />

            <h2 className="font-semibold">
              Relative Strength Index (14)
            </h2>

          </div>

          <span className="font-financial text-[#E9B65B]">
            {latest.rsi.toFixed(2)}
          </span>

        </div>

        <div className="h-[220px] w-full">

          <ResponsiveContainer width="100%" height="100%">

            <LineChart
              data={chartData}
              syncId="technical"
            >

              <CartesianGrid stroke="#233044" />

              <XAxis
                dataKey="date"
                stroke="#64748B"
                fontSize={11}
                minTickGap={40}
              />

              <YAxis
                domain={[0, 100]}
                ticks={[0, 30, 50, 70, 100]}
                orientation="right"
                stroke="#64748B"
                fontSize={11}
                width={75}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) =>
                  Number(value).toFixed(2)
                }
              />

              <ReferenceLine
                y={70}
                stroke="#F87171"
                strokeDasharray="5 5"
              />

              <ReferenceLine
                y={30}
                stroke="#35D6B1"
                strokeDasharray="5 5"
              />

              <ReferenceLine
                y={50}
                stroke="#64748B"
                strokeDasharray="3 3"
              />

              <Line
                dataKey="rsi"
                name="RSI"
                stroke="#A78BFA"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

        <div className="flex flex-wrap gap-6 text-xs mt-4">

          <span className="text-[#F87171]">
            Above 70 · Overbought
          </span>

          <span className="text-[#35D6B1]">
            Below 30 · Oversold
          </span>

          <span className="text-slate-400">
            30–70 · Neutral range
          </span>

        </div>

      </div>

      {/* MACD Chart */}

      <div className="bg-[#111A27] border border-[#233044] rounded-xl p-5">

        <h2 className="font-semibold mb-5">
          MACD (12, 26, 9)
        </h2>

        <div className="h-[250px] w-full">

          <ResponsiveContainer width="100%" height="100%">

            <ComposedChart
              data={chartData}
              syncId="technical"
            >

              <CartesianGrid stroke="#233044" />

              <XAxis
                dataKey="date"
                stroke="#64748B"
                fontSize={11}
                minTickGap={40}
              />

              <YAxis
                orientation="right"
                stroke="#64748B"
                fontSize={11}
                width={75}
              />

              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(value) =>
                  Number(value).toFixed(2)
                }
              />

              <ReferenceLine
                y={0}
                stroke="#64748B"
              />

              <Bar
                dataKey="histogram"
                name="Histogram"
                isAnimationActive={false}
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.date}
                    fill={
                      item.histogram >= 0
                        ? "#35D6B1"
                        : "#F87171"
                    }
                  />
                ))}
              </Bar>

              <Line
                dataKey="macd"
                name="MACD"
                stroke="#60A5FA"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />

              <Line
                dataKey="signal"
                name="Signal"
                stroke="#E9B65B"
                strokeWidth={2}
                dot={false}
                isAnimationActive={false}
              />

            </ComposedChart>

          </ResponsiveContainer>

        </div>

        <div className="flex flex-wrap gap-5 mt-4 text-xs">

          <span className="text-[#60A5FA]">
            MACD Line
          </span>

          <span className="text-[#E9B65B]">
            Signal Line
          </span>

          <span className="text-[#35D6B1]">
            Positive Histogram
          </span>

          <span className="text-[#F87171]">
            Negative Histogram
          </span>

        </div>

      </div>

      {/* Disclaimer */}

      <div className="text-xs text-slate-500">

        Technical indicators are calculated using
        illustrative historical data for educational
        purposes.

      </div>

    </div>
  );
}

export default TechnicalAnalysis;