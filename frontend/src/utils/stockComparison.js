import { generateChartData } from "../data/chartData";

import {
    calculateRSI,
    calculateVolatility,
} from "./technicalIndicators";

// Calculate percentage return

export function calculateReturn(startPrice, endPrice) {
    return ((endPrice - startPrice) / startPrice) * 100;
}

// Calculate maximum drawdown

export function calculateMaxDrawdown(prices) {
    let peak = prices[0];
    let maxDrawdown = 0;

    for (const price of prices) {
        if (price > peak) {
            peak = price;
        }

        const drawdown = ((price - peak) / peak) * 100;

        if (drawdown < maxDrawdown) {
            maxDrawdown = drawdown;
        }
    }

    return maxDrawdown;
}

// Calculate comparison statistics

export function compareStocks(selectedStocks, days) {
    const results = selectedStocks.map((stock) => {
        const allCandles = generateChartData(stock);

        const candles = allCandles.slice(-(days + 1));

        const prices = candles.map((item) => item.close);

        const allPrices = allCandles.map(
            (item) => item.close
        );

        const startPrice = prices[0];

        const endPrice = prices[prices.length - 1];

        const totalReturn = calculateReturn(
            startPrice,
            endPrice
        );

        const volatility = calculateVolatility(
            prices,
            prices.length - 1
        );

        const maxDrawdown = calculateMaxDrawdown(prices);

        const rsiValues = calculateRSI(allPrices);

        const rsi = rsiValues[rsiValues.length - 1];

        const normalizedData = candles.map((candle) => ({
            date: candle.time,

            value: calculateReturn(
                startPrice,
                candle.close
            ),
        }));

        return {
            symbol: stock.symbol,
            name: stock.name,
            exchange: stock.exchange,
            price: stock.price,
            totalReturn,
            volatility,
            maxDrawdown,
            rsi,
            normalizedData,
        };
    });

    const chartData =
        (results.length > 0 ? results[0].normalizedData : []).map((item, index) => {
            const point = {
                date: item.date,
            };

            results.forEach((stock) => {
                point[stock.symbol] =
                    stock.normalizedData[index].value;
            });

            return point;
        }) || [];

    const rankings = [...results].sort(
        (a, b) => b.totalReturn - a.totalReturn
    );

    return {
        results,
        chartData,
        rankings,
    };
}