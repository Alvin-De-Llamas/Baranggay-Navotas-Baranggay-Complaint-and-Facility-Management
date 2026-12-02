import { useEffect, useRef, useState } from "react";
import Modal from "../../components/portal/Modal";
import KeyValue from "../../components/portal/KeyValue";
import Pill from "../../components/portal/Pill";
import { api } from "../../services/api";
import { fullDate, t12 } from "../../utils/format";

const day = (d) => (d ? fullDate(String(d).slice(0, 10) + "T00:00") : "-");

const schedule = (s) => {
  if (!s) return "";
  const [d, t] = String(s).split(" ");
  return day(d) + (t ? " " + t12(t) : "");
};

function Photo({ id }) {
  const [src, setSrc] = useState("");
  const url = useRef(null);

  useEffect(() => {
    let alive = true;
    api(`/complaints/${id}/photo`, { auth: true, raw: true })
      .then(({ blob }) => {
        if (!alive) return;
        url.current = URL.createObjectURL(blob);
        setSrc(url.current);
      })
      .catch(() => {});
    return () => {
      alive = false;
      if (url.current) URL.revokeObjectURL(url.current);
    };
  }, [id]);

  if (!src) return <div className="idimg" style={{ height: 120 }}>Loading photo...</div>;
  return <img src={src} alt="Complaint proof" style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 12 }} />;
}

function reservationRows(r) {
  const rows = [
    ["Facility", r.facilityName],
    ["Date", day(r.date)],
    ["Time", `${t12(r.startTime)} - ${t12(r.endTime)}`],
    ["Purpose", r.purpose],
    ["Contact", r.resident?.contactNumber || "-"],
  ];
  if (r.scheduledFor) rows.push(["Pick-up", schedule(r.scheduledFor)]);
  if (r.rejectReason) rows.push(["Reject reason", r.rejectReason]);
  rows.push(["Filed", fullDate(r.createdAt)]);
  return rows;
}

function complaintRows(r) {
  const rows = [
    ["Category", r.category],
    ["House no.", r.house],
    ["Description", r.description],
    ["Assigned tanod", r.tanod?.name || "Not yet assigned"],
  ];
  if (r.rejectReason) rows.push(["Reject reason", r.rejectReason]);
  rows.push(["Filed", fullDate(r.createdAt)]);
  return rows;
}

export default function RequestPreview({ row, onClose }) {
  if (!row?.raw) return null;
  const r = row.raw;
  const isReservation = row.type === "Reservation";

  return (
    <Modal onClose={onClose} className="preview">
      <h3>{row.type} · {row.ref}</h3>
      <div style={{ margin: "6px 0 2px" }}><Pill status={row.status} /></div>
      {!isReservation && r.hasPhoto && <Photo id={r.id} />}
      <KeyValue rows={isReservation ? reservationRows(r) : complaintRows(r)} />
    </Modal>
  );
}
