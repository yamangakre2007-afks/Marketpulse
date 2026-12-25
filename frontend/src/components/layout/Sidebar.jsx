import { useAuth } from "../../context/AuthContext";
import { useEffect, useRef } from "react";

import {
  Activity,
  ShieldCheck,
  LayoutDashboard,
  ChartCandlestick,
  Search,
  Star,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  GitCompare,
  BrainCircuit,
  Wallet,
  Bell,
  FileText,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Newspaper,
  X,
} from "lucide-react";

import {
  useSettings,
} from "../../context/SettingsContext";

const menuSections = [
  {
    title: "WORKSPACE",
    items: [
      {
        name: "Overview",
        icon: LayoutDashboard,
      },
      {
        name: "Markets",
        icon: ChartCandlestick,
      },
      {
        name: "Stock Explorer",
        icon: Search,
      },
      {
        name: "Watchlist",
        icon: Star,
      },
      {
        name: "Portfolio",
        icon: BriefcaseBusiness,
      },
      {
        name: "News",
        icon: Newspaper,
      },
    ],
  },

  {
    title: "ANALYTICS",
    items: [
      {
        name: "Technical Analysis",
        icon: ChartNoAxesCombined,
      },
      {
        name: "Stock Comparison",
        icon: GitCompare,
      },
      {
        name: "AI Intelligence",
        icon: BrainCircuit,
      },
    ],
  },

  {
    title: "TOOLS",
    items: [
      {
        name: "Paper Trading",
        icon: Wallet,
      },
      {
        name: "Price Alerts",
        icon: Bell,
      },
      {
        name: "Reports",
        icon: FileText,
      },
    ],
  },

  {
    title: "SYSTEM",
    items: [
      {
        name: "Admin", icon: ShieldCheck,
      },
      {
        name: "Settings",
        icon: Settings,
      },
    ],
  },
];

function Sidebar({
  activePage,
  setActivePage,
  mobileOpen,
  setMobileOpen,
}) {
  const { settings, updateSetting } = useSettings();

  const { user } = useAuth();

const userInitials = (settings.name.trim() || user?.full_name || "User")
  .trim()
  .split(/\s+/)
  .map((name) => name[0])
  .slice(0, 2)
  .join("")
  .toUpperCase();

  const collapsed = settings.collapsedSidebar;

  const dialogRef = useRef(null);

  // Mobile Drawer

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    }

    if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  // Close drawer when returning to desktop

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");

    function handleResize() {
      if (media.matches) {
        setMobileOpen(false);
      }
    }

    media.addEventListener("change", handleResize);

    return () => {
      media.removeEventListener("change", handleResize);
    };
  }, [setMobileOpen]);

  // Prevent background scrolling

  useEffect(() => {
    if (!mobileOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  function handleNavigation(page) {
    setActivePage(page);
    setMobileOpen(false);
  }

  function renderSidebar(isMobile = false) {
    const compact = !isMobile && collapsed;

    return (
      <div className="flex flex-col h-full bg-[#0C1320]">

        {/* Logo */}

        <div
          className={`
            flex items-center
            h-20 shrink-0
            border-b border-[#233044]

            ${
              compact
                ? "justify-center px-2"
                : "justify-between px-5"
            }
          `}
        >

          {!compact && (
            <div className="flex items-center gap-2">

              <Activity
                size={28}
                strokeWidth={2.5}
                className="text-[#E9B65B]"
              />

              <h1 className="text-xl font-bold tracking-tight">

                Market
                <span className="text-[#E9B65B]">
                  Pulse
                </span>

              </h1>

            </div>
          )}

          {isMobile ? (
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="p-2 text-slate-400 hover:text-white cursor-pointer"
            >

              <X size={22} />

            </button>
          ) : (
            <button
              onClick={() =>
                updateSetting(
                  "collapsedSidebar",
                  !collapsed
                )
              }
              aria-label={
                collapsed
                  ? "Expand sidebar"
                  : "Collapse sidebar"
              }
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >

              {collapsed ? (
                <PanelLeftOpen size={20} />
              ) : (
                <PanelLeftClose size={20} />
              )}

            </button>
          )}

        </div>

        {/* Navigation */}

        <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-4">

          {menuSections.map((section) => (
            <div key={section.title} className="mb-5">

              {!compact && (
                <h3 className="text-[10px] font-semibold tracking-[2px] text-slate-500 px-3 mb-2">

                  {section.title}

                </h3>
              )}

              <div className="space-y-1">

                {section.items.map((item) => {
                  if (item.name === "Admin" && !user?.is_admin) return null;
                  const Icon = item.icon;

                  const active =
                    activePage === item.name;

                  return (
                    <button
                      key={item.name}
                      title={item.name}
                      aria-label={item.name}
                      aria-current={
                        active ? "page" : undefined
                      }
                      onClick={() =>
                        handleNavigation(item.name)
                      }
                      className={`
                        w-full flex items-center
                        gap-3 px-3 py-2.5
                        rounded-lg text-sm
                        font-medium cursor-pointer
                        transition-colors duration-200

                        ${
                          compact
                            ? "justify-center"
                            : ""
                        }

                        ${
                          active
                            ? "bg-[#E9B65B]/10 text-[#E9B65B]"
                            : "text-slate-400 hover:bg-[#162131] hover:text-white"
                        }
                      `}
                    >

                      <Icon
                        size={19}
                        strokeWidth={1.8}
                        className="shrink-0"
                      />

                      {!compact && (
                        <span>{item.name}</span>
                      )}

                    </button>
                  );
                })}

              </div>

            </div>
          ))}

        </nav>

        {/* User Profile */}

        <div className="border-t border-[#233044] p-4 shrink-0">

          <button
            onClick={() => handleNavigation("Settings")}
            className={`flex items-center gap-3 w-full cursor-pointer ${
              compact ? "justify-center" : ""
            }`}
            aria-label="Open profile settings"
          >

            <div className="w-10 h-10 shrink-0 rounded-full bg-[#E9B65B]/15 flex items-center justify-center text-[#E9B65B] font-bold">
{userInitials}

            </div>

            {!compact && (
              <div className="text-left min-w-0">

                <h4 className="text-sm font-semibold text-white truncate">

                  {settings.name.trim() || user?.full_name || "User"}

                </h4>

                <p className="text-xs text-slate-500">
                  Personal Workspace
                </p>

              </div>
            )}

          </button>

        </div>

      </div>
    );
  }

  return (
    <>

      {/* Desktop Sidebar */}

      <aside
        className={`
          hidden lg:block
          sticky top-0
          h-screen shrink-0
          border-r border-[#233044]
          transition-all duration-300

          ${collapsed ? "w-20" : "w-60"}
        `}
      >

        {renderSidebar(false)}

      </aside>

      {/* Mobile Sidebar */}

      <dialog
        ref={dialogRef}
        aria-label="Navigation menu"
        onClose={() => setMobileOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setMobileOpen(false);
          }
        }}
        className="mobile-drawer m-0 p-0 w-72 max-w-[85vw] h-dvh max-h-dvh bg-[#0C1320] text-white border-r border-[#233044] backdrop:bg-black/60"
      >

        {renderSidebar(true)}

      </dialog>

    </>
  );
}

export default Sidebar;