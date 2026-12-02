import { useState } from "react";
import Modal from "./Modal";

// "Choose a reason" pop-up used by the admin when rejecting something.
export default function ReasonModal({ title, options, onClose, onConfirm }) {
  const [reason, setReason] = useState(options[0]);
  return (
    <Modal onClose={onClose}>
      <h3>{title}</h3>
      <label htmlFor="why">Reason</label>
      <select id="why" value={reason} onChange={(e) => setReason(e.target.value)}>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      <div className="acts" style={{ justifyContent: "flex-end", marginTop: 18 }}>
        <button className="bt ghost" onClick={onClose}>Cancel</button>
        <button className="bt no" onClick={() => onConfirm(reason)}>Confirm reject</button>
      </div>
    </Modal>
  );
}
