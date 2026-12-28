import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Compass,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import api from "../api";

const SAVED_USER_KEY = "ws_saved_username";

function formatAuthError(err) {
  const status = err.response?.status;
  const payload = err.response?.data;
  if (status === 401) {
    return "Invalid username or password. Please try again.";
  }
  if (!payload) {
    return "Unable to connect to the server. Please check that the backend is running.";
  }
  if (typeof payload === "string") return payload;
  if (payload.detail) return payload.detail;
  return Object.values(payload).flat().join(" ");
}

export default function Login({ onAuth }) {
  const savedUsername = localStorage.getItem(SAVED_USER_KEY) || "";
  const [username, setUsername] = useState(savedUsername);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(Boolean(savedUsername));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setError("Please enter both your username and password.");
      return;
    }

    setBusy(true);
    try {
      const { data } = await api.post("auth/login/", {
        username: cleanUser,
        password,
      });
      localStorage.setItem("ws_access", data.access);
      localStorage.setItem("ws_refresh", data.refresh);
      if (remember) {
        localStorage.setItem(SAVED_USER_KEY, cleanUser);
      } else {
        localStorage.removeItem(SAVED_USER_KEY);
      }
      const me = await api.get("auth/me/");
      onAuth(me.data);

      const fallback = me.data.is_staff ? "/admin" : "/";
      const target = location.state?.from || fallback;
      navigate(target, { replace: true });
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-visual">
        <div className="auth-visual-content">
          <Link to="/" className="brand brand-light">
            <span className="brand-mark">
              <Compass size={19} />
            </span>
            wander<span>stay.</span>
          </Link>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> GOOD PLANS START HERE
          </div>
          <h1>
            Welcome
            <br />
            <em>back.</em>
          </h1>
          <p>
            Sign in to reserve barber shops, boutique hotels, and function halls
            — all managed from one simple place.
          </p>
          <ul className="auth-highlights">
            <li>
              <ShieldCheck size={15} /> Secure JWT session authentication
            </li>
            <li>
              <Compass size={15} /> Track and cancel your reservations anytime
            </li>
          </ul>
          <div className="auth-art-line" />
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-tabs" role="tablist" aria-label="Account mode">
            <span className="auth-tab active" role="tab" aria-selected="true">
              Sign in
            </span>
            <Link to="/register" className="auth-tab" role="tab" aria-selected="false">
              Create account
            </Link>
          </div>

          <div className="eyebrow dark">
            <span className="eyebrow-dot" /> YOUR WANDERSTAY ACCOUNT
          </div>
          <h2>
            Sign in<em>.</em>
          </h2>
          <p>Pick up where your next great plan begins.</p>

          {error && (
            <div className="error-banner" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="auth-form">
            <label>
              Username
              <div className="input-with-icon">
                <UserRound size={16} className="field-icon" aria-hidden="true" />
                <input
                  name="username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  placeholder="Enter your username"
                />
              </div>
            </label>

            <label>
              Password
              <div className="input-with-icon">
                <Lock size={16} className="field-icon" aria-hidden="true" />
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <div className="auth-row">
              <label className="remember-check">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember username
              </label>
              <Link to="/" className="auth-back-link">
                Browse services
              </Link>
            </div>

            <button className="primary-button" type="submit" disabled={busy}>
              {busy ? "Signing in..." : "Sign in"} <ArrowUpRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            New to WanderStay? <Link to="/register">Create an account</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
