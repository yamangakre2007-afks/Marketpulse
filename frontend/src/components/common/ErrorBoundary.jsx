import { Component } from "react";

import {
  AlertTriangle,
  RefreshCw,
} from "lucide-react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error(
      "MarketPulse application error:",
      error,
      errorInfo
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#090E17] flex items-center justify-center p-5">

          <div className="bg-[#111A27] border border-[#233044] rounded-2xl p-10 max-w-lg w-full text-center">

            <div className="w-16 h-16 rounded-full bg-[#F87171]/10 flex items-center justify-center mx-auto">

              <AlertTriangle
                size={32}
                className="text-[#F87171]"
              />

            </div>

            <h1 className="text-2xl font-bold mt-6">

              Something went wrong

            </h1>

            <p className="text-slate-400 text-sm mt-4 leading-6">

              MarketPulse encountered an unexpected
              error while displaying this page.

            </p>

            <button
              onClick={() => window.location.reload()}
              className="flex items-center justify-center gap-2 mx-auto bg-[#E9B65B] text-[#090E17] font-semibold rounded-lg px-6 py-3 mt-7 cursor-pointer"
            >

              <RefreshCw size={18} />

              Reload Application

            </button>

          </div>

        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;