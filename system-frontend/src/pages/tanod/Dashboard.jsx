import { useNavigate, useOutletContext } from "react-router-dom";
import Banner from "../../components/portal/Banner";
import StatCards from "../../components/portal/StatCards";
import QuickActions from "../../components/portal/QuickActions";
import DataTable from "../../components/portal/DataTable";
import Pill from "../../components/portal/Pill";
import Bt from "../../components/portal/Bt";
import { useToast } from "../../hooks/useToast";
import { session } from "../../services/api";

const actions = [
  { to: "/tanod/dispatches", icon: "\u{1F6A8}", title: "My Dispatches", text: "See complaints assigned to you by the admin.", cta: "View dispatches ->" },
  { to: "/tanod/incident", icon: "\u{1F4E2}", title: "Notify an Incident", text: "Report an incident you saw or responded to.", cta: "Report incident ->" },
  { to: "/tanod/history", icon: "\u{1F4CB}", title: "My History", text: "Review the incidents you have handled.", cta: "View history ->" },
];

export default function Dashboard() {
  const { dis, hist, duty, setDuty } = useOutletContext();
  const navigate = useNavigate();
  const toast = useToast();
  const newCount = dis.filter((d) => d.status === "New").length;
  const responding = dis.filter((d) => d.status === "Accepted").length;
  const active = dis.filter((d) => d.status !== "Reported");

  const toggleDuty = async (e) => {
    const on = e.target.checked;
    try {
      await setDuty(on);
      toast.success(on ? "You are on duty" : "You are off duty", "The admin can see your status");
    } catch (err) {
      toast.error("Could not update duty", err.message);
    }
  };

  return (
    <section className="view">
      <Banner kick="TANOD PORTAL" title={<>Good day, <span className="nm">{session.user?.name || "on duty"}</span></>} sub="Your assignments and reports for today">
        <p style={{ marginTop: 14 }}>
          <label className="sw"><input type="checkbox" checked={!!duty} onChange={toggleDuty} /><i></i><span>{duty ? "On duty" : "Off duty"}</span></label>
        </p>
      </Banner>
      <StatCards items={[["\u{1F6A8}", newCount, "New dispatches"], ["\u{1F6B6}", responding, "Responding"], ["\u{1F4DD}", hist.filter((h) => h.status === "Submitted").length, "Reports sent"], ["\u2705", hist.length, "Incidents handled"]]} />
      <h2 className="sh">Quick Actions</h2>
      <QuickActions items={actions} />
      <h2 className="sh">Active Dispatches</h2>
      <div className="box">
        {active.length ? (
          <DataTable heads={["Reference", "Category", "House", "Dispatched", "Status", ""]}>
            {active.map((d) => (
              <tr key={d.id}><td>{d.ref}</td><td>{d.cat}</td><td>{d.house}</td><td>{d.from}</td><td><Pill status={d.status} /></td><td><Bt onClick={() => navigate("/tanod/dispatches")}>Open</Bt></td></tr>
            ))}
          </DataTable>
        ) : <div className="tw"><div className="empty">No active dispatches.</div></div>}
      </div>
    </section>
  );
}
