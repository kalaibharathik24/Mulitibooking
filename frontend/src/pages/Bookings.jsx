import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, XCircle } from "lucide-react";
import api from "../api";
export default function Bookings({ user, authReady = true }) {
  const [items, setItems] = useState([]); const [error, setError] = useState(""); const [loading, setLoading] = useState(true);
  const load = () => {
    setError("");
    api.get("bookings/").then(r => setItems(r.data)).catch(() => setError("Could not load bookings. Please sign in again.")).finally(() => setLoading(false));
  };
  useEffect(() => { if (!authReady) return; if (user) load(); else setLoading(false); }, [user, authReady]);
  const cancel = async id => { try { await api.patch(`bookings/${id}/`, {status:"cancelled"}); load(); } catch (err) { setError(err.response?.data?.detail || "Could not cancel this booking."); } };
  if (!authReady) return <div className="page-wrap inner-page"><p>Loading account...</p></div>;
  if (!user) return <div className="page-wrap"><div className="empty-state">Please <Link to="/login">log in</Link> to view your bookings.</div></div>;
  return <main className="page-wrap inner-page"><div className="eyebrow dark"><span className="eyebrow-dot"/> YOUR PLANS</div><div className="section-heading"><div><h2>My <em>bookings.</em></h2><p>All your upcoming plans, in one place.</p></div><span className="section-index">ACCOUNT / RESERVATIONS</span></div>
    {error && <div className="error-banner">{error}</div>}{loading ? <p>Loading reservations...</p> : items.length ? <div className="booking-list">{items.map(b => <article className="booking-row" key={b.id}><div className="booking-icon"><CalendarDays/></div><div className="booking-main"><span className="service-type-inline">{b.service_category}</span><h3>{b.service_name}</h3><p><CalendarDays size={14}/>{b.booking_date} {b.booking_time ? b.booking_time.slice(0, 5) : ""} <MapPin size={14}/>{b.guests} guest(s)</p>{b.notes && <p style={{marginTop:4,fontStyle:"italic"}}>{b.notes}</p>}</div><span className={`status-pill ${b.status}`}>{b.status}</span>{b.status !== "cancelled" && <button className="text-action" onClick={() => cancel(b.id)}><XCircle size={16}/> Cancel</button>}</article>)}</div> : <div className="empty-state">No reservations yet. <Link to="/">Explore services</Link> to make your first plan.</div>}
  </main>;
}
