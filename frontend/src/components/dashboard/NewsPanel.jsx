import { useState } from "react";

import {
  Newspaper,
  Clock,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowUpRight,
} from "lucide-react";

import { newsData } from "../../data/newsData";
import { stocks } from "../../data/marketData";

function NewsPanel({ onSelectStock }) {
  const [category, setCategory] = useState("All");
  const [market, setMarket] = useState("All");
  const [expandedNews, setExpandedNews] = useState(null);
  const [showAll, setShowAll] = useState(false);

  const categories = [
    "All",
    "Technology",
    "Banking",
    "Energy",
    "Automobile",
    "Consumer",
  ];

  const markets = ["All", "India", "US"];

  const filteredNews = newsData.filter((news) => {
    const categoryMatch =
      category === "All" || news.category === category;

    const marketMatch =
      market === "All" || news.market === market;

    return categoryMatch && marketMatch;
  });

  const displayedNews = showAll
    ? filteredNews
    : filteredNews.slice(0, 4);

  function handleStockClick(symbol) {
    const stock = stocks.find(
      (item) => item.symbol === symbol
    );

    if (stock) {
      onSelectStock(stock);
    }
  }

  function getSentimentStyle(sentiment) {
    if (sentiment === "Positive") {
      return "text-[#35D6B1] bg-[#35D6B1]/10";
    }

    if (sentiment === "Negative") {
      return "text-[#F87171] bg-[#F87171]/10";
    }

    return "text-[#E9B65B] bg-[#E9B65B]/10";
  }

  return (
    <section className="bg-[#111A27] border border-[#233044] rounded-xl overflow-hidden">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4 p-5 border-b border-[#233044]">

        <div className="flex items-center gap-3">

          <Newspaper
            size={22}
            className="text-[#E9B65B]"
          />

          <h2 className="text-lg font-semibold">
            Market News
          </h2>

          <span className="text-[10px] text-[#E9B65B] border border-[#E9B65B]/25 bg-[#E9B65B]/10 rounded px-2 py-1">
            SAMPLE NEWS
          </span>

        </div>

        {/* Market Filter */}

        <div className="flex items-center gap-1 bg-[#090E17] rounded-lg p-1">

          {markets.map((item) => (
            <button
              key={item}
              onClick={() => {
                setMarket(item);
                setShowAll(false);
                setExpandedNews(null);
              }}
              className={`
                px-4 py-1.5
                rounded-md text-xs
                cursor-pointer transition-colors

                ${
                  market === item
                    ? "text-[#E9B65B] bg-[#E9B65B]/15"
                    : "text-slate-400 hover:text-white"
                }
              `}
            >
              {item}
            </button>
          ))}

        </div>

      </div>

      {/* Category Filters */}

      <div className="flex gap-2 p-4 overflow-x-auto border-b border-[#233044]">

        {categories.map((item) => (
          <button
            key={item}
            onClick={() => {
              setCategory(item);
              setShowAll(false);
              setExpandedNews(null);
            }}
            className={`
              whitespace-nowrap
              px-4 py-2 rounded-lg
              text-xs font-medium
              cursor-pointer transition-all

              ${
                category === item
                  ? "bg-[#E9B65B] text-[#090E17]"
                  : "bg-[#162131] text-slate-400 hover:text-white"
              }
            `}
          >
            {item}
          </button>
        ))}

      </div>

      {/* News Articles */}

      <div>

        {displayedNews.map((news) => (
          <article
            key={news.id}
            className="p-5 border-b border-[#233044] hover:bg-[#141F2F] transition-colors"
          >

            {/* Article Information */}

            <div className="flex flex-wrap items-center gap-3 mb-3">

              <span className="text-xs text-[#60A5FA] font-medium">
                {news.category}
              </span>

              <span className="text-xs text-slate-500">
                {news.market}
              </span>

              <div className="flex items-center gap-1 text-xs text-slate-500">

                <Clock size={13} />

                {news.time}

              </div>

              {/* Sentiment */}

              <span
                className={`
                  flex items-center gap-1
                  px-2 py-1 rounded-md
                  text-[11px] font-medium
                  ${getSentimentStyle(news.sentiment)}
                `}
              >
                {news.sentiment === "Positive" ? (
                  <TrendingUp size={13} />
                ) : news.sentiment === "Negative" ? (
                  <TrendingDown size={13} />
                ) : (
                  <Minus size={13} />
                )}

                {news.sentiment}

              </span>

            </div>

            {/* Headline */}

            <button
              onClick={() =>
                setExpandedNews(
                  expandedNews === news.id
                    ? null
                    : news.id
                )
              }
              aria-expanded={expandedNews === news.id}
              className="flex items-start justify-between gap-4 w-full text-left cursor-pointer"
            >

              <h3 className="text-base font-semibold text-white hover:text-[#E9B65B] transition-colors">
                {news.title}
              </h3>

              {expandedNews === news.id ? (
                <ChevronUp
                  size={18}
                  className="text-slate-400 shrink-0"
                />
              ) : (
                <ChevronDown
                  size={18}
                  className="text-slate-400 shrink-0"
                />
              )}

            </button>

            {/* Summary */}

            <p className="text-sm text-slate-400 mt-2 leading-6">
              {news.summary}
            </p>

            {/* Expanded Article */}

            {expandedNews === news.id && (
              <div className="mt-4 bg-[#0C1320] border border-[#233044] rounded-lg p-4">

                <p className="text-sm leading-7 text-slate-300">
                  {news.description}
                </p>

              </div>
            )}

            {/* Related Stocks */}

            <div className="flex flex-wrap items-center gap-2 mt-4">

              {news.stocks.map((symbol) => (
                <button
                  key={symbol}
                  onClick={() => handleStockClick(symbol)}
                  className="flex items-center gap-1 text-xs font-financial text-slate-300 bg-[#1C293B] border border-[#233044] px-3 py-1.5 rounded-md hover:text-[#E9B65B] hover:border-[#E9B65B]/40 transition-colors cursor-pointer"
                >

                  {symbol}

                  <ArrowUpRight size={12} />

                </button>
              ))}

            </div>

          </article>
        ))}

        {/* Empty State */}

        {filteredNews.length === 0 && (
          <div className="py-12 text-center">

            <Newspaper
              size={35}
              className="mx-auto text-slate-600 mb-3"
            />

            <p className="text-sm text-slate-400">
              No articles available for these filters.
            </p>

            <button
              onClick={() => {
                setCategory("All");
                setMarket("All");
              }}
              className="text-[#E9B65B] text-sm mt-3 cursor-pointer"
            >
              Reset Filters
            </button>

          </div>
        )}

      </div>

      {/* View More */}

      {filteredNews.length > 4 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="flex justify-center items-center gap-2 w-full py-4 text-sm text-[#E9B65B] hover:bg-[#162131] transition-colors cursor-pointer"
        >

          {showAll ? "Show Less" : "View All News"}

          {showAll ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}

        </button>
      )}

      {/* Disclaimer */}

      <div className="px-5 py-3 bg-[#0C1320] border-t border-[#233044]">

        <p className="text-[11px] text-slate-500">
          Fictional articles, timestamps and sentiment labels
          for demonstration purposes only.
        </p>

      </div>

    </section>
  );
}

export default NewsPanel;