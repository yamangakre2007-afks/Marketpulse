import { generateChartData } from "../data/chartData";

export const sectorMap = {
    Technology: [
        "TCS", "INFY", "WIPRO", "AAPL",
        "MSFT", "NVDA", "AMD", "INTC", "CRM",
    ],

    Financials: [
        "HDFCBANK", "ICICIBANK", "SBIN",
        "AXISBANK", "BAJFINANCE", "JPM", "V",
    ],

    Automobile: ["MARUTI", "TSLA"],

    Energy: ["RELIANCE"],

    Healthcare: ["SUNPHARMA"],

    Consumer: ["ITC", "TITAN", "WMT", "AMZN"],

    Communication: [
        "GOOGL", "META", "NFLX", "DIS", "BHARTIARTL",
    ],

    Industrials: ["LT"],
};

export function calculateMarketAnalytics(stocks) {
    const advancing = stocks.filter(
        (stock) => stock.change > 0
    ).length;

    const declining = stocks.filter(
        (stock) => stock.change < 0
    ).length;

    const unchanged = stocks.length - advancing - declining;

    const sentimentScore = stocks.length ?
        Math.round((advancing / stocks.length) * 100) :
        0;

    let sentiment = "Neutral";

    if (sentimentScore >= 60) {
        sentiment = "Bullish";
    } else if (sentimentScore <= 40) {
        sentiment = "Bearish";
    }

    const averageChange = stocks.length ?
        stocks.reduce(
            (sum, stock) => sum + stock.change,
            0
        ) / stocks.length :
        0;

    const sectors = Object.entries(sectorMap)
        .map(([name, symbols]) => {
            const sectorStocks = stocks.filter((stock) =>
                symbols.includes(stock.symbol)
            );

            const change = sectorStocks.length ?
                sectorStocks.reduce(
                    (sum, stock) => sum + stock.change,
                    0
                ) / sectorStocks.length :
                0;

            return {
                name,
                change,
                count: sectorStocks.length,
            };
        })
        .filter((sector) => sector.count > 0)
        .sort((a, b) => b.change - a.change);

    const sortedStocks = [...stocks].sort(
        (a, b) => b.change - a.change
    );

    // Average 20-day historical volatility

    const volatilities = stocks.map((stock) => {
        const candles = generateChartData(stock).slice(-21);

        const returns = [];

        for (let i = 1; i < candles.length; i++) {
            const current = candles[i].close;
            const previous = candles[i - 1].close;

            returns.push(
                ((current - previous) / previous) * 100
            );
        }

        if (returns.length < 2) return 0;

        const mean =
            returns.reduce((sum, value) => sum + value, 0) /
            returns.length;

        const variance =
            returns.reduce(
                (sum, value) => sum + (value - mean) ** 2,
                0
            ) / (returns.length - 1);

        return Math.sqrt(variance);
    });

    const volatility = volatilities.length ?
        volatilities.reduce(
            (sum, value) => sum + value,
            0
        ) / volatilities.length :
        0;

    return {
        advancing,
        declining,
        unchanged,
        sentiment,
        sentimentScore,
        averageChange,
        sectors,
        volatility,
        topGainer: sortedStocks[0],
        topLoser: sortedStocks[sortedStocks.length - 1],
    };
}