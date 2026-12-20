import { useState } from "react";

import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import AuthLayout from "../components/auth/AuthLayout";
import { useAuth } from "../context/AuthContext";


export default function Register({
  onSwitch,
  onRegistered,
}) {
  const { register, loading, error, clearError } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");


  async function handleSubmit(e) {
    e.preventDefault();

    clearError();
    setValidationError("");

    if (fullName.trim().length < 2) {
      setValidationError("Please enter your full name.");
      return;
    }

    if (password.length < 15) {
      setValidationError(
        "Password must contain at least 15 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    const success = await register(
      fullName,
      email,
      password
    );

    if (success) {
      onRegistered();
    }
  }


  const inputClass =
    "w-full bg-[#111A27] border border-slate-700 rounded-xl py-3.5 pl-12 pr-12 text-white placeholder:text-slate-500 outline-none focus:border-[#E9B65B] transition";


  return (
    <AuthLayout>

      <div className="mb-8">

        <p className="text-[#E9B65B] text-xs tracking-[0.2em] mb-3">
          GET STARTED
        </p>

        <h1 className="text-4xl font-bold mb-3">
          Create account
        </h1>

        <p className="text-slate-400">
          Set up your personal MarketPulse workspace.
        </p>

      </div>

      {(validationError || error) && (
        <div
          role="alert"
          className="flex gap-3 items-center bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 mb-5 text-sm"
        >
          <AlertCircle size={18} />
          {validationError || error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* Full Name */}

        <div>

          <label
            htmlFor="register-name"
            className="text-sm text-slate-300 block mb-2"
          >
            Full name
          </label>

          <div className="relative">

            <User
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              id="register-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your full name"
              autoComplete="name"
              required
              maxLength={100}
              className={inputClass}
            />

          </div>

        </div>

        {/* Email */}

        <div>

          <label
            htmlFor="register-email"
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
              id="register-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              maxLength={255}
              className={inputClass}
            />

          </div>

        </div>

        {/* Password */}

        <div>

          <label
            htmlFor="register-password"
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
              id="register-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              autoComplete="new-password"
              required
              maxLength={128}
              className={inputClass}
            />

            <button
              type="button"
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>

          </div>

          <p
            className={`text-xs mt-2 ${
              password.length >= 15
                ? "text-[#35D6B1]"
                : "text-slate-500"
            }`}
          >
            Minimum 15 characters
          </p>

        </div>

        {/* Confirm Password */}

        <div>

          <label
            htmlFor="confirm-password"
            className="text-sm text-slate-300 block mb-2"
          >
            Confirm password
          </label>

          <div className="relative">

            <Lock
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              required
              maxLength={128}
              className={inputClass}
            />

          </div>

        </div>

        {/* Submit */}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-[#E9B65B] hover:bg-[#F2C675] text-[#090E17] rounded-xl py-4 font-semibold flex justify-center items-center gap-2 transition disabled:opacity-60"
        >

          {loading ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin"
              />
              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight size={20} />
            </>
          )}

        </button>

      </form>

      <p className="text-center text-slate-400 mt-7 text-sm">

        Already have an account?{" "}

        <button
          type="button"
          disabled={loading}
          onClick={onSwitch}
          className="text-[#E9B65B] hover:underline"
        >
          Sign in
        </button>

      </p>

    </AuthLayout>
  );
}