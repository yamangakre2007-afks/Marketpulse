import {
  Activity,
  ShieldCheck,
  ChartCandlestick,
  BrainCircuit,
  TrendingUp,
} from "lucide-react";

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#090E17] text-white flex">

      {/* Left Section */}

      <div className="hidden lg:flex w-1/2 relative overflow-hidden border-r border-slate-800 flex-col justify-between p-14">

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(233,182,91,0.07),_transparent_70%)]" />

        {/* Logo */}

        <div className="relative flex items-center gap-3">
          <Activity
            size={38}
            className="text-[#E9B65B]"
          />

          <h1 className="text-3xl font-bold tracking-tight">
            Market
            <span className="text-[#E9B65B]">
              Pulse
            </span>
          </h1>
        </div>

        {/* Main Content */}

        <div className="relative max-w-xl">

          <div className="flex items-center gap-2 mb-6">

            <div className="w-2 h-2 rounded-full bg-[#35D6B1] animate-pulse" />

            <span className="text-xs tracking-[0.25em] text-[#35D6B1]">
              FINANCIAL INTELLIGENCE
            </span>

          </div>

          <h2 className="text-5xl xl:text-6xl font-bold leading-tight">

            Your markets.

            <br />

            Your portfolio.

            <br />

            <span className="text-[#E9B65B]">
              Your edge.
            </span>

          </h2>

          <p className="text-slate-400 text-lg mt-6 leading-relaxed">
            Explore global markets, analyse stock performance
            and manage your investments from one intelligent
            workspace.
          </p>

          {/* Decorative Chart */}

          <div className="mt-10 bg-[#111A27] border border-slate-800 rounded-2xl p-6">

            <div className="flex justify-between items-center">

              <div>
                <p className="text-slate-400 text-sm">
                  Portfolio Performance
                </p>

                <h3 className="text-2xl font-semibold mt-2 font-mono">
                  ₹2,48,560.00
                </h3>
              </div>

              <div className="flex gap-1 items-center text-[#35D6B1] bg-[#35D6B1]/10 px-3 py-2 rounded-lg">

                <TrendingUp size={17} />

                +8.00%

              </div>

            </div>

            <svg
              viewBox="0 0 500 150"
              className="w-full mt-5"
              aria-hidden="true"
            >

              <defs>
                <linearGradient
                  id="authChartGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#35D6B1"
                    stopOpacity="0.25"
                  />

                  <stop
                    offset="100%"
                    stopColor="#35D6B1"
                    stopOpacity="0"
                  />
                </linearGradient>
              </defs>

              {[30, 65, 100, 135].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="500"
                  y1={y}
                  y2={y}
                  stroke="#233043"
                  strokeDasharray="4 5"
                />
              ))}

              <path
                d="M0 125 L25 115 L50 120 L75 95 L100 100
                L125 78 L150 86 L175 65 L200 75 L225 50
                L250 65 L275 45 L300 55 L325 38 L350 48
                L375 25 L400 36 L425 18 L450 27 L475 12
                L500 8 L500 150 L0 150 Z"
                fill="url(#authChartGradient)"
              />

              <path
                d="M0 125 L25 115 L50 120 L75 95 L100 100
                L125 78 L150 86 L175 65 L200 75 L225 50
                L250 65 L275 45 L300 55 L325 38 L350 48
                L375 25 L400 36 L425 18 L450 27 L475 12
                L500 8"
                stroke="#35D6B1"
                strokeWidth="3"
                fill="none"
                strokeLinejoin="round"
              />

            </svg>

            <p className="text-xs text-slate-500 mt-2">
              Illustrative portfolio data
            </p>

          </div>

          {/* Features */}

          <div className="flex flex-wrap gap-6 mt-8">

            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <ChartCandlestick size={18} />
              Market Analytics
            </div>

            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <BrainCircuit size={18} />
              AI Intelligence
            </div>

            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <ShieldCheck size={18} />
              Private Workspace
            </div>

          </div>

        </div>

        <p className="relative text-xs text-slate-500">
          © 2026 MarketPulse. For educational purposes only.
        </p>

      </div>

      {/* Right Section */}

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10">

        <div className="w-full max-w-md">

          <div className="flex lg:hidden items-center justify-center gap-2 mb-10">

            <Activity
              size={32}
              className="text-[#E9B65B]"
            />

            <h1 className="text-3xl font-bold">
              Market
              <span className="text-[#E9B65B]">
                Pulse
              </span>
            </h1>

          </div>

          {children}

        </div>

      </div>

    </div>
  );
}