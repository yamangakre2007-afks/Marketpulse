export function generateChartData(stock) {
    const candles = [];

    const date = new Date("2026-12-16T00:00:00Z");

    let seed = 0;

    for (const character of stock.symbol) {
        seed = (seed * 31 + character.charCodeAt(0)) >>> 0;
    }

    // Generate consistent demo values
    function random() {
        seed = (1664525 * seed + 1013904223) >>> 0;
        return seed / 4294967296;
    }

    let closingPrice = stock.price;

    while (candles.length < 260) {
        const day = date.getUTCDay();

        // Skip weekends
        if (day !== 0 && day !== 6) {
            const close = closingPrice;

            const open =
                candles.length === 0 ?
                stock.price / (1 + stock.change / 100) :
                close * (1 + (random() - 0.5) * 0.035);

            const high =
                Math.max(open, close) * (1 + random() * 0.012);

            const low =
                Math.min(open, close) * (1 - random() * 0.012);

            const volume = Math.floor(
                500000 + random() * 8000000
            );

            candles.push({
                time: date.toISOString().split("T")[0],
                open: Number(open.toFixed(2)),
                high: Number(high.toFixed(2)),
                low: Number(low.toFixed(2)),
                close: Number(close.toFixed(2)),
                volume,
            });

            closingPrice = open;
        }

        date.setUTCDate(date.getUTCDate() - 1);
    }

    return candles.reverse();
}