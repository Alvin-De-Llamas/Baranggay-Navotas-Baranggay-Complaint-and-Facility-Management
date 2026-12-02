import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import FormErrors from "../../components/portal/FormErrors";
import { useToast } from "../../hooks/useToast";
import { nowT } from "../../utils/format";

const TYPES = ["Disturbance or fight", "Theft", "Accident", "Fire", "Flooding", "Other"];
const blank = () => ({ type: TYPES[0], house: "", time: nowT(), description: "", action: "" });

export default function NotifyIncident() {
  const { submitIncident } = useOutletContext();
  const toast = useToast();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    const list = [];
    if (!form.house.trim()) list.push("Enter the house number or place.");
    if (!form.description.trim()) list.push("Describe what happened.");
    if (!form.action.trim()) list.push("Enter the action you took.");
    setErrors(list);
    if (list.length) return;
    setLoading(true);
    try {
      const res = await submitIncident({ type: form.type, house: form.house.trim(), time: form.time, description: form.description.trim(), action: form.action.trim() });
      toast.success("Incident reported", `${res.reference || "Report"} - sent to the admin`);
      setForm({ ...blank(), type: form.type });
    } catch (e) {
      const vals = e.errors && typeof e.errors === "object" ? Object.values(e.errors).filter(Boolean) : [];
      setErrors(vals.length ? vals : [e.message]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="view">
      <div className="split">
        <div className="box fm">
          <h2>Notify an Incident</h2>
          <p className="sub">Use this when you witness or respond to an incident that was not dispatched.</p>
          <label htmlFor="iT">Type of incident</label>
          <select id="iT" value={form.type} onChange={set("type")}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
          <div className="row2">
            <div><label htmlFor="iH">House number or place</label><input id="iH" placeholder="e.g. House no. 12" value={form.house} onChange={set("house")} /></div>
            <div><label htmlFor="iW">Time</label><input id="iW" type="time" value={form.time} onChange={set("time")} /></div>
          </div>
          <label htmlFor="iD">What happened?</label><textarea id="iD" rows="3" placeholder="Describe the incident" value={form.description} onChange={set("description")} />
          <label htmlFor="iA">Action taken</label><textarea id="iA" rows="3" placeholder="What did you do?" value={form.action} onChange={set("action")} />
          <FormErrors list={errors} />
          <button className="go" onClick={submit} disabled={loading}>{loading ? "Submitting..." : "Submit report"}</button>
        </div>
        <aside className="box side">
          <h3>Good to know</h3>
          <ol className="stp"><li>Your report is sent to the barangay admin</li><li>The admin reviews it and closes the case</li><li>It is saved in your history</li></ol>
          <div className="tip">For emergencies, call the hotline first, then file your report.</div>
        </aside>
      </div>
    </section>
  );
}
