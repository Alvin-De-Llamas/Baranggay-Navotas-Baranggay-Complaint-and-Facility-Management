import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import Tabs from "../../components/portal/Tabs";
import DataTable from "../../components/portal/DataTable";
import Pill from "../../components/portal/Pill";
import Bt from "../../components/portal/Bt";
import Modal from "../../components/portal/Modal";
import ReasonModal from "../../components/portal/ReasonModal";
import { useToast } from "../../hooks/useToast";

const GROUPS = { Pending: ["Pending"], Active: ["Approved", "Scheduled", "Picked up"], Done: ["Returned", "Rejected"] };
const REASONS = ["The facility is already booked", "The date is not available", "Incomplete details", "Other"];

export default function Reservations() {
  const { rsv, approveReservation, rejectReservation, scheduleReservation, pickupReservation, notifyReturnReservation, returnReservation } = useOutletContext();
  const toast = useToast();
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(null);

  const list = rsv.filter((r) => filter === "all" || GROUPS[filter].includes(r.status));
  const current = modal && rsv.find((r) => r.id === modal.id);
  const run = async (id, label, fn) => {
    setBusy(id);
    try { await fn(); toast.success(label, "Updated successfully."); }
    catch (e) { toast.error("Action failed", e.message); }
    finally { setBusy(null); }
  };

  const actions = (r) => ({
    Pending: (<>
      <Bt kind="okb" onClick={() => run(r.id, "Reservation approved", () => approveReservation(r.id))}>Approve</Bt>
      <Bt kind="no" onClick={() => setModal({ type: "reject", id: r.id })}>Reject</Bt>
    </>),
  })[r.status];

  return (
    <section className="view">
      <div className="box">
        <h2 style={{ fontSize: "1.4rem", marginBottom: 6 }}>Facility Reservations</h2>
        <p className="sub" style={{ marginBottom: 14 }}>Approve or reject, then schedule the pick-up and track the return.</p>
        <Tabs tabs={[["all", "All"], ["Pending", "Pending"], ["Active", "Active"], ["Done", "Done"]]} value={filter} onChange={setFilter} />
        {list.length ? (
          <DataTable heads={["Reference", "Resident", "Facility", "When", "Purpose", "Pick-up", "Status", ""]}>
            {list.map((r) => (
              <tr key={r.id}>
                <td>{r.ref}</td><td>{r.who}</td><td>{r.fac}</td><td>{r.when}</td><td>{r.purpose}</td>
                <td>{r.sched || "-"}</td><td><Pill status={r.status} /></td>
                <td><div className="acts">{busy === r.id ? <span className="mini">Updating...</span> : actions(r)}</div></td>
              </tr>
            ))}
          </DataTable>
        ) : <div className="tw"><div className="empty">Nothing here.</div></div>}
      </div>

      {modal?.type === "reject" && current && (
        <ReasonModal title="Reject reservation" options={REASONS} onClose={() => setModal(null)}
          onConfirm={async (reason) => { try { await rejectReservation(current.id, reason); setModal(null); toast.error("Reservation rejected", "The resident was notified"); } catch (e) { toast.error("Action failed", e.message); } }} />
      )}
    </section>
  );
}
