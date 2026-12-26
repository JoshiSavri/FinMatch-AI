
import { useState } from "react";
import {
  Wallet,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { loginUser, signupUser } from "../services/api";
import "./Auth.css";

export default function Auth({
  onLogin,
  initialSignup = false,
  onBack,
}) {
  const [isSignup, setIsSignup] = useState(initialSignup);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      let result;

      if (isSignup) {
        result = await signupUser({
          name: name.trim(),
          email: email.trim(),
          password,
        });
      } else {
        result = await loginUser({
          email: email.trim(),
          password,
        });
      }

      onLogin(result.user);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to connect to FinMatch AI. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsSignup(!isSignup);
    setError("");
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
  };

  return (
    <div className="auth-page">
      {/* Branding Panel */}
      <section className="auth-brand-panel">
        <div className="auth-brand-content">
          <div className="auth-brand">
            <div className="auth-brand-icon">
              <Wallet size={27} />
            </div>
            <span>FinMatch <strong>AI</strong></span>
          </div>

          <div className="auth-brand-message">
            <div className="auth-tag">
              <Sparkles size={15} />
              Intelligent Financial Technology
            </div>

            <h1>
              Financial reconciliation,
              <span> made intelligent.</span>
            </h1>

            <p>
              Bring your bank statements, Razorpay transactions
              and ledger records together with AI-powered
              reconciliation.
            </p>

            <div className="auth-benefits">
              <div>
                <ShieldCheck size={19} />
                Secure account access
              </div>
              <div>
                <Sparkles size={19} />
                AI-powered financial insights
              </div>
            </div>
          </div>
        </div>

        <div className="auth-brand-footer">
          Smarter reconciliation. Better financial decisions.
        </div>

        <div className="auth-decoration auth-decoration-one" />
        <div className="auth-decoration auth-decoration-two" />
      </section>

      {/* Authentication Panel */}
      <section className="auth-form-panel">
        <div className="auth-form-wrapper">

          {onBack && (
            <button
              type="button"
              className="auth-back-button"
              onClick={onBack}
              disabled={loading}
            >
              <ArrowLeft size={17} />
              Back to homepage
            </button>
          )}

          <div className="auth-heading">
            <div className="auth-mobile-brand">
              <Wallet size={23} />
              FinMatch AI
            </div>

            <span className="auth-welcome-label">
              {isSignup ? "GET STARTED" : "WELCOME BACK"}
            </span>

            <h2>
              {isSignup ? "Create your account" : "Welcome back"}
            </h2>

            <p>
              {isSignup
                ? "Create your account and start managing reconciliation intelligently."
                : "Log in to access your financial reconciliation workspace."}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">

            {isSignup && (
              <div className="auth-field">
                <label htmlFor="auth-name">Full name</label>

                <div className="auth-input-wrapper">
                  <User size={18} />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    minLength={2}
                    maxLength={100}
                    required
                  />
                </div>
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="auth-email">Email address</label>

              <div className="auth-input-wrapper">
                <Mail size={18} />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="auth-password">Password</label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    isSignup ? "new-password" : "current-password"
                  }
                  placeholder="Minimum 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={8}
                  maxLength={128}
                  required
                />

                <button
                  type="button"
                  className="auth-eye-button"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </div>

            {isSignup && (
              <div className="auth-field">
                <label htmlFor="auth-confirm">
                  Confirm password
                </label>

                <div className="auth-input-wrapper">
                  <Lock size={18} />
                  <input
                    id="auth-confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : isSignup
                  ? "Create account"
                  : "Log in"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="auth-switch">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={switchMode}
              disabled={loading}
            >
              {isSignup ? "Log in" : "Sign up"}
            </button>
          </div>

          <div className="auth-security-note">
            <ShieldCheck size={15} />
            Your account access is protected.
          </div>
        </div>
      </section>
    </div>
  );
}
