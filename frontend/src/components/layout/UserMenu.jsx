import { useState, useRef, useEffect } from "react";

import {
  LogOut,
  ChevronDown,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";


export default function UserMenu() {
  const { user, logout } = useAuth();

  const [isOpen, setIsOpen] = useState(false);

  const menuRef = useRef(null);


  const initials = (user?.full_name || "User")
    .trim()
    .split(/\s+/)
    .map((name) => name[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();


  useEffect(() => {
    function handleClickOutside(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);


  function handleLogout() {
    setIsOpen(false);
    logout();
  }


  return (
    <div
      ref={menuRef}
      className="relative"
    >

      {/* Profile Button */}

      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="Open account menu"
        className="flex items-center gap-2 cursor-pointer"
      >

        <div className="w-10 h-10 rounded-full bg-[#E9B65B]/10 border border-[#E9B65B]/40 flex items-center justify-center text-[#E9B65B] font-semibold text-sm hover:bg-[#E9B65B]/20 transition">
          {initials}
        </div>

        <ChevronDown
          size={15}
          className={`hidden sm:block text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />

      </button>


      {/* Dropdown Menu */}

      {isOpen && (

        <div className="absolute right-0 top-full mt-3 w-72 max-w-[90vw] bg-[#111A27] border border-slate-700/70 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden z-50">

          {/* Account Information */}

          <div className="p-5 border-b border-slate-800">

            <div className="flex items-center gap-3">

              <div className="w-12 h-12 shrink-0 rounded-full bg-[#E9B65B]/10 border border-[#E9B65B]/30 flex items-center justify-center text-[#E9B65B] text-lg font-semibold">
                {initials}
              </div>

              <div className="min-w-0">

                <h3 className="text-white font-semibold truncate">
                  {user?.full_name}
                </h3>

                <p className="text-slate-400 text-xs mt-1 truncate">
                  {user?.email}
                </p>

              </div>

            </div>

            <div className="flex items-center gap-2 mt-4">

              <ShieldCheck
                size={15}
                className="text-[#35D6B1]"
              />

              <span className="text-[#35D6B1] text-xs">
                Account active
              </span>

            </div>

          </div>


          {/* Account Details */}

          <div className="p-4 border-b border-slate-800">

            <div className="flex items-center gap-3 text-slate-400">

              <UserRound size={18} />

              <div>

                <p className="text-sm text-slate-200">
                  Personal Workspace
                </p>

                <p className="text-xs text-slate-500 mt-1">
                  User ID: MP-{String(user?.id).padStart(5, "0")}
                </p>

              </div>

            </div>

          </div>


          {/* Logout */}

          <div className="p-2">

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[#F87171] hover:bg-red-500/10 transition text-sm font-medium cursor-pointer"
            >

              <LogOut size={18} />

              Sign out

            </button>

          </div>

        </div>

      )}

    </div>
  );
}