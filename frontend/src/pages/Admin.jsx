import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, CalendarCheck, Store, X, Save } from "lucide-react";
import api from "../api";
const blank = { name:"", category:"barber", description:"", price:"", location:"", image_url:"", rating:"4.5", is_available:true };
const formatError = (data, fallback) => {
  if (!data) return fallback;
  if (typeof data === "string") return data;
  if (data.detail) return data.detail;
  return Object.entries(data).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(" ") : v}`).join(" · ");
};
export default function Admin() {
  const [services,setServices] = useState([]); const [bookings,setBookings] = useState([]); const [form,setForm] = useState(blank);
  const [editId,setEditId] = useState(null); const [showForm,setShowForm] = useState(false); const [error,setError] = useState(""); const [success,setSuccess] = useState("");
  const load = async () => { try { const [s,b] = await Promise.all([api.get("services/"),api.get("bookings/")]); setServices(s.data); setBookings(b.data); } catch { setError("Could not load admin data. Ensure you are signed in as a staff user."); } };
  useEffect(() => { load(); }, []);
  const save = async e => { e.preventDefault(); setError(""); setSuccess(""); const payload = { name:form.name, category:form.category, description:form.description, price:form.price, location:form.location, image_url:form.image_url, rating:form.rating, is_available:form.is_available }; try { if(editId) await api.put(`services/${editId}/`,payload); else await api.post("services/",payload); setSuccess(editId ? "Service updated." : "Service added."); setForm(blank); setEditId(null); setShowForm(false); load(); } catch(err) { setError(formatError(err.response?.data, "Could not save service.")); } };
  const edit = s => { setForm({...s,price:String(s.price),rating:String(s.rating),image_url:s.image_url || ""}); setEditId(s.id); setShowForm(true); setError(""); window.scrollTo({top:0,behavior:"smooth"}); };
  const remove = async id => { if(!confirm("Delete this service? Existing bookings prevent deletion until they are handled.")) return; setError(""); setSuccess(""); try { await api.delete(`services/${id}/`); setSuccess("Service deleted."); load(); } catch(err) { setError(formatError(err.response?.data, "Could not delete. A service with existing bookings may be protected.")); } };
  const status = async (id,value) => { setError(""); setSuccess(""); try { await api.patch(`bookings/${id}/`,{status:value}); setSuccess("Booking status updated."); load(); } catch(err) { setError(formatError(err.response?.data, "Could not update booking status.")); } };
  return <main className="page-wrap inner-page admin-page"><div className="eyebrow dark"><span className="eyebrow-dot"/> CONTROL ROOM</div><div className="section-heading"><div><h2>Admin <em>studio.</em></h2><p>Manage your catalogue and keep every reservation on track.</p></div><span className="section-index">WANDERSTAY / ADMIN</span></div>
    <div className="admin-stats"><div><Store/><span>LISTED SERVICES</span><b>{services.length}</b></div><div><CalendarCheck/><span>TOTAL BOOKINGS</span><b>{bookings.length}</b></div><div><CalendarCheck/><span>AWAITING CONFIRMATION</span><b>{bookings.filter(b=>b.status==="pending").length}</b></div></div>
    {error && <div className="error-banner">{error}</div>}{success && <div className="notice">{success}<button onClick={()=>setSuccess("")}><X size={15}/></button></div>}
    <div className="admin-section-head"><div><h3>Service catalogue</h3><p>Add, update or remove experiences.</p></div><button className="primary-button compact" onClick={()=>{setForm(blank);setEditId(null);setShowForm(!showForm)}}><Plus size={16}/> Add service</button></div>
    {showForm && <form className="admin-editor" onSubmit={save}><div className="editor-title"><b>{editId ? "Edit service" : "New service"}</b><button type="button" onClick={()=>setShowForm(false)}><X/></button></div><div className="editor-grid">
      <label>Service name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option value="barber">Barber Shop</option><option value="hotel">Hotels</option><option value="hall">Function Halls</option></select></label>
      <label>Price (₹)<input type="number" min="0" step="0.01" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label>Location<input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label>
      <label>Image URL<input type="url" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})}/></label><label>Rating<input type="number" min="0" max="5" step=".1" value={form.rating} onChange={e=>setForm({...form,rating:e.target.value})}/></label>
      <label className="editor-wide">Description<textarea rows="3" required value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label>
      <label className="check-label"><input type="checkbox" checked={form.is_available} onChange={e=>setForm({...form,is_available:e.target.checked})}/> Available for booking</label>
    </div><button className="primary-button compact"><Save size={16}/> {editId ? "Save changes" : "Create service"}</button></form>}
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Service</th><th>Category</th><th>Location</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead><tbody>{services.map(s=><tr key={s.id}><td><b>{s.name}</b></td><td>{s.category_display}</td><td>{s.location}</td><td>₹{Number(s.price).toLocaleString("en-IN")}</td><td>{s.is_available ? "Available" : "Hidden"}</td><td><button className="icon-action" onClick={()=>edit(s)}><Pencil size={15}/></button><button className="icon-action danger" onClick={()=>remove(s.id)}><Trash2 size={15}/></button></td></tr>)}</tbody></table></div>
    <div className="admin-section-head bookings-head"><div><h3>Reservations</h3><p>Review incoming requests and update their status.</p></div></div>
    <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Service</th><th>Date / Time</th><th>Guests</th><th>Notes</th><th>Status</th></tr></thead><tbody>{bookings.length ? bookings.map(b=><tr key={b.id}><td>{b.user_name}</td><td>{b.service_name}</td><td>{b.booking_date}{b.booking_time ? ` · ${b.booking_time.slice(0, 5)}` : ""}</td><td>{b.guests}</td><td>{b.notes || "—"}</td><td><select className="status-select" value={b.status} onChange={e=>status(b.id,e.target.value)}><option value="pending">Pending</option><option value="confirmed">Confirmed</option><option value="cancelled">Cancelled</option></select></td></tr>) : <tr><td colSpan="6" style={{textAlign:"center",color:"#888"}}>No bookings yet.</td></tr>}</tbody></table></div>
  </main>;
}
