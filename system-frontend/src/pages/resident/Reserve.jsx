import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import FormErrors from "../../components/portal/FormErrors";
import { useToast } from "../../hooks/useToast";
import { api, session } from "../../services/api";
import { minDate, shortDate, t12 } from "../../utils/format";

const FALLBACK = [
  { id: "court", name: "Covered Court" },
  { id: "hall", name: "Barangay Hall" },
  { id: "tables", name: "Tables & Chairs" },
  { id: "sound", name: "Sound System" },
];

export default function Reserve() {
  const { refresh } = useOutletContext();
  const toast = useToast();
  const [facilities, setFacilities] = useState(FALLBACK);
  const [form, setForm] = useState({ facilityId: FALLBACK[0].id, date: "", startTime: "", endTime: "", purpose: "" });
  const [errors, setErrors] = useState([]);
  const [fieldErrors, setFieldErrors] = useState({});
  const [done, setDone] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    api("/facilities").then((rows) => {
      if (!alive || !Array.isArray(rows) || !rows.length) return;
      setFacilities(rows);
      setForm((f) => ({ ...f, facilityId: rows.some((r) => r.id === f.facilityId) ? f.facilityId : rows[0].id }));
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    const list = [];
    const fe = {};
    if (!form.facilityId) { list.push("Choose a facility."); fe.facilityId = true; }
    if (!form.date) { list.push("Choose a date."); fe.date = true; }
    else if (form.date < minDate()) { list.push("The date cannot be in the past."); fe.date = true; }
    if (!form.startTime || !form.endTime) { list.push("Set the start and end time."); fe.startTime = !form.startTime; fe.endTime = !form.endTime; }
    else if (form.endTime <= form.startTime) { list.push("End time must be after the start time."); fe.endTime = true; }
    if (form.purpose.trim().length < 10) { list.push("Enter the purpose (at least 10 characters)."); fe.purpose = true; }
    setErrors(list);
    setFieldErrors(fe);
    setDone("");
    if (list.length) return;

    setLoading(true);
    try {
      const data = await api("/reservations", {
        method: "POST",
        auth: true,
        body: {
          facilityId: form.facilityId,
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
          purpose: form.purpose.trim(),
          residentName: session.user?.name || "",
          contactNumber: session.user?.mobile || "",
        },
      });
      setForm((f) => ({ ...f, purpose: "" }));
      setDone(`Request submitted. Your reference number is ${data.reference}. Status: ${data.status}.`);
      toast.success("Request submitted", `${data.reference} - Pending approval`);
      await refresh?.({ silent: true });
    } catch (err) {
      const apiErrors = err.errors && typeof err.errors === "object" ? err.errors : {};
      const vals = Object.values(apiErrors).filter(Boolean);
      setErrors(vals.length ? vals : [err.message]);
      setFieldErrors(Object.fromEntries(Object.keys(apiErrors).map((k) => [k, true])));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="view">
      <div className="split">
        <div className="box fm">
          <h2>Reserve a Facility</h2>
          <p className="sub">The barangay reviews requests within 1-3 days. You will be notified of every update.</p>
          <label htmlFor="rf">Facility</label>
          <select id="rf" value={form.facilityId} onChange={set("facilityId")} className={fieldErrors.facilityId ? "invalid" : ""}>
            {facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <label htmlFor="rd">Date</label>
          <input id="rd" type="date" min={minDate()} value={form.date} onChange={set("date")} className={fieldErrors.date ? "invalid" : ""} />
          <div className="row2">
            <div><label htmlFor="rs">Start time</label><input id="rs" type="time" value={form.startTime} onChange={set("startTime")} className={fieldErrors.startTime ? "invalid" : ""} /></div>
            <div><label htmlFor="re">End time</label><input id="re" type="time" value={form.endTime} onChange={set("endTime")} className={fieldErrors.endTime ? "invalid" : ""} /></div>
          </div>
          <label htmlFor="rp">Purpose</label>
          <textarea id="rp" rows="3" placeholder="What will the facility be used for?" value={form.purpose} onChange={set("purpose")} className={fieldErrors.purpose ? "invalid" : ""} />
          <FormErrors list={errors} />
          <button className="go" onClick={submit} disabled={loading}>{loading ? "Submitting..." : "Submit request"}</button>
          {done && <div className="ok" role="status">{done}</div>}
        </div>
        <aside className="box side">
          <h3>How it works</h3>
          <ol className="stp">
            <li>Submit your request</li>
            <li>The barangay approves or rejects it</li>
            <li>Pick up on the scheduled date</li>
            <li>Return it and get a confirmation</li>
          </ol>
          <div className="tip">Bring a valid ID when you pick up the facility.</div>
        </aside>
      </div>
    </section>
  );
}