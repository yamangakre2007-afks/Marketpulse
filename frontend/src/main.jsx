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

const App = lazy(() => import("./App.jsx"));

createRoot(document.getElementById("root")).render(
  <StrictMode>

    <ErrorBoundary>

      <SettingsProvider>

        <MarketProvider>

          <Suspense fallback={<LoadingSkeleton />}>

            <AuthProvider>
  <ProtectedRoute>
    <App />
  </ProtectedRoute>
</AuthProvider>

          </Suspense>

        </MarketProvider>

      </SettingsProvider>

    </ErrorBoundary>

  </StrictMode>
);