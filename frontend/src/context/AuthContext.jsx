import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser,
} from "../services/authService";


const AuthContext = createContext(null);


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(false);

  const [restoring, setRestoring] = useState(true);

  const [error, setError] = useState("");

  const [logoutFailed, setLogoutFailed] =
    useState(false);

  const busy = useRef(false);


  // Restore session when website opens

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const profile = await getCurrentUser();

        if (active) {
          setUser(profile);
        }
      } catch (err) {
        if (active) {
          setUser(null);

          if (err.status !== 401) {
            setError(err.message);
          }
        }
      } finally {
        if (active) {
          setRestoring(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, []);


  // Login

  async function login(email, password) {
    if (busy.current) return false;

    busy.current = true;

    setLoading(true);
    setError("");

    try {
      await loginUser(email, password);

      const profile = await getCurrentUser();

      setUser(profile);

      return true;
    } catch (err) {
      setUser(null);
      setError(err.message);

      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }


  // Registration

  async function register(
    fullName,
    email,
    password
  ) {
    if (busy.current) return false;

    busy.current = true;

    setLoading(true);
    setError("");

    try {
      await registerUser(
        fullName,
        email,
        password
      );

      return true;
    } catch (err) {
      setError(err.message);

      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }


  // Logout

  async function logout() {
    if (busy.current) return false;

    busy.current = true;

    setLoading(true);
    setError("");
    setUser(null);

    try {
      await logoutUser();

      setLogoutFailed(false);

      return true;
    } catch (err) {
      setError(err.message);
      setLogoutFailed(true);

      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }


  // Automatic session expiration

  useEffect(() => {
    if (!user || !user.expires_at) return;

    const expiryTime = user.expires_at * 1000;

    function checkExpiry() {
      if (Date.now() >= expiryTime) {
        setUser(null);

        setError(
          "Your session has expired. Please log in again."
        );
      }
    }

    const remainingTime =
      expiryTime - Date.now();

    const timer = setTimeout(
      checkExpiry,
      Math.max(0, remainingTime) + 50
    );

    window.addEventListener(
      "focus",
      checkExpiry
    );

    return () => {
      clearTimeout(timer);

      window.removeEventListener(
        "focus",
        checkExpiry
      );
    };
  }, [user]);


  // Clear authentication errors

  function clearError() {
    setError("");
  }


  // Initial session loading screen

  if (restoring) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#090E17]">

        <div className="w-10 h-10 border-4 border-[#233044] border-t-[#E9B65B] rounded-full animate-spin" />

        <h2 className="text-xl font-bold text-white mt-5">

          Market
          <span className="text-[#E9B65B]">
            Pulse
          </span>

        </h2>

        <p className="text-sm text-slate-400 mt-2">

          Checking your session...

        </p>

      </div>
    );
  }


  // Handle unsuccessful logout

  if (logoutFailed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#090E17] text-white">

        <p className="text-red-400">

          Sign out failed. Your session may still be active.

        </p>

        <button
          onClick={logout}
          disabled={loading}
          className="mt-5 bg-[#E9B65B] text-black px-5 py-2 rounded-lg font-semibold cursor-pointer"
        >

          {loading ? "Signing out..." : "Retry sign out"}

        </button>

      </div>
    );
  }


  // Authentication provider

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        restoring,
        error,
        login,
        register,
        logout,
        clearError,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


// Authentication hook

// Provider and its public hook share one context instance.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}