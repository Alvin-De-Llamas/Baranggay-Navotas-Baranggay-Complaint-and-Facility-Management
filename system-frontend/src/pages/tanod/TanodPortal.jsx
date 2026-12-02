import { useCallback, useEffect, useState } from "react";
import PortalLayout from "../../components/portal/PortalLayout";
import { api, session } from "../../services/api";
import { fullDate, whenText } from "../../utils/format";

const mapDispatch = (d) => ({
  id: d.id, ref: d.reference, cat: d.category, house: d.house, desc: d.description,
  from: whenText(d.dispatchedAt), status: d.status, hasPhoto: !!d.hasPhoto, raw: d,
});
const mapHistory = (h) => ({
  id: h.id, ref: h.reference, type: h.type, house: h.house, date: fullDate(h.createdAt || h.time),
  outcome: h.outcome, status: h.status, details: h.details, action: h.action, linkedTo: h.linkedTo, raw: h,
});
const mapNote = (n) => ({ id: n.id, type: n.type, title: n.title, body: n.body || "", read: !!n.read, createdAt: n.createdAt, time: whenText(n.createdAt) });

export default function TanodPortal() {
  const [dis, setDis] = useState([]);
  const [hist, setHist] = useState([]);
  const [notes, setNotes] = useState([]);
  const [unread, setUnread] = useState(0);
  const [duty, setDutyState] = useState(true);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [dispatches, history, notifs] = await Promise.all([
        api("/tanod/dispatches", { auth: true }),
        api("/tanod/history", { auth: true }),
        api("/notifications", { auth: true }),
      ]);
      const mappedNotes = notifs.map(mapNote);
      setDis(dispatches.map(mapDispatch));
      setHist(history.map(mapHistory));
      setNotes(mappedNotes);
      setUnread(mappedNotes.filter((n) => !n.read).length);
      setDutyState(!!session.user?.onDuty);
    } catch (error) {
      console.error("Failed to load tanod data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session.token || session.user?.role !== "tanod") {
      window.location.replace(`/login?why=${encodeURIComponent("Please log in to continue.")}`);
      return;
    }
    refresh();
  }, [refresh]);

  // Keep dispatches and notifications fresh while the portal is open, so an
  // admin dispatch shows up without the tanod reloading the page.
  useEffect(() => {
    if (!session.token || session.user?.role !== "tanod") return;
    const poll = () => refresh({ silent: true });
    const timer = setInterval(poll, 20000);
    const onVisible = () => { if (document.visibilityState === "visible") poll(); };
    window.addEventListener("focus", poll);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", poll);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const newDispatches = dis.filter((d) => d.status === "New").length;
  const action = async (fn) => { const res = await fn(); await refresh({ silent: true }); return res; };
  const accept = (id) => action(() => api(`/tanod/dispatches/${id}/accept`, { method: "PATCH", auth: true }));
  const submitReport = (id, body) => action(() => api(`/tanod/dispatches/${id}/report`, { method: "POST", auth: true, body }));
  const submitIncident = (body) => action(() => api("/tanod/incidents", { method: "POST", auth: true, body }));
  const setDuty = async (onDuty) => {
    const res = await api("/tanod/duty", { method: "PATCH", auth: true, body: { onDuty } });
    setDutyState(!!res.onDuty);
    session.save({ token: session.token, user: { ...session.user, onDuty: !!res.onDuty } });
    return res;
  };
  const readNote = async (id) => {
    try {
      await api(`/notifications/${id}/read`, { method: "PATCH", auth: true });
    } catch {
      // still update UI optimistically for stale/deleted notifications
    }
    setNotes((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    setUnread((u) => Math.max(0, u - 1));
  };
  const readAll = async () => {
    try {
      await api("/notifications/read-all", { method: "PATCH", auth: true });
      setNotes((list) => list.map((n) => ({ ...n, read: true })));
      setUnread(0);
    } catch (error) {
      console.error(error);
    }
  };

  const links = [
    { to: "/tanod", label: "Dashboard", end: true },
    { to: "/tanod/dispatches", label: "Dispatches", badge: newDispatches },
    { to: "/tanod/incident", label: "Notify Incident" },
    { to: "/tanod/history", label: "History" },
  ];

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}>Loading tanod portal...</div>;
  return <PortalLayout brand={{ icon: "\u{1F46E}", text: "Tanod Portal" }} links={links} context={{ dis, hist, notes, unread, readNote, readAll, duty, setDuty, newDispatches, accept, submitReport, submitIncident, refresh }} />;
}
