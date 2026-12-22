import { useAuth } from "./AuthContext";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
} from "react";

const SettingsContext = createContext(null);

const defaultSettings = {
  name: "",
  theme: "dark",
  currency: "INR",
  defaultMarket: "All",
  compactMode: false,
  collapsedSidebar: false,
  notifications: true,
  priceAlerts: true,
  newsAlerts: true,
};

export function SettingsProvider({ children }) {
  const { user } = useAuth();
  const storageKey = "marketpulse-settings:" + user.id;
  const [settings, setSettings] = useState(() => {
    try {
      const savedSettings = localStorage.getItem(
        storageKey
      );

      if (savedSettings) {
        return {
          ...defaultSettings,
          ...JSON.parse(savedSettings),
        };
      }

      return { ...defaultSettings, name: user.full_name };
    } catch {
      return { ...defaultSettings, name: user.full_name };
    }
  });

  const [saveError, setSaveError] = useState(false);

  useLayoutEffect(() => {
    const root = document.documentElement;

    root.dataset.theme = settings.theme;

    root.dataset.compact = String(
      settings.compactMode
    );

    root.style.colorScheme = settings.theme;

    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(settings)
      );

      queueMicrotask(() => setSaveError(false));
    } catch {
      queueMicrotask(() => setSaveError(true));
    }
  }, [settings, storageKey]);

  function updateSetting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function resetSettings() {
    setSettings({ ...defaultSettings, name: user.full_name });
  }

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSetting,
        resetSettings,
        saveError,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

// Provider and its public hook share one context instance.
// eslint-disable-next-line react-refresh/only-export-components
export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error(
      "useSettings must be inside SettingsProvider"
    );
  }

  return context;
}