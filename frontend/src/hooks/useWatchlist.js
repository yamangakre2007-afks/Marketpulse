import { useState, useEffect } from "react";

const defaultWatchlist = [
    "RELIANCE",
    "TCS",
    "INFY",
    "AAPL",
    "NVDA",
    "MSFT",
    "TSLA",
];

const storageKey = "marketpulse-watchlist";

export default function useWatchlist() {
    const [watchlist, setWatchlist] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem(storageKey)
            );

            return Array.isArray(saved) ?
                saved :
                defaultWatchlist;
        } catch {
            return defaultWatchlist;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(
                storageKey,
                JSON.stringify(watchlist)
            );
        } catch {
            console.warn("Unable to save watchlist");
        }
    }, [watchlist]);

    function toggleWatchlist(symbol) {
        setWatchlist((previous) => {
            if (previous.includes(symbol)) {
                return previous.filter(
                    (item) => item !== symbol
                );
            }

            return [...previous, symbol];
        });
    }

    function isWatchlisted(symbol) {
        return watchlist.includes(symbol);
    }

    return {
        watchlist,
        setWatchlist,
        toggleWatchlist,
        isWatchlisted,
    };
}