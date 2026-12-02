import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useToast } from "../../hooks/useToast";

const EMPTY = { audience: "All residents", type: "Announcement", title: "", message: "" };

export default function Notify() {
  const { notices, createNotice } = useOutletContext();
  const toast = useToast();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const send = async () => {
    if (!form.title.trim() || !form.message.trim()) { setError("Enter a title and a message."); return; }
    setError("");
    setLoading(true);
    try {
      const res = await createNotice({ audience: form.audience, type: form.type, title: form.title.trim(), message: form.message.trim() });
      toast.success("Notice sent", `Delivered to ${res.recipients ?? 0} recipient(s).`);
      setForm({ ...form, title: "", message: "" });
    } catch (e) {
      const vals = e.errors && typeof e.errors === "object" ? Object.values(e.errors).filter(Boolean) : [];
      setError(vals.length ? vals.join(" ") : e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="view">
      <div className="split">
        <div className="box fm">
          <h2>Notify Residents</h2>
          <p className="sub">Send an update or feedback to residents.</p>
          <label htmlFor="nA">Send to</label>
          <select id="nA" value={form.audience} onChange={set("audience")}>
            <option>All residents</option><option>Residents with reservations</option><option>Residents with complaints</option>
          </select>
          <label htmlFor="nT">Type</label>
          <select id="nT" value={form.type} onChange={set("type")}>
            <option>Announcement</option><option>Reservation update</option><option>Complaint update</option><option>Reminder</option>
          </select>
          <label htmlFor="nH">Title</label>
          <input id="nH" placeholder="Short title" value={form.title} onChange={set("title")} />
          <label htmlFor="nM">Message</label>
          <textarea id="nM" rows="4" placeholder="Write your message" value={form.message} onChange={set("message")} />
          {error && <div className="err" role="alert">{error}</div>}
          <button className="go" onClick={send} disabled={loading}>{loading ? "Sending..." : "Send notice"}</button>
        </div>
        <aside className="box side">
          <h3>Sent notices</h3>
          <div>
            {notices.length === 0 && <div className="empty">No notices sent yet.</div>}
            {notices.map((x) => (
              <div className="nt" key={x.id || x.t + x.d}>
                <i></i>
                <div><b>{x.t}</b><p>{x.type} - to {x.to}</p><small>{x.d}</small></div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}