import UserMenu from "./UserMenu";
import {
  useState,
  useEffect,
  useRef,
} from "react";

import {
  Search,
  Bell,
  Command,
  X,
  Menu,
} from "lucide-react";

import { useMarket } from "../../context/MarketContext";

import {
  useSettings,
} from "../../context/SettingsContext";

import MarketClock from "../common/MarketClock";

function Navbar({
  activePage,
  alerts = [],
  onSelectStock,
  setMobileOpen,
  setActivePage,
}) {
  const { settings } = useSettings();
const {
  availableStocks: stocks,
  loading,
  error,
} = useMarket();
  const [search, setSearch] = useState("");

  const [showNotifications, setShowNotifications] =
    useState(false);

  const dialogRef = useRef(null);

  const notificationRef = useRef(null);

  const searchInputRef = useRef(null);

  // Open Search Modal

  function openSearch() {
    setShowNotifications(false);

    if (dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }

    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }

  // Close Search Modal

  function closeSearch() {
    if (dialogRef.current) {
      dialogRef.current.close();
    }

    setSearch("");
  }

  // Keyboard Shortcuts

  useEffect(() => {
    function handleShortcut(event) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        openSearch();
      }

      if (event.key === "Escape") {
        setShowNotifications(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleShortcut
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleShortcut
      );
    };
  }, []);

  // Close Notifications on Outside Click

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    }

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, []);

  // Filter Stocks

  const filteredStocks = stocks.filter((stock) => {
    const query = search.trim().toLowerCase();

    return (
      stock.symbol.toLowerCase().includes(query) ||
      stock.name.toLowerCase().includes(query) ||
      stock.exchange.toLowerCase().includes(query)
    );
  });

  // Select Stock

  function selectStock(stock) {
    onSelectStock(stock);

    closeSearch();
  }

  // Format Stock Price

  function formatPrice(stock) {
    const isIndian = stock.exchange === "NSE";

    return stock.price.toLocaleString(
      isIndian ? "en-IN" : "en-US",
      {
        style: "currency",
        currency: isIndian ? "INR" : "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );
  }

  return (
    <>

      {/* =========================== */}
      {/* Main Navbar */}
      {/* =========================== */}

      <header className="sticky top-0 z-40 bg-[#0C1320] border-b border-[#233044]">

        <div className="flex items-center justify-between gap-3 px-3 sm:px-5 lg:px-6 min-h-16 lg:min-h-20">

          {/* Mobile Menu and Page Title */}

          <div className="flex items-center gap-3 min-w-0">

            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:bg-[#233044] cursor-pointer"
            >

              <Menu size={23} />

            </button>

            <div className="min-w-0">

              <h1 className="text-base lg:text-xl font-semibold text-white truncate">

                {activePage}

              </h1>

              <p className="hidden sm:block text-xs text-slate-500 mt-1">

                Market Terminal

              </p>

            </div>

          </div>

          {/* Desktop Search Bar */}

          <button
            onClick={openSearch}
            className="hidden md:flex items-center gap-3 bg-[#111A27] border border-[#233044] rounded-lg px-4 py-2.5 flex-1 min-w-0 max-w-80 hover:border-[#E9B65B]/60 transition-colors cursor-pointer"
          >

            <Search
              size={17}
              className="text-slate-400 shrink-0"
            />

            <span className="text-sm text-slate-500 flex-1 text-left truncate">

              Search stocks...

            </span>

            <div className="hidden lg:flex items-center gap-1 text-xs text-slate-400 border border-[#233044] rounded px-2 py-1">

              <Command size={12} />

              K

            </div>

          </button>

          {/* Automatic Market Status and Clocks */}

          <MarketClock />

          {/* Right Controls */}

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">

            {/* Mobile Search Button */}

            <button
              onClick={openSearch}
              aria-label="Search stocks"
              className="md:hidden text-slate-400 p-2 hover:text-white cursor-pointer"
            >

              <Search size={20} />

            </button>

            {/* Demo Data Badge */}

            <span className="text-[9px] sm:text-[10px] font-semibold tracking-wider bg-[#E9B65B]/10 border border-[#E9B65B]/25 text-[#E9B65B] px-2 sm:px-3 py-1.5 rounded-md whitespace-nowrap">

              MIXED

              <span className="hidden sm:inline">

                {" "}DATA

              </span>

            </span>

            {/* Notifications */}

            {settings.notifications && settings.priceAlerts && (

              <div
                ref={notificationRef}
                className="relative"
              >

                <button
                  onClick={() =>
                    setShowNotifications(
                      !showNotifications
                    )
                  }
                  aria-label="Notifications"
                  aria-expanded={showNotifications}
                  className="relative text-slate-400 hover:text-white cursor-pointer p-1"
                >

                  <Bell size={20} />

                  {alerts.some(a=>a.fired&&!a.seen) && <span className="absolute top-0 right-0 w-2 h-2 bg-[#E9B65B] rounded-full" />}

                </button>

                {showNotifications && (
                  <div className="absolute right-0 top-10 z-50 w-72 max-w-[72vw] bg-[#111A27] border border-[#233044] rounded-xl shadow-xl p-4">
                    <h3 className="font-semibold mb-2">Price notifications</h3>
                    {alerts.filter(a=>a.fired&&!a.seen).slice(0,5).map(a=>(
                      <p className="py-2 text-sm" key={a.id}>{a.symbol} · {a.currency} {a.price}</p>
                    ))}
                    {!alerts.some(a=>a.fired&&!a.seen)&&<p className="text-sm text-slate-400">No unread alerts</p>}
                    <button className="mt-3 text-sm text-[#E9B65B]" onClick={()=>{
                      setShowNotifications(false);
                      setActivePage("Price Alerts");
                    }}>Manage alerts →</button>
                  </div>
                )}
              </div>
            )}

            {/* User Profile */}

            <UserMenu />

          </div>

        </div>

      </header>

      {/* =========================== */}
      {/* Stock Search Modal */}
      {/* =========================== */}

      <dialog
        ref={dialogRef}
        onClose={() => setSearch("")}
        aria-label="Search stocks"
        className="m-auto w-[92%] max-w-xl bg-[#111A27] text-white border border-[#233044] rounded-xl backdrop:bg-black/70 shadow-2xl"
      >

        {/* Search Input */}

        <div className="flex items-center gap-3 border-b border-[#233044] p-4 sm:p-5">

          <Search
            size={20}
            className="text-slate-400 shrink-0"
          />

          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search stocks or companies..."
            aria-label="Search stocks"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter" &&
                filteredStocks.length > 0
              ) {
                selectStock(filteredStocks[0]);
              }
            }}
            className="flex-1 min-w-0 bg-transparent outline-none text-white placeholder:text-slate-500"
          />

          <button
            onClick={closeSearch}
            aria-label="Close search"
            className="text-slate-400 hover:text-white cursor-pointer"
          >

            <X size={20} />

          </button>

        </div>

        {/* Search Results Count */}

        <div className="flex justify-between items-center px-5 py-3 border-b border-[#233044]">

          <span className="text-xs text-slate-500">

            {search.trim()
              ? "Search Results"
              : "Available Stocks"}

          </span>

          <span className="text-xs text-slate-400">

            {filteredStocks.length} Stocks

          </span>

        </div>

        {/* Search Results */}

        <div className="max-h-[55dvh] overflow-y-auto p-2">

          {filteredStocks.length > 0 ? (

            filteredStocks.map((stock) => (

              <button
                key={stock.symbol}
                onClick={() => selectStock(stock)}
                className="w-full flex items-center justify-between gap-3 p-3 sm:p-4 hover:bg-[#162131] rounded-lg cursor-pointer transition-colors"
              >

                {/* Stock Information */}

                <div className="flex items-center gap-3 min-w-0">

                  <div className="hidden sm:flex w-10 h-10 shrink-0 rounded-lg bg-[#1C293B] border border-[#233044] items-center justify-center text-xs font-semibold text-[#E9B65B]">

                    {stock.symbol.slice(0, 2)}

                  </div>

                  <div className="text-left min-w-0">

                    <div className="flex flex-wrap items-center gap-2">

                      <span className="font-semibold text-sm">

                        {stock.symbol}

                      </span>

                      <span className="text-[10px] text-slate-400 bg-[#233044] px-2 py-1 rounded">

                        {stock.exchange}

                      </span>

                    </div>

                    <p className="text-xs text-slate-500 mt-1 truncate">

                      {stock.name}

                    </p>

                  </div>

                </div>

                {/* Stock Price */}

                <div className="text-right font-financial shrink-0">

                  <p className="text-sm">

                    {formatPrice(stock)}

                  </p>

                  <p
                    className={`text-xs mt-1 ${
                      stock.change >= 0
                        ? "text-[#35D6B1]"
                        : "text-[#F87171]"
                    }`}
                  >

                    {stock.change >= 0 ? "+" : ""}
                    {stock.change.toFixed(2)}%

                  </p>

                </div>

              </button>

            ))

          ) : (

            <div className="text-center py-10">

              <Search
                size={35}
                className="mx-auto text-slate-500 mb-4"
              />

              <h3 className="text-sm font-semibold">

                {loading
  ? "Loading market data..."
  : error
  ? "Market data unavailable"
  : "No stocks found"}

              </h3>

              <p className="text-xs text-slate-500 mt-2">

                Try another company name or symbol.

              </p>

            </div>

          )}

        </div>

        {/* Search Footer */}

        <div className="hidden sm:flex justify-between items-center border-t border-[#233044] p-4 text-xs text-slate-500">

          <span>

            Enter to select first result

          </span>

          <span>

            ESC to close

          </span>

        </div>

      </dialog>

    </>
  );
}

export default Navbar;