import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import Pill from "../../components/portal/Pill";
import Bt from "../../components/portal/Bt";
import Modal from "../../components/portal/Modal";
import KeyValue from "../../components/portal/KeyValue";
import { useToast } from "../../hooks/useToast";
import { nowT } from "../../utils/format";
import { api } from "../../services/api";

function ReportModal({ dispatch, onClose, onSend }) {
  const [form, setForm] = useState({ arrivalTime: nowT(), outcome: "Resolved on site", findings: "", action: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const send = async () => {
    if (!form.findings.trim() || !form.action.trim()) { setError("Describe what you found and the action you took."); return; }
    setLoading(true);
    try { await onSend(form); } finally { setLoading(false); }
  };
  return (
    <Modal onClose={onClose}>
      <h3>Incident report - {dispatch.ref}</h3>
      <p className="sub">{dispatch.cat} - {dispatch.house}</p>
      <div className="row2">
        <div><label htmlFor="rT">Arrival time</label><input id="rT" type="time" value={form.arrivalTime} onChange={set("arrivalTime")} /></div>
        <div><label htmlFor="rO">Outcome</label><select id="rO" value={form.outcome} onChange={set("outcome")}><option>Resolved on site</option><option>Needs follow-up</option><option>Referred to authorities</option></select></div>
      </div>
      <label htmlFor="rF">What did you find?</label><textarea id="rF" rows="3" value={form.findings} onChange={set("findings")} />
      <label htmlFor="rA">Action taken</label><textarea id="rA" rows="3" value={form.action} onChange={set("action")} />
      {error && <div className="err" role="alert">{error}</div>}
      <div className="acts" style={{ justifyContent: "flex-end", marginTop: 18 }}>
        <button className="bt ghost" onClick={onClose}>Cancel</button>
        <button className="bt okb" onClick={send} disabled={loading}>{loading ? "Sending..." : "Send to admin"}</button>
      </div>
    </Modal>
  );
}

function PhotoLink({ dispatch }) {
  const [url, setUrl] = useState(null);
  const obj = useRef(null);
  useEffect(() => () => { if (obj.current) URL.revokeObjectURL(obj.current); }, []);
  if (!dispatch.hasPhoto) return <span className="mini">No photo</span>;
  const open = async () => {
    if (url) { window.open(url, "_blank", "noopener"); return; }
    const { blob } = await api(`/complaints/${dispatch.id}/photo`, { auth: true, raw: true });
    obj.current = URL.createObjectURL(blob);
    setUrl(obj.current);
    window.open(obj.current, "_blank", "noopener");
  };
  return <button className="lnk" onClick={open}>View photo</button>;
}

export default function Dispatches() {
  const { dis, accept, submitReport } = useOutletContext();
  const toast = useToast();
  const [reporting, setReporting] = useState(null);
  const [busy, setBusy] = useState(null);
  const current = reporting && dis.find((d) => d.id === reporting);

  const doAccept = async (d) => {
    setBusy(d.id);
    try { await accept(d.id); toast.success("Dispatch accepted", `${d.ref} - the admin was notified`); }
    catch (e) { toast.error("Action failed", e.message); }
    finally { setBusy(null); }
  };

  return (
    <section className="view">
      <div className="box" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: "1.4rem", marginBottom: 4 }}>Dispatches</h2>
        <p className="sub">Accept a dispatch, respond to the incident, then submit your report to the admin.</p>
      </div>
      <div className="cards2">
        {dis.length === 0 && <div className="box"><div className="empty">Nothing here.</div></div>}
        {dis.map((d) => (
          <div className="box" key={d.id}>
            <div className="rh"><div><b>{d.ref}</b> - {d.cat}</div><Pill status={d.status} /></div>
            <KeyValue rows={[["House", d.house], ["Concern", d.desc], ["Dispatched", d.from], ["Photo", <PhotoLink key="p" dispatch={d} />]]} />
            <div className="acts">
              {d.status === "New" && <Bt kind="okb" onClick={() => doAccept(d)}>{busy === d.id ? "Accepting..." : "Accept dispatch"}</Bt>}
              {d.status === "Accepted" && <Bt onClick={() => setReporting(d.id)}>Submit incident report</Bt>}
              {d.status === "Reported" && <span className="mini">Report sent to admin</span>}
            </div>
          </div>
        ))}
      </div>
      {current && (
        <ReportModal dispatch={current} onClose={() => setReporting(null)} onSend={async (form) => {
          try { const res = await submitReport(current.id, form); setReporting(null); toast.success("Report sent", `${res.reference || current.ref} - sent to the admin`); }
          catch (e) { toast.error("Action failed", e.message); }
        }} />
      )}
    </section>
  );
}
