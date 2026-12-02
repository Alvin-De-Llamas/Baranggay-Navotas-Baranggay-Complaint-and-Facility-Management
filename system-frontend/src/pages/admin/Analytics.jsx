import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import StatCards from "../../components/portal/StatCards";

function Bars({ data }) {
  const [go, setGo] = useState(false);
  useEffect(() => { const t = setTimeout(() => setGo(true), 60); return () => clearTimeout(t); }, []);
  const entries = Object.entries(data || {});
  const max = Math.max(1, ...entries.map(([, v]) => v));
  if (!entries.length) return <div className="empty">Nothing here.</div>;
  return entries.map(([k, v]) => (
    <div className="br" key={k}>
      <span>{k}</span>
      <div className="bar"><i style={{ width: go ? (v / max) * 100 + "%" : 0 }}></i></div>
      <b>{v}</b>
    </div>
  ));
}

export default function Analytics() {
  const { analytics } = useOutletContext();
  const totals = analytics?.totals || { reservations: 0, complaints: 0, reports: 0, verifiedResidents: 0 };
  return (
    <section className="view">
      <StatCards items={[
        ["\u{1F3DB}", totals.reservations, "Total reservations"],
        ["\u{1F4DD}", totals.complaints, "Total complaints"],
        ["\u{1F4CB}", totals.reports, "Incident reports"],
        ["\u2705", totals.verifiedResidents, "Verified residents"],
      ]} />
      <div className="g3" style={{ marginTop: 18 }}>
        <div className="box"><h3 style={{ marginBottom: 10 }}>Reservations by facility</h3><div><Bars data={analytics?.reservationsByFacility || {}} /></div></div>
        <div className="box"><h3 style={{ marginBottom: 10 }}>Complaints by category</h3><div><Bars data={analytics?.complaintsByCategory || {}} /></div></div>
        <div className="box"><h3 style={{ marginBottom: 10 }}>Complaint status</h3><div><Bars data={analytics?.complaintStatus || {}} /></div></div>
      </div>
    </section>
  );
}
