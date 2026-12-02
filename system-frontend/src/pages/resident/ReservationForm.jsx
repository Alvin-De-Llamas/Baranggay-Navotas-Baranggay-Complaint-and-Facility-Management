import { useState } from "react";
import PageHead from "../../components/PageHead";
import { facilities } from "../../data/facilities";
import { createReservation } from "../../services/reservationService";

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
const PHONE_RE = /^(09\d{9}|\+639\d{9})$/;

function validate(f) {
  const e = {};
  if (!f.residentName.trim()) e.residentName = "Full name is required.";
  if (!PHONE_RE.test(f.contactNumber.replace(/[\s-]/g, "")))
    e.contactNumber = "Enter a valid mobile number (e.g. 09171234567).";
  if (!f.facilityId) e.facilityId = "Please choose a facility.";
  if (!f.date) e.date = "Date is required.";
  else if (f.date < today()) e.date = "Date cannot be in the past.";
  if (!f.startTime) e.startTime = "Start time is required.";
  if (!f.endTime) e.endTime = "End time is required.";
  else if (f.startTime && f.endTime <= f.startTime) e.endTime = "End time must be later than start time.";
  if (f.purpose.trim().length < 10) e.purpose = "Please describe the purpose (at least 10 characters).";
  return e;
}

function Field({ label, id, error, children }) {
  return (
    <div className="res-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <div className="field-err" role="alert">{error}</div>}
    </div>
  );
}

export default function ReservationForm({ initialFacility = "", onBack }) {
  const empty = {
    residentName: "", contactNumber: "", facilityId: initialFacility,
    date: "", startTime: "", endTime: "", purpose: "",
  };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k) => (e) => {
    setForm({ ...form, [k]: e.target.value });
    if (errors[k]) setErrors({ ...errors, [k]: undefined });
  };
  const cls = (k) => (errors[k] ? "invalid" : "");

  const submit = async () => {
    setFormError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      setFormError("Please fix the highlighted fields.");
      return;
    }
    setLoading(true);
    try {
      setResult(await createReservation(form));
    } catch (err) {
      setErrors(err.errors || {});
      setFormError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const again = () => {
    setForm(empty);
    setErrors({});
    setFormError("");
    setResult(null);
  };

  return (
    <div className="page" id="reserve">
      <PageHead title="Reserve a Facility" subtitle="Fill out the form. The barangay will review your request." />
      <section className="section">
        <div className="wrap">
          <div className="res-wrap">

            {result ? (
              <div className="c-card res-success">
                <h3>Request submitted ✔</h3>
                <p className="res-ref">Reference no. <b>{result.reference}</b></p>
                <div className="c-line"><span>Facility</span><b>{result.facilityName}</b></div>
                <div className="c-line"><span>Date</span><b>{result.date}</b></div>
                <div className="c-line"><span>Time</span><b>{result.startTime} – {result.endTime}</b></div>
                <div className="c-line"><span>Purpose</span><b>{result.purpose}</b></div>
                <div className="c-line"><span>Status</span><span className="pill pending">{result.status}</span></div>
                <p className="res-note">Requests are reviewed within 1–3 days. You will be notified of every status update.</p>
                <div className="res-actions">
                  <button className="btn" onClick={again}>Make another request</button>
                  {onBack && <button className="btn ghost" onClick={onBack}>Back to services</button>}
                </div>
              </div>
            ) : (
              <div className="c-card">
                {formError && <div className="res-alert" role="alert">{formError}</div>}

                <div className="res-grid">
                  <Field label="Full name" id="rn" error={errors.residentName}>
                    <input id="rn" className={cls("residentName")} value={form.residentName} onChange={set("residentName")} />
                  </Field>
                  <Field label="Mobile number" id="rc" error={errors.contactNumber}>
                    <input id="rc" className={cls("contactNumber")} placeholder="09171234567" value={form.contactNumber} onChange={set("contactNumber")} />
                  </Field>
                </div>

                <Field label="Facility" id="rf" error={errors.facilityId}>
                  <select id="rf" className={cls("facilityId")} value={form.facilityId} onChange={set("facilityId")}>
                    <option value="">Select a facility</option>
                    {facilities.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                  </select>
                </Field>

                <div className="res-grid res-grid3">
                  <Field label="Date" id="rd" error={errors.date}>
                    <input id="rd" type="date" min={today()} className={cls("date")} value={form.date} onChange={set("date")} />
                  </Field>
                  <Field label="Start time" id="rs" error={errors.startTime}>
                    <input id="rs" type="time" className={cls("startTime")} value={form.startTime} onChange={set("startTime")} />
                  </Field>
                  <Field label="End time" id="re" error={errors.endTime}>
                    <input id="re" type="time" className={cls("endTime")} value={form.endTime} onChange={set("endTime")} />
                  </Field>
                </div>

                <Field label="Purpose" id="rp" error={errors.purpose}>
                  <textarea id="rp" rows="4" className={cls("purpose")} placeholder="e.g. Birthday party for 50 guests" value={form.purpose} onChange={set("purpose")} />
                </Field>

                <div className="res-actions">
                  <button className="btn" onClick={submit} disabled={loading}>
                    {loading ? "Submitting…" : "Submit request"}
                  </button>
                  {onBack && <button className="btn ghost" onClick={onBack}>Cancel</button>}
                </div>
              </div>
            )}

          </div>
        </div>
      </section>
    </div>
  );
}
