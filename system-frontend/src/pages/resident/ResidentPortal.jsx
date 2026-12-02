import { useCallback, useEffect, useState } from "react";
import PortalLayout from "../../components/portal/PortalLayout";
import { api, session } from "../../services/api";
import { fullDate, shortDate, t12, whenText } from "../../utils/format";

function mapReservation(r) {
  return {
    id: r.id,
    ref: r.reference,
    type: "Reservation",
    what: `${r.facilityName} - ${shortDate(r.date)}, ${t12(r.startTime)}-${t12(r.endTime)}`,
    date: fullDate(r.createdAt),
    status: r.status,
    raw: r,
  };
}

function mapComplaint(c) {
  return {
    id: c.id,
    ref: c.reference,
    type: "Complaint",
    what: `${c.category} - House no. ${c.houseNumber}`,
    date: fullDate(c.createdAt),
    status: c.status,
    raw: c,
  };
}

function mapNote(n) {
  return { id: n.id, type: n.type, title: n.title, body: n.body || "", read: !!n.read, createdAt: n.createdAt, time: whenText(n.createdAt) };
}

export default function ResidentPortal() {
  const [reqs, setReqs] = useState([]);
  const [notes, setNotes] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const [reservations, complaints, notifs] = await Promise.all([
        api("/reservations/mine", { auth: true }),
        api("/complaints/mine", { auth: true }),
        api("/notifications", { auth: true }),
      ]);
      const allReqs = [...reservations.map(mapReservation), ...complaints.map(mapComplaint)]
        .sort((a, b) => new Date(b.raw.createdAt) - new Date(a.raw.createdAt));
      const mappedNotes = notifs.map(mapNote);
      setReqs(allReqs);
      setNotes(mappedNotes);
      setUnread(mappedNotes.filter((n) => !n.read).length);
    } catch (error) {
      console.error("Failed to fetch resident data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session.token || session.user?.role !== "resident") {
      window.location.replace(`/login?why=${encodeURIComponent("Please log in to continue.")}`);
      return;
    }
    refresh();
  }, [refresh]);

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

  if (loading) return <div style={{ padding: 40, textAlign: "center" }}>Loading portal...</div>;

  const links = [
    { to: "/resident", label: "Dashboard", end: true },
    { to: "/resident/reserve", label: "Reserve" },
    { to: "/resident/complaint", label: "Complaint" },
    { to: "/resident/notifications", label: "Notifications", badge: unread },
    { to: "/resident/history", label: "History" },
  ];

  return <PortalLayout brand={{ icon: "\u{1F464}", text: "Resident Portal" }} links={links} context={{ reqs, notes, unread, readNote, readAll, refresh }} />;
}