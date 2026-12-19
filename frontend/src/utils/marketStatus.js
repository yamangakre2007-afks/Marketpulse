export function getMarketStatus(exchange, date = new Date()) {
    const markets = {
        NSE: {
            timezone: "Asia/Kolkata",
            open: 9 * 60 + 15,
            close: 15 * 60 + 30,
        },

        NASDAQ: {
            timezone: "America/New_York",
            open: 9 * 60 + 30,
            close: 16 * 60,
        },
    };

    const market = markets[exchange];

    if (!market) {
        return {
            status: "Unknown",
            color: "#94A3B8",
        };
    }

    const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: market.timezone,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    });

    const parts = formatter.formatToParts(date);

    const getValue = (type) =>
        parts.find((part) => part.type === type).value;

    const day = getValue("weekday");

    const hours = Number(getValue("hour"));

    const minutes = Number(getValue("minute"));

    const currentTime = hours * 60 + minutes;

    // Weekend Detection

    if (day === "Sat" || day === "Sun") {
        return {
            status: "Weekend",
            color: "#94A3B8",
        };
    }

    // Regular Trading Session

    if (
        currentTime >= market.open &&
        currentTime < market.close
    ) {
        return {
            status: "Open",
            color: "#35D6B1",
        };
    }

    // Outside Regular Trading Hours

    return {
        status: "Closed",
        color: "#F87171",
    };
}