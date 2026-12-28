import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Compass } from "lucide-react";
import api from "../api";

export default function Auth({ mode, onAuth }) {
  const isLogin = mode === "login";
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const submit = async e => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      if (!isLogin) await api.post("auth/register/", form);
      const { data } = await api.post("auth/login/", { username: form.username, password: form.password });
      localStorage.setItem("ws_access", data.access); localStorage.setItem("ws_refresh", data.refresh);
      const me = await api.get("auth/me/"); onAuth(me.data); navigate("/");
    } catch (err) {
      const payload = err.response?.data;
      setError(payload ? Object.values(payload).flat().join(" ") : "Unable to connect. Check that the backend is running.");
    } finally { setBusy(false); }
  };
  return <main className="auth-layout"><div className="auth-visual"><div className="auth-visual-content"><div className="brand brand-light"><span className="brand-mark"><Compass size={19}/></span> wander<span>stay.</span></div><div className="eyebrow"><span className="eyebrow-dot"/> GOOD PLANS START HERE</div><h1>{isLogin ? <>Welcome<br/><em>back.</em></> : <>Your next<br/><em>chapter.</em></>}</h1><p>Discover the places and people that make ordinary days feel a little more special.</p><div className="auth-art-line"/></div></div>
    <div className="auth-form-side"><div className="auth-form-wrap"><div className="eyebrow dark"><span className="eyebrow-dot"/> {isLogin ? "YOUR WANDERSTAY ACCOUNT" : "JOIN THE JOURNEY"}</div><h2>{isLogin ? "Sign in" : "Create account"}<em>.</em></h2><p>{isLogin ? "Pick up where your next great plan begins." : "A few details and you're ready to explore."}</p>
      {error && <div className="error-banner">{error}</div>}
      <form onSubmit={submit} className="auth-form"><label>Username<input autoComplete="username" value={form.username} onChange={e => setForm({...form,username:e.target.value})} required placeholder="Your username"/></label>
        {!isLogin && <label>Email address<input type="email" autoComplete="email" value={form.email} onChange={e => setForm({...form,email:e.target.value})} required placeholder="you@example.com"/></label>}
        <label>Password<input type="password" autoComplete={isLogin ? "current-password" : "new-password"} minLength="8" value={form.password} onChange={e => setForm({...form,password:e.target.value})} required placeholder="At least 8 characters"/></label>
        <button className="primary-button" disabled={busy}>{busy ? "Please wait..." : isLogin ? "Sign in" : "Create account"} <ArrowUpRight size={17}/></button>
      </form><div className="auth-switch">{isLogin ? "New to WanderStay?" : "Already have an account?"} <Link to={isLogin ? "/register" : "/login"}>{isLogin ? "Create an account" : "Sign in"}</Link></div>
    </div></div></main>;
}
