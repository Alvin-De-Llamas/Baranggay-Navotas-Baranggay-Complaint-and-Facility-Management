import { useNavigate, useOutletContext } from "react-router-dom";
import Banner from "../../components/portal/Banner";
import StatCards from "../../components/portal/StatCards";
import QuickActions from "../../components/portal/QuickActions";
import DataTable from "../../components/portal/DataTable";
import Bt from "../../components/portal/Bt";

const actions = [
  { to: "/admin/accounts", icon: "\u{1F464}", title: "Verify Accounts", text: "Check National IDs and approve new residents.", cta: "Review accounts ->" },
  { to: "/admin/reservations", icon: "\u{1F3DB}", title: "Facility Reservations", text: "Approve requests, schedule pick-ups, and track returns.", cta: "Manage reservations ->" },
  { to: "/admin/complaints", icon: "\u{1F4DD}", title: "Complaints", text: "Evaluate complaints and dispatch a tanod when needed.", cta: "Handle complaints ->" },
];

export default function Dashboard() {
  const { accs, rsv, cmp, rep, n } = useOutletContext();
  const navigate = useNavigate();
  const attention = [
    ...accs.filter((a) => a.status === "Pending").map((a) => ["Account", a.ref, a.name, "/admin/accounts"]),
    ...rsv.filter((r) => r.status === "Pending").map((r) => ["Reservation", r.ref, `${r.who} - ${r.fac}`, "/admin/reservations"]),
    ...cmp.filter((c) => c.status === "Pending").map((c) => ["Complaint", c.ref, `${c.who} - ${c.cat}`, "/admin/complaints"]),
    ...rep.filter((r) => r.status === "Submitted").map((r) => ["Report", r.ref, `By ${r.tanod}`, "/admin/reports"]),
  ];
  return (
    <section className="view">
      <Banner kick="ADMIN PORTAL" title={<>Good day, <span className="nm">Admin</span></>} sub="Here's what needs your attention today" />
      <StatCards items={[["\u{1F464}", n.acc, "Accounts to verify"], ["\u{1F3DB}", n.rsv, "Pending reservations"], ["\u{1F4DD}", n.cmp, "New complaints"], ["\u{1F4CB}", n.rep, "Reports to review"]]} />
      <h2 className="sh">Quick Actions</h2>
      <QuickActions items={actions} />
      <h2 className="sh">Needs Attention</h2>
      <div className="box">
        {attention.length ? (
          <DataTable heads={["Type", "Reference", "Details", ""]}>
            {attention.map(([type, ref, details, to]) => (
              <tr key={type + ref}><td>{type}</td><td>{ref}</td><td>{details}</td><td><Bt onClick={() => navigate(to)}>Review</Bt></td>
              </tr>
            ))}
          </DataTable>
        ) : <div className="tw"><div className="empty">All caught up. Nothing needs your attention.</div></div>}
      </div>
    </section>
  );
}
