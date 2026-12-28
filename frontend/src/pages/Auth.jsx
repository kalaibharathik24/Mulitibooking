import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Compass, Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import api from "../api";

export default function Auth({ mode = "register", onAuth }) {
  const isLogin = mode === "login";
  const [form, setForm] = useState({ username: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setError("");
    setShowPassword(false);
    setForm({ username: "", email: "", password: "", confirmPassword: "" });
  }, [mode]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isLogin && form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const cleanUsername = form.username.trim();
      if (!isLogin) {
        await api.post("auth/register/", {
          username: cleanUsername,
          email: form.email.trim(),
          password: form.password,
        });
      }
      const { data } = await api.post("auth/login/", {
        username: cleanUsername,
        password: form.password,
      });
      localStorage.setItem("ws_access", data.access);
      localStorage.setItem("ws_refresh", data.refresh);
      const me = await api.get("auth/me/");
      onAuth(me.data);
      navigate(me.data.is_staff ? "/admin" : "/");
    } catch (err) {
      const payload = err.response?.data;
      if (!payload) {
        setError("Unable to connect. Check that the backend is running.");
      } else if (typeof payload === "string") {
        setError(payload);
      } else if (payload.detail) {
        setError(payload.detail);
      } else {
        setError(Object.values(payload).flat().join(" "));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-layout">
      <div className="auth-visual">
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
            {isLogin ? (
              <>
                Welcome
                <br />
                <em>back.</em>
              </>
            ) : (
              <>
                Your next
                <br />
                <em>chapter.</em>
              </>
            )}
          </h1>
          <p>
            Discover the places and people that make ordinary days feel a little
            more special.
          </p>
          <div className="auth-art-line" />
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-tabs" role="tablist" aria-label="Account mode">
            <Link to="/login" className={isLogin ? "auth-tab active" : "auth-tab"} role="tab">
              Sign in
            </Link>
            <Link to="/register" className={!isLogin ? "auth-tab active" : "auth-tab"} role="tab">
              Create account
            </Link>
          </div>

          <div className="eyebrow dark">
            <span className="eyebrow-dot" /> {isLogin ? "YOUR WANDERSTAY ACCOUNT" : "JOIN THE JOURNEY"}
          </div>
          <h2>
            {isLogin ? "Sign in" : "Create account"}
            <em>.</em>
          </h2>
          <p>{isLogin ? "Pick up where your next great plan begins." : "A few details and you're ready to explore."}</p>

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
                  autoComplete="username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                  placeholder="Your username"
                />
              </div>
            </label>

            {!isLogin && (
              <label>
                Email address
                <div className="input-with-icon">
                  <Mail size={16} className="field-icon" aria-hidden="true" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    placeholder="you@example.com"
                  />
                </div>
              </label>
            )}

            <label>
              Password
              <div className="input-with-icon">
                <Lock size={16} className="field-icon" aria-hidden="true" />
                <input
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  minLength={isLogin ? undefined : 8}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                  placeholder={isLogin ? "Your password" : "At least 8 characters"}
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

            {!isLogin && (
              <label>
                Confirm password
                <div className="input-with-icon">
                  <Lock size={16} className="field-icon" aria-hidden="true" />
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    minLength={8}
                    value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    required
                    placeholder="Re-enter your password"
                  />
                </div>
              </label>
            )}

            <button className="primary-button" disabled={busy}>
              {busy ? "Please wait..." : isLogin ? "Sign in" : "Create account"} <ArrowUpRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            {isLogin ? "New to WanderStay?" : "Already have an account?"}{" "}
            <Link to={isLogin ? "/register" : "/login"}>{isLogin ? "Create an account" : "Sign in"}</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
