// Simple Moving Average

export function calculateSMA(prices, period) {
    return prices.map((_, index) => {
        if (index < period - 1) {
            return null;
        }

        const values = prices.slice(
            index - period + 1,
            index + 1
        );

        const sum = values.reduce(
            (total, value) => total + value,
            0
        );

        return sum / period;
    });
}

// Exponential Moving Average

export function calculateEMA(prices, period) {
    const multiplier = 2 / (period + 1);

    let previousEMA = null;

    return prices.map((price, index) => {
        if (index < period - 1) {
            return null;
        }

        if (index === period - 1) {
            previousEMA =
                prices
                .slice(0, period)
                .reduce((sum, value) => sum + value, 0) /
                period;

            return previousEMA;
        }

        const ema =
            (price - previousEMA) * multiplier + previousEMA;

        previousEMA = ema;

        return ema;
    });
}

// Relative Strength Index

export function calculateRSI(prices, period = 14) {
    const result = Array(prices.length).fill(null);

    if (prices.length <= period) {
        return result;
    }

    let averageGain = 0;
    let averageLoss = 0;

    for (let i = 1; i <= period; i++) {
        const difference = prices[i] - prices[i - 1];

        averageGain += Math.max(difference, 0);
        averageLoss += Math.max(-difference, 0);
    }

    averageGain /= period;
    averageLoss /= period;

    function getRSI() {
        if (averageGain === 0 && averageLoss === 0) {
            return 50;
        }

        if (averageLoss === 0) {
            return 100;
        }

        const relativeStrength = averageGain / averageLoss;

        return 100 - 100 / (1 + relativeStrength);
    }

    result[period] = getRSI();

    for (let i = period + 1; i < prices.length; i++) {
        const difference = prices[i] - prices[i - 1];

        const gain = Math.max(difference, 0);
        const loss = Math.max(-difference, 0);

        averageGain =
            (averageGain * (period - 1) + gain) / period;

        averageLoss =
            (averageLoss * (period - 1) + loss) / period;

        result[i] = getRSI();
    }

    return result;
}

// MACD

export function calculateMACD(prices) {
    const ema12 = calculateEMA(prices, 12);
    const ema26 = calculateEMA(prices, 26);

    const macd = prices.map((_, index) => {
        if (ema12[index] === null || ema26[index] === null) {
            return null;
        }

        return ema12[index] - ema26[index];
    });

    const validMACD = macd.filter(
        (value) => value !== null
    );

    const validSignal = calculateEMA(validMACD, 9);

    const signal = [
        ...Array(macd.length - validMACD.length).fill(null),
        ...validSignal,
    ];

    const histogram = macd.map((value, index) => {
        if (value === null || signal[index] === null) {
            return null;
        }

        return value - signal[index];
    });

    return {
        macd,
        signal,
        histogram,
    };
}

// Bollinger Bands

export function calculateBollingerBands(
    prices,
    period = 20
) {
    const sma = calculateSMA(prices, period);

    return prices.map((_, index) => {
        if (index < period - 1) {
            return {
                upper: null,
                middle: null,
                lower: null,
            };
        }

        const values = prices.slice(
            index - period + 1,
            index + 1
        );

        const mean = sma[index];

        const variance =
            values.reduce(
                (sum, price) => sum + (price - mean) ** 2,
                0
            ) / period;

        const standardDeviation = Math.sqrt(variance);

        return {
            upper: mean + 2 * standardDeviation,
            middle: mean,
            lower: mean - 2 * standardDeviation,
        };
    });
}

// Historical Volatility
// Annualized using 252 trading sessions

export function calculateVolatility(
    prices,
    period = 20
) {
    if (prices.length <= period) return null;

    const recentPrices = prices.slice(-(period + 1));

    const returns = [];

    for (let i = 1; i < recentPrices.length; i++) {
        returns.push(
            Math.log(recentPrices[i] / recentPrices[i - 1])
        );
    }

    const mean =
        returns.reduce((sum, value) => sum + value, 0) /
        returns.length;

    const variance =
        returns.reduce(
            (sum, value) => sum + (value - mean) ** 2,
            0
        ) / (returns.length - 1);

    return Math.sqrt(variance) * Math.sqrt(252) * 100;
}