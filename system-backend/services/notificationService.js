import { query } from "../config/db.js";

// type: "success" | "info" | "warning" | "error"   (the colors of the toast / bell in the frontend)
export const notify = (userId, type, title, body = "") =>
  query("INSERT INTO notifications (user_id, type, title, body) VALUES (?, ?, ?, ?)", [userId, type, title, body]);

// send to every active user with that role, e.g. all admins
export const notifyRole = (role, type, title, body = "") =>
  query("INSERT INTO notifications (user_id, type, title, body) SELECT id, ?, ?, ? FROM users WHERE role = ? AND status = 'Approved'", [type, title, body, role]);

export async function listFor(userId) {
  const rows = await query(
    "SELECT id, type, title, body, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 100",
    [userId]
  );
  return rows.map((n) => ({ id: n.id, type: n.type, title: n.title, body: n.body, read: !!n.is_read, createdAt: n.created_at }));
}

export const markRead = (id, userId) => query("UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?", [id, userId]);
export const markAll = (userId) => query("UPDATE notifications SET is_read = 1 WHERE user_id = ?", [userId]);
