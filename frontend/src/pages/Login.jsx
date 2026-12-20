import { useState } from "react";

import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout";
import { useAuth } from "../context/AuthContext";


export default function Login({
  onSwitch,
  successMessage,
}) {
  const { login, loading, error, clearError } = useAuth();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);


  async function handleSubmit(e) {
    e.preventDefault();

    clearError();

    await login(email, password);
  }


  return (
    <AuthLayout>

      <div className="mb-8">

        <p className="text-[#E9B65B] text-xs tracking-[0.2em] font-medium mb-3">
          MARKET TERMINAL
        </p>

        <h1 className="text-4xl font-bold mb-3">
          Welcome back
        </h1>

        <p className="text-slate-400">
          Sign in to access your MarketPulse workspace.
        </p>

      </div>

      {successMessage && !error && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-[#35D6B1] rounded-xl p-4 mb-5 text-sm">
          {successMessage}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex gap-3 items-center bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 mb-5 text-sm"
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >

        {/* Email */}

        <div>

          <label
            htmlFor="login-email"
            className="text-sm text-slate-300 block mb-2"
          >
            Email address
          </label>

          <div className="relative">

            <Mail
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="w-full bg-[#111A27] border border-slate-700 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-slate-500 outline-none focus:border-[#E9B65B] transition"
            />

          </div>

        </div>

        {/* Password */}

        <div>

          <label
            htmlFor="login-password"
            className="text-sm text-slate-300 block mb-2"
          >
            Password
          </label>

          <div className="relative">

            <Lock
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              maxLength={128}
              className="w-full bg-[#111A27] border border-slate-700 rounded-xl py-4 pl-12 pr-12 text-white placeholder:text-slate-500 outline-none focus:border-[#E9B65B] transition"
            />

            <button
              type="button"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>

          </div>

        </div>

        {/* Login Button */}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#E9B65B] hover:bg-[#F2C675] text-[#090E17] py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition disabled:opacity-60 cursor-pointer"
        >

          {loading ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin"
              />
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight size={20} />
            </>
          )}

        </button>

      </form>

      <p className="text-center text-slate-400 mt-8 text-sm">

        Don't have an account?{" "}

        <button
          type="button"
          disabled={loading}
          onClick={onSwitch}
          className="text-[#E9B65B] hover:underline font-medium"
        >
          Create account
        </button>

      </p>

      <div className="flex justify-center items-center gap-2 mt-10 text-xs text-slate-500">

        <ShieldCheck size={15} />

        Passwords protected with Argon2

      </div>

    </AuthLayout>
  );
}