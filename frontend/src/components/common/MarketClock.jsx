import { useEffect, useState } from "react";

import {
  getMarketStatus,
} from "../../utils/marketStatus";

function MarketClock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const markets = [
    {
      name: "NSE",
      timezone: "Asia/Kolkata",
      label: "IST",
    },

    {
      name: "NASDAQ",
      timezone: "America/New_York",
      label: "ET",
    },
  ];

  return (
    <div
      className="hidden xl:flex items-center gap-5"
      title="Estimated regular trading hours. Holidays and special sessions are excluded."
    >

      {markets.map((market) => {
        const marketStatus = getMarketStatus(
          market.name,
          time
        );

        const localTime = time.toLocaleTimeString(
          "en-GB",
          {
            timeZone: market.timezone,
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }
        );

        return (
          <div key={market.name}>

            <div className="flex items-center gap-2">

              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: marketStatus.color,
                }}
              />

              <span className="text-xs text-slate-400">

                {market.name}

              </span>

              <span
                className="text-xs font-medium"
                style={{
                  color: marketStatus.color,
                }}
              >

                {marketStatus.status}

              </span>

            </div>

            <p className="font-financial text-sm mt-1">

              {localTime} {market.label}

            </p>

          </div>
        );
      })}

      <span className="text-[10px] text-slate-500">
        Scheduled hours
      </span>

    </div>
  );
}

export default MarketClock;