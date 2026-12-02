import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import Tabs from "../../components/portal/Tabs";
import RequestTable from "./RequestTable";

export default function History() {
  const { reqs } = useOutletContext();
  const [filter, setFilter] = useState("all");
  const list = reqs.filter((r) => filter === "all" || r.type === filter);

  return (
    <section className="view" id="v-his">
      <div className="box">
        <h2 style={{ fontSize: "1.4rem", marginBottom: 14 }}>History</h2>
        <Tabs
          tabs={[["all", "All"], ["Reservation", "Reservations"], ["Complaint", "Complaints"]]}
          value={filter}
          onChange={setFilter}
        />
        <RequestTable rows={list} enablePreview />
        {list.length === 0 && <div className="empty">Nothing here yet.</div>}
      </div>
    </section>
  );
}
