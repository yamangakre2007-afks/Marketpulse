import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
} from "react";

const SettingsContext = createContext(null);

const defaultSettings = {
  name: "Yaman Gakre",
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
  const [settings, setSettings] = useState(() => {
    try {
      const savedSettings = localStorage.getItem(
        "marketpulse-settings"
      );

      if (savedSettings) {
        return {
          ...defaultSettings,
          ...JSON.parse(savedSettings),
        };
      }

      return defaultSettings;
    } catch {
      return defaultSettings;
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
        "marketpulse-settings",
        JSON.stringify(settings)
      );

      setSaveError(false);
    } catch {
      setSaveError(true);
    }
  }, [settings]);

  function updateSetting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function resetSettings() {
    setSettings({ ...defaultSettings });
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

export function useSettings() {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error(
      "useSettings must be inside SettingsProvider"
    );
  }

  return context;
}