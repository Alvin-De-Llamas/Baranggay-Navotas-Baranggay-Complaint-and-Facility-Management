import { useCallback, useEffect, useState } from "react";
import PortalLayout from "../../components/portal/PortalLayout";
import { api, session } from "../../services/api";
import { fullDate, shortDate, t12, whenText } from "../../utils/format";

const ACTIVE_RES = ["Approved", "Scheduled", "Picked up"];
const ACTIVE_CMP = ["Dispatched", "Report submitted"];

const mapAccount = (a) => ({
  id: a.id, ref: a.reference, name: a.name, email: a.email, mobile: a.mobile, addr: a.address,
  date: fullDate(a.submittedAt), status: a.status, rejectReason: a.rejectReason, raw: a,
});
const mapReservation = (r) => ({
  id: r.id, ref: r.reference, who: r.resident?.name || "", contact: r.resident?.contactNumber || "",
  fac: r.facilityName, facilityId: r.facilityId, date: r.date, startTime: r.startTime, endTime: r.endTime,
  when: `${shortDate(r.date)} ${t12(r.startTime)}-${t12(r.endTime)}`, purpose: r.purpose,
  status: r.status, sched: r.scheduledFor ? whenText(r.scheduledFor) : "", rejectReason: r.rejectReason, raw: r,
});
const mapComplaint = (c) => ({
  id: c.id, ref: c.reference, who: c.resident?.name || "", house: c.house, cat: c.category, desc: c.description,
  status: c.status, tanod: c.tanod?.name || "", tanodId: c.tanod?.id || null, dispatchStatus: c.dispatchStatus,
  hasPhoto: !!c.hasPhoto, rejectReason: c.rejectReason, date: fullDate(c.createdAt), raw: c,
});
const mapReport = (r) => ({
  id: r.id, ref: r.reference, link: r.linkedTo, tanod: r.tanod, time: whenText(r.time),
  type: r.type, house: r.house, details: r.details, action: r.action, outcome: r.outcome, status: r.status, raw: r,
});
const mapNotice = (n) => ({ id: n.id, t: n.title, message: n.message, to: n.audience, type: n.type, d: fullDate(n.date), raw: n });

export default function AdminPortal() {
  const [accs, setAccs] = useState([]);
  const [rsv, setRsv] = useState([]);
  const [cmp, setCmp] = useState([]);
  const [rep, setRep] = useState([]);
  const [notices, setNotices] = useState([]);
  const [tanods, setTanods] = useState([]);
  const [summary, setSummary] = useState({ accounts: 0, reservations: 0, complaints: 0, reports: 0 });
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [a, r, c, rp, n, t, s, an] = await Promise.all([
        api("/admin/accounts", { auth: true }),
        api("/admin/reservations", { auth: true }),
        api("/admin/complaints", { auth: true }),
        api("/admin/reports", { auth: true }),
        api("/admin/notices", { auth: true }),
        api("/admin/tanods", { auth: true }),
        api("/admin/summary", { auth: true }),
        api("/admin/analytics", { auth: true }),
      ]);
      setAccs(a.map(mapAccount));
      setRsv(r.map(mapReservation));
      setCmp(c.map(mapComplaint));
      setRep(rp.map(mapReport));
      setNotices(n.map(mapNotice));
      setTanods(t);
      setSummary(s);
      setAnalytics(an);
    } catch (error) {
      console.error("Failed to load admin data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session.token || session.user?.role !== "admin") {
      window.location.replace(`/login?why=${encodeURIComponent("Log in as an admin to continue.")}`);
      return;
    }
    refresh();
  }, [refresh]);

  const action = async (fn) => { const result = await fn(); await refresh({ silent: true }); return result; };

  const approveAccount = (id) => action(() => api(`/admin/accounts/${id}/approve`, { method: "PATCH", auth: true }));
  const rejectAccount = (id, reason) => action(() => api(`/admin/accounts/${id}/reject`, { method: "PATCH", auth: true, body: { reason } }));
  const approveReservation = (id) => action(() => api(`/admin/reservations/${id}/approve`, { method: "PATCH", auth: true }));
  const rejectReservation = (id, reason) => action(() => api(`/admin/reservations/${id}/reject`, { method: "PATCH", auth: true, body: { reason } }));
  const scheduleReservation = (id, date, time) => action(() => api(`/admin/reservations/${id}/schedule`, { method: "PATCH", auth: true, body: { date, time } }));
  const pickupReservation = (id) => action(() => api(`/admin/reservations/${id}/pickup`, { method: "PATCH", auth: true }));
  const notifyReturnReservation = (id) => action(() => api(`/admin/reservations/${id}/notify-return`, { method: "POST", auth: true }));
  const returnReservation = (id) => action(() => api(`/admin/reservations/${id}/return`, { method: "PATCH", auth: true }));
  const dispatchComplaint = (id, tanodId) => action(() => api(`/admin/complaints/${id}/dispatch`, { method: "PATCH", auth: true, body: { tanodId } }));
  const resolveComplaint = (id) => action(() => api(`/admin/complaints/${id}/resolve`, { method: "PATCH", auth: true }));
  const rejectComplaint = (id, reason) => action(() => api(`/admin/complaints/${id}/reject`, { method: "PATCH", auth: true, body: { reason } }));
  const closeReport = (id) => action(() => api(`/admin/reports/${id}/close`, { method: "PATCH", auth: true }));
  const createNotice = (body) => action(() => api("/admin/notices", { method: "POST", auth: true, body }));

  const n = {
    acc: summary.accounts ?? accs.filter((a) => a.status === "Pending").length,
    rsv: summary.reservations ?? rsv.filter((r) => r.status === "Pending").length,
    cmp: summary.complaints ?? cmp.filter((c) => c.status === "Pending").length,
    rep: summary.reports ?? rep.filter((r) => r.status === "Submitted").length,
  };

  const context = {
    accs, rsv, cmp, rep, notices, tanods, analytics, summary, n, refresh,
    approveAccount, rejectAccount,
    approveReservation, rejectReservation, scheduleReservation, pickupReservation, notifyReturnReservation, returnReservation,
    dispatchComplaint, resolveComplaint, rejectComplaint, closeReport, createNotice,
    groups: { ACTIVE_RES, ACTIVE_CMP },
  };

  const links = [
    { to: "/admin", label: "Dashboard", end: true },
    { to: "/admin/accounts", label: "Accounts", badge: n.acc },
    { to: "/admin/reservations", label: "Reservations", badge: n.rsv },
    { to: "/admin/complaints", label: "Complaints", badge: n.cmp },
    { to: "/admin/reports", label: "Reports", badge: n.rep },
    { to: "/admin/notify", label: "Notify" },
    { to: "/admin/analytics", label: "Analytics" },
  ];

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}>Loading admin portal...</div>;
  return <PortalLayout brand={{ icon: "\u{1F6E1}", text: "Admin Portal" }} links={links} context={context} />;
}
