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

function ScheduleModal({ reservation, onClose, onSave }) {
  const [date, setDate] = useState(reservation.date || "");
  const [time, setTime] = useState("09:00");
  const [error, setError] = useState("");
  const save = () => {
    if (!date || !time) { setError("Choose the pick-up date and time."); return; }
    onSave(date, time);
  };
  return (
    <Modal onClose={onClose}>
      <h3>Schedule pick-up</h3>
      <p className="sub">{reservation.fac} for {reservation.who}</p>
      <div className="row2">
        <div><label htmlFor="sd">Pick-up date</label><input id="sd" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <div><label htmlFor="stm">Time</label><input id="stm" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
      </div>
      {error && <div className="err" role="alert">{error}</div>}
      <div className="acts" style={{ justifyContent: "flex-end", marginTop: 18 }}>
        <button className="bt ghost" onClick={onClose}>Cancel</button>
        <button className="bt" onClick={save}>Save schedule</button>
      </div>
    </Modal>
  );
}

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
    Approved: <Bt onClick={() => setModal({ type: "schedule", id: r.id })}>Schedule pick-up</Bt>,
    Scheduled: <Bt onClick={() => run(r.id, "Marked as picked up", () => pickupReservation(r.id))}>Mark picked up</Bt>,
    "Picked up": (<>
      <Bt kind="ghost" onClick={() => run(r.id, "Return reminder sent", () => notifyReturnReservation(r.id))}>Notify return</Bt>
      <Bt onClick={() => run(r.id, "Marked as returned", () => returnReservation(r.id))}>Mark returned</Bt>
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
      {modal?.type === "schedule" && current && (
        <ScheduleModal reservation={current} onClose={() => setModal(null)}
          onSave={async (date, time) => { try { await scheduleReservation(current.id, date, time); setModal(null); toast.success("Pick-up scheduled", `${current.ref} - ${date} ${time}`); } catch (e) { toast.error("Action failed", e.message); } }} />
      )}
    </section>
  );
}
