import { useAuth } from "./context/AuthContext";
import { useState, lazy } from "react";

// Layout Components
import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";

// Dashboard Components
import MarketOverview from "./components/dashboard/MarketOverview";
import StockChart from "./components/charts/StockChart";
import Books, { Reports } from "./pages/Books";
import { Alerts, Research, News } from "./pages/Tools";
import { useResource } from "./services/workspace";
import Watchlist from "./components/dashboard/Watchlist";
import MarketMovers from "./components/dashboard/MarketMovers";
import AIInsights from "./components/dashboard/AIInsights";


// Pages






// Market Data
import { stocks } from "./data/marketData";

const TechnicalAnalysis = lazy(() => import("./pages/TechnicalAnalysis"));
const StockComparison = lazy(() => import("./pages/StockComparison"));
const StockExplorer = lazy(() => import("./pages/StockExplorer"));
const PersonalWatchlists = lazy(() => import("./pages/PersonalWatchlists"));
const Settings = lazy(() => import("./pages/Settings"));

const Admin = lazy(() => import("./pages/Admin"));
function App() {
  const { user } = useAuth();
  const feed = useResource("/alerts", 60000);
  const [activePage, setActivePage] =
    useState("Overview");

  const [selectedStock, setSelectedStock] =
    useState(stocks[0]);

  const [mobileOpen, setMobileOpen] =
    useState(false);

  // Handle Stock Selection

  function handleStockSelection(stock) {
    setSelectedStock(stock);

    setActivePage("Overview");

    setMobileOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Handle Page Navigation

  function handlePageChange(page) {
    setActivePage(page.trim());

    setMobileOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Render Active Page

  function renderPage() {
    switch (activePage.trim()) {

      // ==========================
      // Overview
      // ==========================

      case "Admin": return user?.is_admin ? <Admin owner={user} /> : null;
      case "Overview":
        return (
          <>

            {/* Market Indices */}

            <MarketOverview />

            {/* Main Dashboard */}

            <div className="grid grid-cols-1 xl:grid-cols-10 gap-5">

              {/* Stock Chart */}

              <div className="xl:col-span-7 min-w-0">

                <StockChart
                  key={selectedStock.symbol}
                  stock={selectedStock}
                />

              </div>

              {/* Portfolio and Watchlist */}

              <div className="xl:col-span-3 min-w-0 flex flex-col gap-5">

                <Books compact open={() => handlePageChange("Portfolio")} />

                <Watchlist
                  onSelectStock={handleStockSelection}
                  selectedStock={selectedStock}
                />

              </div>

            </div>

            {/* AI Market Intelligence */}

            <div className="mt-6">

              <AIInsights />

            </div>

            {/* Market Movers */}

            <div className="mt-6">

              <MarketMovers
                onSelectStock={handleStockSelection}
              />

            </div>

            {/* Financial News */}

            <div className="mt-6">

              <News stock={selectedStock} compact key={selectedStock.symbol} />

            </div>

          </>
        );

      // ==========================
      // Markets
      // ==========================

      case "Markets":
        return (
          <>

            <MarketOverview />

            <MarketMovers
              onSelectStock={handleStockSelection}
            />

          </>
        );

      // ==========================
      // Stock Explorer
      // ==========================

      case "Stock Explorer":
        return (
          <StockExplorer
            selectedStock={selectedStock}
            setSelectedStock={setSelectedStock}
          />
        );

      // ==========================
      // Personal Watchlists
      // ==========================

      case "Watchlist":
        return (
          <PersonalWatchlists />
        );

      // ==========================
      // Portfolio
      // ==========================

      case "Portfolio":
        return (
          <Books />
        );

      // ==========================
      // Financial News
      // ==========================

      case "News":
        return (
          <News stock={selectedStock} />
        );

      // ==========================
      // Technical Analysis
      // ==========================

      case "Technical Analysis":
        return (
          <TechnicalAnalysis
            selectedStock={selectedStock}
            setSelectedStock={setSelectedStock}
          />
        );

      // ==========================
      // Stock Comparison
      // ==========================

      case "Stock Comparison":
        return (
          <StockComparison />
        );

      // ==========================
      // AI Intelligence
      // ==========================

      case "AI Intelligence":
        return (
          <><Research stock={selectedStock}/><AIInsights /></>
        );

      // ==========================
      // Settings
      // ==========================

      case "Settings":
        return (
          <Settings />
        );

      // ==========================
      // Trading and tools
      case "Paper Trading":
        return <Books key="paper" book="paper" />;
      case "Price Alerts":
        return <Alerts feed={feed} />;
      case "Reports":
        return <Reports />;

      // Unknown Page
      // ==========================

      default:
        return (
          <div className="text-center p-10">

            <h2 className="text-xl font-semibold">

              Page Not Found

            </h2>

            <p className="text-slate-400 mt-3">

              Unknown page: {activePage}

            </p>

            <button
              onClick={() =>
                handlePageChange("Overview")
              }
              className="mt-5 text-[#E9B65B] cursor-pointer"
            >

              Return to Dashboard

            </button>

          </div>
        );
    }
  }

  // ==========================
  // Main Application Layout
  // ==========================

  return (
    <div className="flex min-h-screen bg-[#090E17]">

      {/* Sidebar */}

      <Sidebar
        activePage={activePage}
        setActivePage={handlePageChange}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      {/* Main Content */}

      <div className="flex-1 min-w-0 flex flex-col">

        {/* Navbar */}

        <Navbar
          setActivePage={handlePageChange}
          alerts={feed.data || []}
          activePage={activePage}
          onSelectStock={handleStockSelection}
          setMobileOpen={setMobileOpen}
        />

        {/* Active Page */}

        <main className="flex-1 p-4 lg:p-6">

          {renderPage()}

        </main>

        {/* Footer */}

        <footer className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-[#233044] text-xs text-slate-500">

          <span>
            © 2026 MarketPulse
          </span>

          <span>
            Delayed and illustrative data · Educational purposes only
          </span>

          <span>
            Developed by Yaman Gakre
          </span>

        </footer>

      </div>

    </div>
  );
}

export default App;