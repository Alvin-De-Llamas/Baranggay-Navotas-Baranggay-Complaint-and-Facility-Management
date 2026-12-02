import { useNavigate, useOutletContext } from "react-router-dom";
import Banner from "../../components/portal/Banner";
import StatCards from "../../components/portal/StatCards";
import QuickActions from "../../components/portal/QuickActions";
import RequestTable from "./RequestTable";
import { session } from "../../services/api";

const actions = [
  { to: "/resident/reserve", icon: "\u{1F3DB}", title: "Reserve a Facility", text: "Request the covered court, hall, tables and chairs, or sound system.", cta: "Make a request ->" },
  { to: "/resident/complaint", icon: "\u{1F4DD}", title: "File a Complaint", text: "Report a concern in your area and attach a photo as proof.", cta: "File a complaint ->" },
  { to: "/resident/history", icon: "\u{1F4CB}", title: "My Requests", text: "Track the status of your reservations and complaints.", cta: "View history ->" },
];

export default function Dashboard() {
  const { reqs, unread } = useOutletContext();
  const navigate = useNavigate();
  const count = (s) => reqs.filter((r) => r.status === s).length;

  return (
    <section className="view">
      <Banner
        kick="RESIDENT PORTAL"
        title={<>Welcome back, <span className="nm">{session.firstName || "Resident"}</span></>}
        sub="Here's what's happening in your barangay today"
      />
      <StatCards items={[["\u{1F4CB}", reqs.length, "Total requests"], ["\u23F3", count("Pending"), "Pending"], ["\u2705", reqs.filter((r) => ["Approved","Scheduled","Picked up","Resolved","Returned"].includes(r.status)).length, "Approved/Resolved"], ["\u{1F514}", unread, "Unread notifications"]]} />

      <h2 className="sh">Quick Actions</h2>
      <QuickActions items={actions} />

      <h2 className="sh">Recent Requests <button className="lnk" onClick={() => navigate("/resident/history")}>View all</button></h2>
      <div className="box">
        {reqs.length ? <RequestTable rows={reqs.slice(0, 5)} /> : <div className="tw"><div className="empty">No requests yet.</div></div>}
      </div>
    </section>
  );
}
