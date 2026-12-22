import { useMarket } from "../../context/MarketContext";
import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  createChart,
  CandlestickSeries,
  LineSeries,
  AreaSeries,
  HistogramSeries,
  ColorType,
  CrosshairMode,
} from "lightweight-charts";

import {
  ChartCandlestick,
  ChartLine,
  ChartArea,
  Maximize2,
  Minimize2,
  RotateCcw,
  RefreshCw,
  AlertTriangle,
  LoaderCircle,
  Database,
} from "lucide-react";

import {
  useSettings,
} from "../../context/SettingsContext";

import {
  getHistoricalData,
} from "../../services/stockService";

// Supported Time Ranges

const ranges = [
  "1W",
  "1M",
  "3M",
  "6M",
  "1Y",
  "2Y",
  "5Y",
  "ALL",
];

// Chart Themes

const chartThemes = {
  dark: {
    background: "#111A27",
    text: "#94A3B8",
    grid: "#1C293B",
    border: "#233044",
    positive: "#35D6B1",
    negative: "#F87171",
    line: "#E9B65B",
    crosshair: "#64748B",
    label: "#334155",
    areaTop: "rgba(53,214,177,0.35)",
    areaBottom: "rgba(53,214,177,0.02)",
    volumeUp: "rgba(53,214,177,0.35)",
    volumeDown: "rgba(248,113,113,0.35)",
  },

  light: {
    background: "#FFFFFF",
    text: "#475569",
    grid: "#E8EEF5",
    border: "#CBD5E1",
    positive: "#059669",
    negative: "#DC2626",
    line: "#B7791F",
    crosshair: "#64748B",
    label: "#475569",
    areaTop: "rgba(5,150,105,0.25)",
    areaBottom: "rgba(5,150,105,0.01)",
    volumeUp: "rgba(5,150,105,0.30)",
    volumeDown: "rgba(220,38,38,0.30)",
  },
};

function StockChart({ stock }) {
  const { availableStocks, error: quoteError } = useMarket();
  const quote = availableStocks.find(row => row.symbol === stock.symbol);
  const { settings } = useSettings();

  const theme =
    chartThemes[settings.theme] || chartThemes.dark;

  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);

  const [chartType, setChartType] =
    useState("candle");

  const [timeframe, setTimeframe] =
    useState("3M");

  const [expanded, setExpanded] =
    useState(false);

  const [hoverData, setHoverData] =
    useState(null);

  const [history, setHistory] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [refreshKey, setRefreshKey] =
    useState(0);

  // Fetch Genuine Historical Data

  useEffect(() => {
    const controller = new AbortController();

    async function loadStockData() {
      try {
        setLoading(true);
        setError("");
        setHoverData(null);
        setHistory(null);

        const data = await getHistoricalData(
          stock.symbol,
          timeframe,
          controller.signal
        );

        if (
          !Array.isArray(data.candles) ||
          data.candles.length === 0
        ) {
          throw new Error(
            "Historical stock data unavailable."
          );
        }

        if (!controller.signal.aborted) {
          setHistory(data);
        }

      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err.message === "Failed to fetch"
            ? "Unable to connect to the Python backend."
            : err.message
        );

      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadStockData();

    return () => {
      controller.abort();
    };
  }, [stock.symbol, timeframe, refreshKey]);

  // Create Interactive Chart

  useEffect(() => {
    if (
      !chartContainerRef.current ||
      !history ||
      loading ||
      error
    ) {
      return;
    }

    const chartData = history.candles;

    const chart = createChart(
      chartContainerRef.current,
      {
        autoSize: true,

        layout: {
          background: {
            type: ColorType.Solid,
            color: theme.background,
          },

          textColor: theme.text,

          fontFamily:
            "JetBrains Mono, monospace",

          fontSize: 11,
        },

        grid: {
          vertLines: {
            color: theme.grid,
          },

          horzLines: {
            color: theme.grid,
          },
        },

        crosshair: {
          mode: CrosshairMode.Normal,

          vertLine: {
            color: theme.crosshair,
            width: 1,
            labelBackgroundColor: theme.label,
          },

          horzLine: {
            color: theme.crosshair,
            width: 1,
            labelBackgroundColor: theme.label,
          },
        },

        rightPriceScale: {
          borderColor: theme.border,

          scaleMargins: {
            top: 0.1,
            bottom: 0.25,
          },
        },

        timeScale: {
          borderColor: theme.border,
          timeVisible: false,
          secondsVisible: false,
          rightOffset: 3,
        },

        handleScroll: true,
        handleScale: true,
      }
    );

    chartRef.current = chart;

    // Candlestick Chart

    if (chartType === "candle") {
      const candleSeries = chart.addSeries(
        CandlestickSeries,
        {
          upColor: theme.positive,

          downColor: theme.negative,

          borderUpColor: theme.positive,

          borderDownColor: theme.negative,

          wickUpColor: theme.positive,

          wickDownColor: theme.negative,
        }
      );

      candleSeries.setData(chartData);
    }

    // Line Chart

    if (chartType === "line") {
      const lineSeries = chart.addSeries(
        LineSeries,
        {
          color: theme.line,
          lineWidth: 2,
        }
      );

      lineSeries.setData(
        chartData.map((item) => ({
          time: item.time,
          value: item.close,
        }))
      );
    }

    // Area Chart

    if (chartType === "area") {
      const areaSeries = chart.addSeries(
        AreaSeries,
        {
          lineColor: theme.positive,

          topColor: theme.areaTop,

          bottomColor: theme.areaBottom,

          lineWidth: 2,
        }
      );

      areaSeries.setData(
        chartData.map((item) => ({
          time: item.time,
          value: item.close,
        }))
      );
    }

    // Actual Trading Volume

    const volumeSeries = chart.addSeries(
      HistogramSeries,
      {
        priceFormat: {
          type: "volume",
        },

        priceScaleId: "",

        priceLineVisible: false,

        lastValueVisible: false,
      }
    );

    volumeSeries.priceScale().applyOptions({
      scaleMargins: {
        top: 0.82,
        bottom: 0,
      },
    });

    volumeSeries.setData(
      chartData.map((item) => {
        if (item.volume === null) {
          return { time: item.time };
        }

        return {
          time: item.time,

          value: item.volume,

          color:
            item.close >= item.open
              ? theme.volumeUp
              : theme.volumeDown,
        };
      })
    );

    // Crosshair Information

    function handleCrosshairMove(param) {
      if (
        param.logical === undefined ||
        !param.point ||
        param.point.x < 0 ||
        param.point.y < 0
      ) {
        setHoverData(null);
        return;
      }

      const candle =
        chartData[Math.round(param.logical)];

      setHoverData(candle || null);
    }

    chart.subscribeCrosshairMove(
      handleCrosshairMove
    );

    chart.timeScale().fitContent();

    return () => {
      chart.unsubscribeCrosshairMove(
        handleCrosshairMove
      );

      chart.remove();

      chartRef.current = null;
    };
  }, [history, chartType, theme, loading, error]);

  // Fullscreen Controls

  useEffect(() => {
    function handleEscape(event) {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  // Disable Background Scrolling

  useEffect(() => {
    if (!expanded) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [expanded]);

  // Reset Zoom

  function resetZoom() {
    if (chartRef.current) {
      chartRef.current.timeScale().fitContent();
    }
  }

  // Refresh Stock Data

  function refreshData() {
    setRefreshKey((previous) => previous + 1);
  }

  // Calculate Actual Daily Price Change

  const candles = history ? history.candles : [];

  const latestCandle =
    candles[candles.length - 1];

  const previousCandle =
    candles[candles.length - 2];

  const currentCandle =
    hoverData || latestCandle;

  const dailyChange = quote ? quote.change :
    latestCandle && previousCandle &&
    previousCandle.close > 0
      ? (
          (latestCandle.close - previousCandle.close) /
          previousCandle.close
        ) * 100
      : null;

  const isPositive = dailyChange >= 0;

  // Currency Formatting

  function formatPrice(value) {
    const isIndian =
      (quote?.currency || history?.currency) === "INR";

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

  const chartTypes = [
    {
      id: "candle",
      icon: ChartCandlestick,
      title: "Candlestick",
    },
    {
      id: "line",
      icon: ChartLine,
      title: "Line Chart",
    },
    {
      id: "area",
      icon: ChartArea,
      title: "Area Chart",
    },
  ];

  return (
    <section
      className={`
        bg-[#111A27]
        border border-[#233044]
        rounded-xl min-w-0

        ${
          expanded
            ? "fixed inset-0 z-[100] flex flex-col overflow-auto"
            : "relative overflow-hidden"
        }
      `}
    >

      {/* Stock Header */}

      <div className="p-4 md:p-5 border-b border-[#233044]">

        <div className="flex items-start justify-between gap-3">

          <div className="min-w-0">

            <div className="flex flex-wrap items-center gap-2">

              <h2 className="text-lg md:text-xl font-semibold">

                {stock.symbol}

              </h2>

              <span className="text-xs text-slate-400 bg-[#1C293B] px-2 py-1 rounded">

                {stock.exchange}

              </span>

              {history && !loading && (

                <span className="flex items-center gap-1 text-[10px] text-[#35D6B1] bg-[#35D6B1]/10 px-2 py-1 rounded">

                  <Database size={12} />

                  HISTORICAL

                </span>

              )}

            </div>

            <p className="text-sm text-slate-400 mt-1">

              {stock.name}

            </p>

            <p className="mt-2 text-xs text-slate-400">
              {quote ? <>
                {quoteError ? "Last saved quote" : "Delayed quote"} · {quote.barTime
                  ? new Date(quote.barTime).toLocaleString()
                  : "Daily close · " + quote.tradingDate} · 60s refresh
              </> : "Historical close"}
            </p>

            {(quote || (latestCandle && !loading)) && (

              <div className="flex flex-wrap items-center gap-3 mt-3">

                <h1 className="text-2xl md:text-3xl font-semibold font-financial">

                  {formatPrice(quote ? quote.price : latestCandle.close)}

                </h1>

                {dailyChange !== null && (

                  <span
                    className={`
                      font-financial text-sm
                      px-2 py-1 rounded-md

                      ${
                        isPositive
                          ? "text-[#35D6B1] bg-[#35D6B1]/10"
                          : "text-[#F87171] bg-[#F87171]/10"
                      }
                    `}
                  >

                    {isPositive ? "+" : ""}

                    {dailyChange.toFixed(2)}%

                  </span>

                )}

              </div>

            )}

          </div>

          {/* Chart Controls */}

          <div className="flex gap-1 shrink-0">

            <button
              onClick={refreshData}
              disabled={loading}
              title="Refresh Data"
              aria-label="Refresh data"
              className="p-2 rounded-lg text-slate-400 hover:bg-[#233044] cursor-pointer"
            >

              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />

            </button>

            <button
              onClick={resetZoom}
              title="Reset Zoom"
              aria-label="Reset zoom"
              className="p-2 rounded-lg text-slate-400 hover:bg-[#233044] cursor-pointer"
            >

              <RotateCcw size={18} />

            </button>

            <button
              onClick={() => setExpanded(!expanded)}
              aria-label={
                expanded
                  ? "Exit fullscreen"
                  : "Fullscreen"
              }
              className="p-2 rounded-lg text-slate-400 hover:bg-[#233044] cursor-pointer"
            >

              {expanded ? (
                <Minimize2 size={18} />
              ) : (
                <Maximize2 size={18} />
              )}

            </button>

          </div>

        </div>

      </div>

      {/* Chart Toolbar */}

      <div className="flex flex-wrap justify-between items-center gap-3 px-4 py-3 border-b border-[#233044]">

        {/* Time Ranges */}

        <div className="flex flex-wrap gap-1">

          {ranges.map((range) => (
            <button
              key={range}
              onClick={() => {
                setTimeframe(range);
                setHoverData(null);
              }}
              aria-pressed={timeframe === range}
              className={`
                px-2 md:px-3 py-1.5
                rounded-md
                text-xs font-medium
                cursor-pointer transition-colors

                ${
                  timeframe === range
                    ? "bg-[#E9B65B]/15 text-[#E9B65B]"
                    : "text-slate-400 hover:bg-[#233044]"
                }
              `}
            >

              {range}

            </button>
          ))}

        </div>

        {/* Chart Types */}

        <div className="flex items-center gap-1">

          {chartTypes.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                title={item.title}
                aria-label={item.title}
                aria-pressed={chartType === item.id}
                onClick={() => {
                  setChartType(item.id);
                  setHoverData(null);
                }}
                className={`
                  p-2 rounded-md
                  cursor-pointer transition-colors

                  ${
                    chartType === item.id
                      ? "bg-[#E9B65B]/15 text-[#E9B65B]"
                      : "text-slate-400 hover:bg-[#233044]"
                  }
                `}
              >

                <Icon size={18} />

              </button>
            );
          })}

        </div>

      </div>

      {/* Loading State */}

      {loading && (

        <div className="h-[450px] flex flex-col items-center justify-center gap-4">

          <LoaderCircle
            size={38}
            className="animate-spin text-[#E9B65B]"
          />

          <p className="text-sm text-slate-400">

            Fetching market data...

          </p>

          <p className="text-xs text-slate-500">

            {stock.symbol} · {timeframe}

          </p>

        </div>

      )}

      {/* Error State */}

      {!loading && error && (

        <div className="h-[400px] flex flex-col items-center justify-center gap-4 px-5">

          <AlertTriangle
            size={40}
            className="text-[#F87171]"
          />

          <h3 className="text-lg font-semibold">

            Unable to Load Chart

          </h3>

          <p className="text-sm text-slate-400 text-center">

            {error}

          </p>

          <button
            onClick={refreshData}
            className="flex items-center gap-2 bg-[#E9B65B] text-[#090E17] px-5 py-2 rounded-lg cursor-pointer font-medium"
          >

            <RefreshCw size={16} />

            Try Again

          </button>

        </div>

      )}

      {/* Actual OHLC Data */}

      {!loading && !error && currentCandle && (

        <div className="flex flex-wrap items-center gap-3 md:gap-4 px-4 py-3 text-xs font-financial text-slate-400">

          <span>

            {currentCandle.time}

          </span>

          <span>

            O{" "}

            <span className="text-white">

              {currentCandle.open.toFixed(2)}

            </span>

          </span>

          <span>

            H{" "}

            <span className="text-[#35D6B1]">

              {currentCandle.high.toFixed(2)}

            </span>

          </span>

          <span>

            L{" "}

            <span className="text-[#F87171]">

              {currentCandle.low.toFixed(2)}

            </span>

          </span>

          <span>

            C{" "}

            <span className="text-white">

              {currentCandle.close.toFixed(2)}

            </span>

          </span>

          <span>

            Vol{" "}

            <span className="text-white">

              {currentCandle.volume === null
                ? "N/A"
                : `${(
                    currentCandle.volume / 1000000
                  ).toFixed(2)}M`}

            </span>

          </span>

        </div>

      )}

      {/* Chart Container */}

      {!loading && !error && history && (

        <div
          ref={chartContainerRef}
          className={
            expanded
              ? "w-full flex-1 min-h-[250px]"
              : "w-full h-[300px] sm:h-[350px] lg:h-[450px]"
          }
        />

      )}

      {/* Footer */}

      <div className="flex flex-wrap justify-between items-center gap-2 px-4 py-3 border-t border-[#233044] text-xs text-slate-500">

        {history && !loading ? (

          <div className="flex flex-wrap gap-3">

            <span>

              Yahoo Finance

            </span>

            <span>

              Daily candles · May be delayed

            </span>

            <span>

              {history.end_date}

            </span>

            <span>

              {history.total_candles} candles

            </span>

          </div>

        ) : (

          <span>MarketPulse Financial Data</span>

        )}

        <a
          href="https://www.tradingview.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#E9B65B]"
        >

          Lightweight Charts™ by TradingView

        </a>

      </div>

    </section>
  );
}

export default StockChart;