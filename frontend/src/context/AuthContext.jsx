import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  loginUser,
  registerUser,
  getCurrentUser,
} from "../services/authService";


const AuthContext = createContext(null);


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(null);

  const [loading, setLoading] = useState(false);

  const [expiresAt, setExpiresAt] = useState(null);

  const [error, setError] = useState("");


  // Login

  async function login(email, password) {
    setLoading(true);
    setError("");

    try {
      const data = await loginUser(email, password);

      const expiry =
        Date.now() + data.expires_in * 1000;

      const profile = await getCurrentUser(
        data.access_token
      );

      setToken(data.access_token);
      setUser(profile);
      setExpiresAt(expiry);

      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }


  // Registration

  async function register(fullName, email, password) {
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
      setLoading(false);
    }
  }


  // Logout

  function logout() {
    setUser(null);
    setToken(null);
    setExpiresAt(null);
    setError("");
  }


  // Automatic session expiration

  useEffect(() => {
    if (!expiresAt) return;

    const remainingTime = expiresAt - Date.now();

    function expireSession() {
      setUser(null);
      setToken(null);
      setExpiresAt(null);

      setError(
        "Your session has expired. Please log in again."
      );
    }

    if (remainingTime <= 0) {
      expireSession();
      return;
    }

    const timer = setTimeout(
      expireSession,
      remainingTime
    );

    return () => clearTimeout(timer);
  }, [expiresAt]);


  function clearError() {
    setError("");
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        error,
        login,
        register,
        logout,
        clearError,
        isAuthenticated: Boolean(user && token),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}