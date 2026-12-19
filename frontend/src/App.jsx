import Settings from "./pages/Settings";
import { useState } from "react";

// Layout Components
import Sidebar from "./components/layout/Sidebar";
import Navbar from "./components/layout/Navbar";

// Dashboard Components
import MarketOverview from "./components/dashboard/MarketOverview";
import StockChart from "./components/charts/StockChart";
import PortfolioSummary from "./components/dashboard/PortfolioSummary";
import Watchlist from "./components/dashboard/Watchlist";
import MarketMovers from "./components/dashboard/MarketMovers";
import AIInsights from "./components/dashboard/AIInsights";
import NewsPanel from "./components/dashboard/NewsPanel";

// Pages
import StockExplorer from "./pages/StockExplorer";
import TechnicalAnalysis from "./pages/TechnicalAnalysis";
import StockComparison from "./pages/StockComparison";

// Market Data
import { stocks } from "./data/marketData";

function App() {
  const [activePage, setActivePage] = useState("Overview");

  const [selectedStock, setSelectedStock] = useState(stocks[0]);

  // Handle Stock Selection

  function handleStockSelection(stock) {
    setSelectedStock(stock);

    setActivePage("Overview");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // Handle Page Navigation

  function handlePageChange(page) {
    setActivePage(page.trim());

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

                <PortfolioSummary />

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

              <NewsPanel
                onSelectStock={handleStockSelection}
              />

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
      // Watchlist
      // ==========================

      case "Watchlist":
        return (
          <Watchlist
            onSelectStock={handleStockSelection}
            selectedStock={selectedStock}
          />
        );

      // ==========================
      // Portfolio
      // ==========================

      case "Portfolio":
        return (
          <PortfolioSummary />
        );

      // ==========================
      // Financial News
      // ==========================

      case "News":
        return (
          <NewsPanel
            onSelectStock={handleStockSelection}
          />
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
          <AIInsights />
        );

      // ==========================
      // Upcoming Features
      // ==========================

case "Settings":
  return <Settings />;

case "Paper Trading":
case "Price Alerts":
case "Reports":

        return (
          <div className="bg-[#111A27] border border-[#233044] rounded-xl p-10 text-center">

            <span className="inline-block text-xs font-semibold tracking-wider text-[#E9B65B] bg-[#E9B65B]/10 border border-[#E9B65B]/20 rounded-lg px-4 py-2">

              UPCOMING FEATURE

            </span>

            <h2 className="text-2xl font-semibold text-white mt-5">

              {activePage}

            </h2>

            <p className="text-slate-400 mt-3">

              This feature is currently under development.

            </p>

            <button
              onClick={() => handlePageChange("Overview")}
              className="mt-6 bg-[#E9B65B] text-[#090E17] font-semibold px-5 py-2.5 rounded-lg hover:bg-[#F2C575] transition-colors cursor-pointer"
            >

              Back to Dashboard

            </button>

          </div>
        );

      // ==========================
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
              onClick={() => handlePageChange("Overview")}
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
      />

      {/* Main Content */}

      <div className="flex-1 min-w-0 flex flex-col">

        {/* Navbar */}

        <Navbar
          activePage={activePage}
          onSelectStock={handleStockSelection}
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
            Illustrative market data · Educational purposes only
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

