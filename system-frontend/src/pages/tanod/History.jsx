import { useOutletContext } from "react-router-dom";
import DataTable from "../../components/portal/DataTable";
import Pill from "../../components/portal/Pill";

export default function History() {
  const { hist } = useOutletContext();
  return (
    <section className="view">
      <div className="box">
        <h2 style={{ fontSize: "1.4rem", marginBottom: 14 }}>History</h2>
        {hist.length ? (
          <DataTable heads={["Reference", "Type", "House", "Date", "Outcome", "Status"]}>
            {hist.map((h) => (
              <tr key={h.id || h.ref}><td>{h.ref}</td><td>{h.type}</td><td>{h.house}</td><td>{h.date}</td><td>{h.outcome}</td><td><Pill status={h.status} /></td></tr>
            ))}
          </DataTable>
        ) : <div className="tw"><div className="empty">Nothing here.</div></div>}
      </div>
    </section>
  );
}
