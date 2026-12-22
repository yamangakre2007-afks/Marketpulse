import { AuthProvider } from "./context/AuthContext";

import ProtectedRoute from "./components/auth/ProtectedRoute";

import {
  StrictMode,
  Suspense,
  lazy,
} from "react";

import { createRoot } from "react-dom/client";

import "./index.css";

import {
  SettingsProvider,
} from "./context/SettingsContext";

import {
  MarketProvider,
} from "./context/MarketContext";

import ErrorBoundary from "./components/common/ErrorBoundary";

import LoadingSkeleton from "./components/common/LoadingSkeleton";

// eslint-disable-next-line react-refresh/only-export-components
const App = lazy(() => import("./App.jsx"));

createRoot(document.getElementById("root")).render(
  <StrictMode>

    <ErrorBoundary>

      <AuthProvider>
        <ProtectedRoute>
          <SettingsProvider>
            <MarketProvider>
              <Suspense fallback={<LoadingSkeleton />}>
                <App />
              </Suspense>
            </MarketProvider>
          </SettingsProvider>
        </ProtectedRoute>
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>
);
