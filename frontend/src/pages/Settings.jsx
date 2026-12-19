import {
  UserRound,
  Palette,
  Moon,
  Sun,
  Globe,
  Bell,
  Monitor,
  RotateCcw,
  CheckCircle2,
  Settings2,
  AlertTriangle,
} from "lucide-react";

import { useSettings } from "../context/SettingsContext";

function Toggle({ enabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={enabled}
      onClick={() => onChange(!enabled)}
      className={`
        relative w-12 h-6
        shrink-0 rounded-full
        transition-colors duration-300
        cursor-pointer

        ${
          enabled
            ? "bg-[#E9B65B]"
            : "bg-[#334155]"
        }
      `}
    >

      <span
        className={`
          absolute top-1
          w-4 h-4 bg-white
          rounded-full
          transition-all duration-300

          ${enabled ? "left-7" : "left-1"}
        `}
      />

    </button>
  );
}

function Settings() {
  const {
    settings,
    updateSetting,
    resetSettings,
    saveError,
  } = useSettings();

  function handleReset() {
    const confirmReset = window.confirm(
      "Reset all MarketPulse preferences to default?"
    );

    if (confirmReset) {
      resetSettings();
    }
  }

  const notificationOptions = [
    {
      key: "notifications",
      title: "Notifications",
      description: "Display the notification panel in the navbar.",
    },
    {
      key: "priceAlerts",
      title: "Price Alerts",
      description: "Preference for future stock price alerts.",
    },
    {
      key: "newsAlerts",
      title: "Market News",
      description: "Preference for future financial news alerts.",
    },
  ];

  const displayOptions = [
    {
      key: "compactMode",
      title: "Compact Mode",
      description: "Reduce dashboard spacing and padding.",
    },
    {
      key: "collapsedSidebar",
      title: "Collapse Sidebar",
      description: "Show navigation icons only.",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Page Header */}

      <div className="flex flex-wrap justify-between items-center gap-4">

        <div>

          <h1 className="text-2xl font-semibold">
            Workspace Preferences
          </h1>

          <p className="text-sm text-slate-400 mt-2">
            Customize your MarketPulse experience.
          </p>

        </div>

        <div
          className={`flex items-center gap-2 text-xs px-3 py-2 rounded-lg ${
            saveError
              ? "text-[#F87171] bg-[#F87171]/10"
              : "text-[#35D6B1] bg-[#35D6B1]/10"
          }`}
        >

          {saveError ? (
            <AlertTriangle size={16} />
          ) : (
            <CheckCircle2 size={16} />
          )}

          {saveError
            ? "Unable to save preferences"
            : "Preferences saved locally"}

        </div>

      </div>

      {/* Profile Settings */}

      <section className="bg-[#111A27] border border-[#233044] rounded-xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <UserRound
            size={21}
            className="text-[#E9B65B]"
          />

          <h2 className="text-lg font-semibold">
            Personal Profile
          </h2>

        </div>

        <div className="flex flex-wrap items-center gap-6">

          <div className="w-20 h-20 bg-[#E9B65B]/15 border border-[#E9B65B]/30 rounded-full flex items-center justify-center text-3xl font-bold text-[#E9B65B]">

            {settings.name.trim().charAt(0).toUpperCase() || "U"}

          </div>

          <div className="flex-1 min-w-0">

            <label
              htmlFor="profile-name"
              className="text-sm text-slate-400"
            >
              Display Name
            </label>

            <input
              id="profile-name"
              type="text"
              value={settings.name}
              maxLength={40}
              onChange={(event) =>
                updateSetting("name", event.target.value)
              }
              placeholder="Enter your name"
              className="block w-full mt-2 bg-[#090E17] border border-[#233044] rounded-lg px-4 py-3 outline-none focus:border-[#E9B65B] text-sm"
            />

            <p className="text-xs text-slate-500 mt-2">
              This name appears in your personal workspace.
            </p>

          </div>

        </div>

      </section>

      {/* Appearance */}

      <section className="bg-[#111A27] border border-[#233044] rounded-xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <Palette
            size={21}
            className="text-[#E9B65B]"
          />

          <h2 className="text-lg font-semibold">
            Appearance
          </h2>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

          {/* Dark Mode */}

          <button
            onClick={() =>
              updateSetting("theme", "dark")
            }
            aria-pressed={settings.theme === "dark"}
            className={`
              p-4 rounded-xl border-2
              cursor-pointer transition-all

              ${
                settings.theme === "dark"
                  ? "border-[#E9B65B]"
                  : "border-[#233044]"
              }
            `}
          >

            <div className="theme-preview bg-[#090E17] p-4 rounded-lg h-32 flex gap-3">

              <div className="w-12 bg-[#162131] rounded-md" />

              <div className="flex-1 space-y-3">

                <div className="h-4 bg-[#233044] rounded" />

                <div className="grid grid-cols-2 gap-2">

                  <div className="h-12 bg-[#111A27] rounded" />

                  <div className="h-12 bg-[#111A27] rounded" />

                </div>

              </div>

            </div>

            <div className="flex items-center justify-center gap-2 mt-4">

              <Moon size={18} />

              <span className="font-medium">
                Dark Mode
              </span>

            </div>

          </button>

          {/* Light Mode */}

          <button
            onClick={() =>
              updateSetting("theme", "light")
            }
            aria-pressed={settings.theme === "light"}
            className={`
              p-4 rounded-xl border-2
              cursor-pointer transition-all

              ${
                settings.theme === "light"
                  ? "border-[#E9B65B]"
                  : "border-[#233044]"
              }
            `}
          >

            <div className="theme-preview bg-slate-100 p-4 rounded-lg h-32 flex gap-3">

              <div className="w-12 bg-slate-300 rounded-md" />

              <div className="flex-1 space-y-3">

                <div className="h-4 bg-slate-300 rounded" />

                <div className="grid grid-cols-2 gap-2">

                  <div className="h-12 bg-white rounded" />

                  <div className="h-12 bg-white rounded" />

                </div>

              </div>

            </div>

            <div className="flex items-center justify-center gap-2 mt-4">

              <Sun size={18} />

              <span className="font-medium">
                Light Mode
              </span>

            </div>

          </button>

        </div>

      </section>

      {/* Market Preferences */}

      <section className="bg-[#111A27] border border-[#233044] rounded-xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <Globe
            size={21}
            className="text-[#E9B65B]"
          />

          <h2 className="text-lg font-semibold">
            Market Preferences
          </h2>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          <div>

            <label
              htmlFor="default-market"
              className="text-sm text-slate-400"
            >
              Default Market
            </label>

            <select
              id="default-market"
              value={settings.defaultMarket}
              onChange={(event) =>
                updateSetting(
                  "defaultMarket",
                  event.target.value
                )
              }
              className="w-full mt-2 bg-[#090E17] border border-[#233044] rounded-lg p-3 outline-none cursor-pointer"
            >

              <option value="All">All Markets</option>

              <option value="India">Indian Market</option>

              <option value="US">US Market</option>

            </select>

          </div>

          <div>

            <label
              htmlFor="currency"
              className="text-sm text-slate-400"
            >
              Portfolio Currency
            </label>

            <select
              id="currency"
              value={settings.currency}
              onChange={(event) =>
                updateSetting(
                  "currency",
                  event.target.value
                )
              }
              className="w-full mt-2 bg-[#090E17] border border-[#233044] rounded-lg p-3 outline-none cursor-pointer"
            >

              <option value="INR">
                INR — Indian Rupee
              </option>

              <option value="USD">
                USD — US Dollar
              </option>

            </select>

          </div>

        </div>

      </section>

      {/* Display Settings */}

      <section className="bg-[#111A27] border border-[#233044] rounded-xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <Monitor
            size={21}
            className="text-[#E9B65B]"
          />

          <h2 className="text-lg font-semibold">
            Display Settings
          </h2>

        </div>

        <div className="space-y-6">

          {displayOptions.map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4"
            >

              <div>

                <h3 className="text-sm font-medium">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  {item.description}
                </p>

              </div>

              <Toggle
                label={item.title}
                enabled={settings[item.key]}
                onChange={(value) =>
                  updateSetting(item.key, value)
                }
              />

            </div>
          ))}

        </div>

      </section>

      {/* Notifications */}

      <section className="bg-[#111A27] border border-[#233044] rounded-xl p-6">

        <div className="flex items-center gap-3 mb-6">

          <Bell
            size={21}
            className="text-[#E9B65B]"
          />

          <h2 className="text-lg font-semibold">
            Notifications
          </h2>

        </div>

        <div className="space-y-6">

          {notificationOptions.map((item) => (
            <div
              key={item.key}
              className="flex justify-between items-center gap-4"
            >

              <div>

                <h3 className="text-sm font-medium">
                  {item.title}
                </h3>

                <p className="text-xs text-slate-500 mt-1">
                  {item.description}
                </p>

              </div>

              <Toggle
                label={item.title}
                enabled={settings[item.key]}
                onChange={(value) =>
                  updateSetting(item.key, value)
                }
              />

            </div>
          ))}

        </div>

      </section>

      {/* Reset Settings */}

      <section className="bg-[#111A27] border border-[#233044] rounded-xl p-6">

        <div className="flex flex-wrap justify-between items-center gap-4">

          <div>

            <div className="flex items-center gap-2">

              <Settings2
                size={20}
                className="text-[#E9B65B]"
              />

              <h2 className="font-semibold">
                Reset Preferences
              </h2>

            </div>

            <p className="text-xs text-slate-500 mt-2">
              Restore default settings without deleting
              your watchlist.
            </p>

          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-2 bg-[#F87171]/10 border border-[#F87171]/25 text-[#F87171] px-4 py-3 rounded-lg text-sm hover:bg-[#F87171]/20 cursor-pointer"
          >

            <RotateCcw size={17} />

            Reset Settings

          </button>

        </div>

      </section>

    </div>
  );
}

export default Settings;