import { query } from "../config/db.js";
import { HttpError } from "../utils/errors.js";

export const AUDIENCES = {
  "All residents": "SELECT id FROM users WHERE role = 'resident' AND status = 'Approved'",
  "Residents with reservations": "SELECT DISTINCT user_id AS id FROM reservations",
  "Residents with complaints": "SELECT DISTINCT user_id AS id FROM complaints",
};
export const NOTICE_TYPES = ["Announcement", "Reservation update", "Complaint update", "Reminder"];
const LEVEL = { Announcement: "info", "Reservation update": "info", "Complaint update": "info", Reminder: "warning" };

const dto = (n) => ({ id: n.id, title: n.title, message: n.message, type: n.type, audience: n.audience, date: String(n.created_at).slice(0, 10) });

// Admin sends a notice. Every person in the audience also gets it in their notification bell.
export async function create(admin, body) {
  const e = {};
  const title = String(body.title ?? "").trim();
  const message = String(body.message ?? "").trim();
  if (!AUDIENCES[body.audience]) e.audience = "Choose who receives it.";
  if (!NOTICE_TYPES.includes(body.type)) e.type = "Choose the type.";
  if (!title) e.title = "Enter a title.";
  else if (title.length > 120) e.title = "Title is too long (max 120 characters).";
  if (!message) e.message = "Enter a message.";
  else if (message.length > 1000) e.message = "Message is too long (max 1000 characters).";
  if (Object.keys(e).length) throw new HttpError(400, "Please fix the highlighted fields.", e);

  const r = await query("INSERT INTO notices (admin_id, title, message, type, audience) VALUES (?, ?, ?, ?, ?)", [admin.id, title, message, body.type, body.audience]);
  const sent = await query(
    `INSERT INTO notifications (user_id, type, title, body) SELECT DISTINCT a.id, ?, ?, ? FROM (${AUDIENCES[body.audience]}) a`,
    [LEVEL[body.type], title, message]
  );
  return { id: r.insertId, recipients: sent.affectedRows };
}

export async function listAll() {
  return (await query("SELECT * FROM notices ORDER BY id DESC LIMIT 100")).map(dto);
}

// Public: shown on the website.
export async function announcements() {
  const rows = await query("SELECT * FROM notices WHERE type = 'Announcement' AND audience = 'All residents' ORDER BY id DESC LIMIT 20");
  return rows.map(dto);
}
