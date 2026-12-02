import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import Tabs from "../../components/portal/Tabs";
import DataTable from "../../components/portal/DataTable";
import Pill from "../../components/portal/Pill";
import Bt from "../../components/portal/Bt";
import Modal from "../../components/portal/Modal";
import ReasonModal from "../../components/portal/ReasonModal";
import KeyValue from "../../components/portal/KeyValue";
import { useToast } from "../../hooks/useToast";
import { api } from "../../services/api";

const REASONS = ["The ID is unclear", "The address is outside Barangay Navotas", "The name does not match the ID", "Other"];

export default function Accounts() {
  const { accs, approveAccount, rejectAccount } = useOutletContext();
  const toast = useToast();
  const [filter, setFilter] = useState("Pending");
  const [modal, setModal] = useState(null);
  const [idPreview, setIdPreview] = useState(null);
  const idUrl = useRef(null);

  useEffect(() => () => { if (idUrl.current) URL.revokeObjectURL(idUrl.current); }, []);
  const list = accs.filter((a) => filter === "all" || a.status === filter);
  const current = modal && accs.find((a) => a.id === modal.id);

  const closeModal = () => {
    setModal(null);
    setIdPreview(null);
    if (idUrl.current) { URL.revokeObjectURL(idUrl.current); idUrl.current = null; }
  };

  const viewId = async (a) => {
    try {
      const { blob, contentType } = await api(`/admin/accounts/${id}/id-file`, { auth: true, raw: true });
      if (idUrl.current) URL.revokeObjectURL(idUrl.current);
      idUrl.current = URL.createObjectURL(blob);
      setIdPreview({ url: idUrl.current, type: contentType });
    } catch (error) {
      toast.error("Cannot open ID", error.message);
    }
  };

  const approve = async (a) => {
    try { await approveAccount(a.id); closeModal(); toast.success("Account approved", a.name + " can now log in"); }
    catch (error) { toast.error("Could not approve account", error.message); }
  };
  const reject = async (reason) => {
    try { await rejectAccount(current.id, reason); closeModal(); toast.error("Registration rejected", "The resident was notified"); }
    catch (error) { toast.error("Could not reject account", error.message); }
  };

  return (
    <section className="view">
      <div className="box">
        <h2 style={{ fontSize: "1.4rem", marginBottom: 6 }}>Account Verification</h2>
        <p className="sub" style={{ marginBottom: 14 }}>Check the National ID to confirm the resident lives in Barangay Navotas.</p>
        <Tabs tabs={[["Pending", "Pending"], ["Approved", "Approved"], ["Rejected", "Rejected"], ["all", "All"]]} value={filter} onChange={setFilter} />
        {list.length ? (
          <DataTable heads={["ID", "Name", "Address", "Submitted", "Status", ""]}>
            {list.map((a) => (
              <tr key={a.id}>
                <td>{a.ref}</td><td>{a.name}</td><td>{a.addr}</td><td>{a.date}</td><td><Pill status={a.status} /></td>
                <td><div className="acts">
                  <Bt kind="ghost" onClick={() => { setModal({ type: "id", id: a.id }); viewId(a); }}>View ID</Bt>
                  {a.status === "Pending" && (<><Bt kind="okb" onClick={() => approve(a)}>Approve</Bt><Bt kind="no" onClick={() => setModal({ type: "reject", id: a.id })}>Reject</Bt></>)}
                </div></td>
              </tr>
            ))}
          </DataTable>
        ) : <div className="tw"><div className="empty">Nothing here.</div></div>}
      </div>

      {modal?.type === "id" && current && (
        <Modal onClose={closeModal}>
          <h3>National ID</h3>
          {idPreview?.type.startsWith("image/") ? <img src={idPreview.url} alt="National ID" style={{ display: "block", maxWidth: "100%", maxHeight: 360, margin: "0 auto" }} /> :
           idPreview ? <iframe src={idPreview.url} title="National ID" style={{ width: "100%", height: 420, border: 0 }} /> :
           <div className="idimg">Loading ID...</div>}
          <KeyValue rows={[["Name", current.name], ["Email", current.email], ["Mobile", current.mobile], ["Address", current.addr], ["Submitted", current.date], ["Status", <Pill key="s" status={current.status} />]]} />
          <div className="acts" style={{ justifyContent: "flex-end" }}>
            <button className="bt ghost" onClick={closeModal}>Close</button>
            {current.status === "Pending" && (<><button className="bt no" onClick={() => { const id = current.id; closeModal(); setModal({ type: "reject", id }); }}>Reject</button><button className="bt okb" onClick={() => approve(current)}>Approve</button></>)}
          </div>
        </Modal>
      )}
      {modal?.type === "reject" && current && <ReasonModal title="Reject registration" options={REASONS} onClose={closeModal} onConfirm={reject} />}
    </section>
  );
}