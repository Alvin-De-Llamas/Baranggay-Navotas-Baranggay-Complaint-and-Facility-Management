import { useEffect, useRef, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import Tabs from "../../components/portal/Tabs";
import DataTable from "../../components/portal/DataTable";
import Pill from "../../components/portal/Pill";
import Bt from "../../components/portal/Bt";
import Modal from "../../components/portal/Modal";
import ReasonModal from "../../components/portal/ReasonModal";
import KeyValue from "../../components/portal/KeyValue";
import { useToast } from "../../hooks/useToast";
import { api } from "../../services/api";

const GROUPS = { Pending: ["Pending"], "In progress": ["Dispatched", "Report submitted"], Closed: ["Resolved", "Rejected"] };
const REASONS = ["Not a barangay concern", "Not enough details", "Duplicate complaint", "Other"];

function EvaluateModal({ complaint, tanods, onClose, onDispatch, onResolve, onReject }) {
  const [tanodId, setTanodId] = useState(tanods[0]?.id || "");
  const [photo, setPhoto] = useState(null);
  const url = useRef(null);
  useEffect(() => {
    let alive = true;
    if (!complaint.hasPhoto) return;
    api(`/complaints/${complaint.id}/photo`, { auth: true, raw: true }).then(({ blob, contentType }) => {
      if (!alive) return;
      if (url.current) URL.revokeObjectURL(url.current);
      url.current = URL.createObjectURL(blob);
      setPhoto({ url: url.current, type: contentType });
    }).catch(() => {});
    return () => { alive = false; if (url.current) URL.revokeObjectURL(url.current); };
  }, [complaint]);
  return (
    <Modal onClose={onClose}>
      <h3>Evaluate {complaint.ref}</h3>
      {photo?.type?.startsWith("image/") ? <img src={photo.url} alt="Complaint proof" style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 12 }} /> : <div className="idimg" style={{ height: 120 }}>{complaint.hasPhoto ? "Loading photo..." : "No photo attached"}</div>}
      <KeyValue rows={[["Resident", complaint.who], ["House", complaint.house], ["Category", complaint.cat], ["Concern", complaint.desc]]} />
      <label htmlFor="tn">Assign a tanod</label>
      <select id="tn" value={tanodId} onChange={(e) => setTanodId(e.target.value)} disabled={!tanods.length}>
        {tanods.length ? tanods.map((t) => <option key={t.id} value={t.id}>{t.name}{t.onDuty ? "" : " (off duty)"}</option>) : <option value="">No tanod available</option>}
      </select>
      <div className="acts" style={{ justifyContent: "flex-end", marginTop: 18 }}>
        <button className="bt no" onClick={onReject}>Reject</button>
        <button className="bt ghost" onClick={onResolve}>Resolve without tanod</button>
        <button className="bt okb" onClick={() => onDispatch(Number(tanodId))} disabled={!tanodId}>Dispatch tanod</button>
      </div>
    </Modal>
  );
}

export default function Complaints() {
  const { cmp, tanods, dispatchComplaint, resolveComplaint, rejectComplaint } = useOutletContext();
  const toast = useToast();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null);

  const list = cmp.filter((c) => filter === "all" || GROUPS[filter].includes(c.status));
  const current = modal && cmp.find((c) => c.id === modal.id);
  const run = async (fn, okMsg, errMsg = "Action failed") => { try { await fn(); toast.success(okMsg[0], okMsg[1]); setModal(null); } catch (e) { toast.error(errMsg, e.message); } };

  const action = (c) => {
    if (c.status === "Pending") return <Bt onClick={() => setModal({ type: "evaluate", id: c.id })}>Evaluate</Bt>;
    if (c.status === "Dispatched") return <span className="mini">Waiting for {c.tanod || "tanod"}</span>;
    if (c.status === "Report submitted") return <Bt onClick={() => navigate("/admin/reports")}>Review report</Bt>;
    return null;
  };

  return (
    <section className="view">
      <div className="box">
        <h2 style={{ fontSize: "1.4rem", marginBottom: 6 }}>Complaints</h2>
        <p className="sub" style={{ marginBottom: 14 }}>Evaluate each complaint. Dispatch a tanod if it needs a response.</p>
        <Tabs tabs={[["all", "All"], ["Pending", "Pending"], ["In progress", "In progress"], ["Closed", "Closed"]]} value={filter} onChange={setFilter} />
        {list.length ? (
          <DataTable heads={["Reference", "Resident", "House", "Category", "Concern", "Tanod", "Status", ""]}>
            {list.map((c) => (
              <tr key={c.id}>
                <td>{c.ref}</td><td>{c.who}</td><td>{c.house}</td><td>{c.cat}</td>
                <td style={{ whiteSpace: "normal", minWidth: 200 }}>{c.desc}</td>
                <td>{c.tanod || "-"}</td><td><Pill status={c.status} /></td><td>{action(c)}</td>
              </tr>
            ))}
          </DataTable>
        ) : <div className="tw"><div className="empty">Nothing here.</div></div>}
      </div>

      {modal?.type === "evaluate" && current && (
        <EvaluateModal complaint={current} tanods={tanods} onClose={() => setModal(null)}
          onDispatch={(tanodId) => run(() => dispatchComplaint(current.id, tanodId), ["Tanod dispatched", `${current.ref} dispatched`])}
          onResolve={() => run(() => resolveComplaint(current.id), ["Complaint resolved", "The resident was notified"])}
          onReject={() => setModal({ type: "reject", id: current.id })} />
      )}
      {modal?.type === "reject" && current && (
        <ReasonModal title="Reject complaint" options={REASONS} onClose={() => setModal(null)}
          onConfirm={(reason) => run(() => rejectComplaint(current.id, reason), ["Complaint rejected", "The resident was notified"])} />
      )}
    </section>
  );
}
