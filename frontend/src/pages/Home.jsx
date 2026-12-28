import { useEffect, useMemo, useState } from "react";
import { Search, MapPin, ArrowUpRight, Star, CalendarDays, Sparkles, Scissors, Hotel, PartyPopper, X } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";

const categories = [
  { id: "", label: "All experiences", icon: Sparkles },
  { id: "barber", label: "Barber shops", icon: Scissors },
  { id: "hotel", label: "Hotels", icon: Hotel },
  { id: "hall", label: "Function halls", icon: PartyPopper },
];
const fallbackImages = {
  barber: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1000&q=85",
  hotel: "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=85",
  hall: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1000&q=85",
};
const todayLocal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export default function Home({ user }) {
  const [services, setServices] = useState([]);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [booking, setBooking] = useState({ booking_date: "", booking_time: "", guests: 1, notes: "" });
  const [bookingError, setBookingError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = async (cat = category, q = search) => {
    setLoading(true); setError("");
    try {
      const { data } = await api.get("services/", { params: { ...(cat ? { category: cat } : {}), ...(q.trim() ? { search: q.trim() } : {}) } });
      setServices(data);
    } catch { setError("Could not reach the catalogue. Check that Django is running on port 8000."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(category, search); }, [category]);
  const submitSearch = (e) => { e.preventDefault(); load(category, search); };
  const openModal = (s) => { setSelected(s); setBookingError(""); };
  const closeModal = () => { setSelected(null); setBookingError(""); };
  const book = async (e) => {
    e.preventDefault();
    setBookingError("");
    if (!user) { setBookingError("Please log in or create an account before booking."); return; }
    setSubmitting(true);
    try {
      await api.post("bookings/", {
        ...booking,
        booking_time: booking.booking_time || null,
        guests: Number(booking.guests),
        service: selected.id,
      });
      setNotice(`Your request for ${selected.name} has been received.`);
      closeModal(); setBooking({ booking_date: "", booking_time: "", guests: 1, notes: "" });
    } catch (err) {
      const data = err.response?.data;
      const msg = data?.booking_date?.[0] || data?.booking_time?.[0] || data?.service?.[0] || data?.guests?.[0] || data?.detail || "Booking could not be completed. Please check your details.";
      setBookingError(msg);
    } finally { setSubmitting(false); }
  };
  return <>
    <section className="hero">
      <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
      <div className="hero-inner">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot"/> THE ART OF MAKING PLANS</div>
          <h1>Make room for<br/><em>good moments.</em></h1>
          <p>From a fresh fade to a weekend escape or a celebration worth remembering — find your place, and book it beautifully.</p>
          <a className="hero-link" href="#discover">Explore experiences <ArrowUpRight size={17}/></a>
          <div className="hero-proof"><div className="avatar-stack"><i>W</i><i>S</i><i>+</i></div><span><b>One simple place</b><br/>for all your plans</span></div>
        </div>
        <div className="hero-art">
          <div className="art-card art-back"><div className="art-label">STAY A LITTLE LONGER</div><div className="art-sun"/></div>
          <div className="art-card art-front"><img src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1000&q=85" alt="Warm modern hotel interior"/><div className="art-caption"><span>01 / FIND YOUR PLACE</span><b>Little escapes.<br/>Big memories.</b></div></div>
          <div className="floating-note"><Star size={14} fill="currentColor"/> Curated for you</div>
          <div className="paint-stroke"/>
        </div>
      </div>
      <div className="hero-bottom"><span>01 — 03</span><span className="hero-bottom-line"/><span>DISCOVER • RESERVE • ENJOY</span></div>
    </section>
    <section className="search-band" id="discover">
      <form className="search-box" onSubmit={submitSearch}>
        <div className="search-icon"><Search size={20}/></div>
        <div className="search-field"><label>WHAT ARE YOU LOOKING FOR?</label><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search a place, service or city..."/></div>
        <button className="search-submit" type="submit">Find a service <ArrowUpRight size={17}/></button>
      </form>
    </section>
    <main className="page-wrap discover-section">
      <div className="section-heading"><div><div className="eyebrow dark"><span className="eyebrow-dot"/> THE WANDERSTAY EDIT</div><h2>Find what feels <em>right.</em></h2><p>Thoughtful places and services for every kind of occasion.</p></div><span className="section-index">02 / DISCOVER</span></div>
      <div className="category-tabs">{categories.map(c => { const Icon = c.icon; return <button key={c.id} className={category === c.id ? "category-tab active" : "category-tab"} onClick={() => setCategory(c.id)}><Icon size={17}/>{c.label}</button>; })}</div>
      {notice && <div className="notice"><span>{notice}</span><button onClick={() => setNotice("")}><X size={16}/></button></div>}
      {error && <div className="error-banner">{error}</div>}
      {loading ? <div className="loading-grid">{[1,2,3].map(n => <div className="skeleton" key={n}/>)}</div> :
        services.length ? <div className="service-grid">{services.map((s, i) => <article className="service-card" key={s.id}>
          <div className="service-image"><img src={s.image_url || fallbackImages[s.category]} alt={s.name} onError={e => { e.currentTarget.src = fallbackImages[s.category]; }}/><span className="service-type">{s.category_display}</span><span className="service-number">{String(i + 1).padStart(2, "0")}</span></div>
          <div className="service-info"><div className="service-meta"><span><MapPin size={13}/>{s.location}</span><span><Star size={13} fill="currentColor"/>{s.rating || "4.8"}</span></div><h3>{s.name}</h3><p>{s.description}</p><div className="service-bottom"><div><small>STARTING FROM</small><strong>₹{Number(s.price).toLocaleString("en-IN")}</strong></div><button className="round-arrow" onClick={() => openModal(s)} aria-label={`Book ${s.name}`}><ArrowUpRight size={20}/></button></div></div>
        </article>)}</div> : <div className="empty-state">No services found. Try another category or search term.</div>}
      <div className="promise-strip"><div><span>01</span><b>One easy destination</b><small>Everything you need, together.</small></div><div><span>02</span><b>Handpicked experiences</b><small>Discover something worth booking.</small></div><div><span>03</span><b>Simple reservations</b><small>Book in a few thoughtful steps.</small></div></div>
    </main>
    {selected && <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && closeModal()}><div className="booking-modal">
      <button className="modal-close" onClick={closeModal}><X/></button><div className="eyebrow dark"><span className="eyebrow-dot"/> MAKE IT YOURS</div><h2>Reserve <em>{selected.name}</em></h2><p className="modal-intro">{selected.location} · From ₹{Number(selected.price).toLocaleString("en-IN")}</p>
      {bookingError && <div className="error-banner">{bookingError}</div>}
      <form onSubmit={book} className="booking-form"><label>Preferred date<input type="date" min={todayLocal()} required value={booking.booking_date} onChange={e => setBooking({...booking, booking_date:e.target.value})}/></label><label>Preferred time<input type="time" value={booking.booking_time} onChange={e => setBooking({...booking, booking_time:e.target.value})}/></label><label>People / guests<input type="number" min="1" max="500" required value={booking.guests} onChange={e => setBooking({...booking, guests:e.target.value})}/></label><label className="full-field">Anything we should know?<textarea rows="3" value={booking.notes} onChange={e => setBooking({...booking, notes:e.target.value})} placeholder="Share any special requests..."/></label><button className="primary-button full-field" type="submit" disabled={submitting}>{submitting ? "Sending request..." : "Request reservation"} <ArrowUpRight size={17}/></button></form>
      {!user && <p className="login-hint">You'll need an account to complete your reservation. <Link to="/login">Log in</Link></p>}
    </div></div>}
  </>;
}
