import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import { Compass, Menu, X, UserRound, CalendarDays, ShieldCheck } from "lucide-react";
import api from "./api";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Auth from "./pages/Auth";
import Bookings from "./pages/Bookings";
import Admin from "./pages/Admin";

function Shell() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    if (localStorage.getItem("ws_access")) {
      api.get("auth/me/")
        .then(r => setUser(r.data))
        .catch(() => {
          localStorage.removeItem("ws_access");
          localStorage.removeItem("ws_refresh");
        })
        .finally(() => setAuthReady(true));
    } else {
      setAuthReady(true);
    }
  }, []);
  const logout = () => {
    localStorage.removeItem("ws_access"); localStorage.removeItem("ws_refresh");
    setUser(null); navigate("/");
  };
  return <div className="app-shell">
    <header className="topbar">
      <Link to="/" className="brand"><span className="brand-mark"><Compass size={19}/></span> wander<span>stay.</span></Link>
      <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
      <nav className={menuOpen ? "nav-links open" : "nav-links"} onClick={() => setMenuOpen(false)}>
        <Link to="/">Explore</Link>
        {user && <Link to="/bookings"><CalendarDays size={16}/> My bookings</Link>}
        {user?.is_staff && <Link to="/admin"><ShieldCheck size={16}/> Admin</Link>}
        {user ? <><span className="nav-user"><UserRound size={15}/> {user.username}</span><button className="nav-cta" onClick={logout}>Sign out</button></> :
          <><Link to="/login">Log in</Link><Link className="nav-cta" to="/register">Get started <span>↗</span></Link></>}
      </nav>
    </header>
    <Routes>
      <Route path="/" element={<Home user={user}/>}/>
      <Route path="/login" element={<Login onAuth={setUser}/>}/>
      <Route path="/register" element={<Auth mode="register" onAuth={setUser}/>}/>
      <Route path="/bookings" element={<Bookings user={user} authReady={authReady}/>}/>
      <Route path="/admin" element={!authReady ? <div className="page-wrap inner-page"><p>Loading account...</p></div> : user?.is_staff ? <Admin/> : <div className="page-wrap"><div className="empty-state">Admin access is available to staff accounts only.</div></div>}/>
      <Route path="*" element={<div className="page-wrap"><div className="empty-state">Page not found. <Link to="/">Return home</Link></div></div>}/>
    </Routes>
    <footer className="footer"><div className="footer-brand">wander<span>stay.</span></div><p>Good plans. Great places. Better moments.</p><small>© {new Date().getFullYear()} WanderStay · Your world, well booked.</small></footer>
  </div>;
}
export default function App() { return <BrowserRouter><Shell/></BrowserRouter>; }
