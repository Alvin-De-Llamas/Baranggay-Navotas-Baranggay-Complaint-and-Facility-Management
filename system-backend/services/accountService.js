import { query } from "../config/db.js";
import { HttpError } from "../utils/errors.js";
import { refNo } from "../utils/format.js";
import { ID_DIR, safePath } from "../middleware/upload.js";
import { notify } from "./notificationService.js";

const dto = (u) => ({
  id: u.id,
  reference: refNo("ACC", u.id),
  name: u.name,
  email: u.email,
  mobile: u.mobile,
  address: u.address,
  submittedAt: String(u.created_at).slice(0, 10),
  status: u.status,
  rejectReason: u.reject_reason,
});

// Admin: residents waiting for (or already past) ID verification.
export async function list(status) {
  const rows = await query(
    "SELECT * FROM users WHERE role = 'resident'" + (status ? " AND status = ?" : "") + " ORDER BY id DESC",
    status ? [status] : []
  );
  return rows.map(dto);
}

async function review(id, status, reason) {
  const r = await query(
    "UPDATE users SET status = ?, reject_reason = ? WHERE id = ? AND role = 'resident' AND status = 'Pending'",
    [status, reason, id]
  );
  if (!r.affectedRows) throw new HttpError(409, "This account was already reviewed or does not exist.");
  const [u] = await query("SELECT * FROM users WHERE id = ?", [id]);
  return u;
}

export async function approve(id) {
  const u = await review(id, "Approved", null);
  await notify(u.id, "success", "Account approved", "Your National ID was verified. You can now reserve facilities and file complaints.");
  return dto(u);
}

export async function reject(id, reason) {
  const why = String(reason ?? "").trim();
  if (!why) throw new HttpError(400, "Choose or enter a reason.", { reason: "A reason is required." });
  return dto(await review(id, "Rejected", why.slice(0, 255)));
}

// Only admins can open a National ID file. Returns the path on disk.
export async function idFilePath(id) {
  const [u] = await query("SELECT id_file FROM users WHERE id = ? AND role = 'resident'", [id]);
  if (!u || !u.id_file) throw new HttpError(404, "No ID file found.");
  return safePath(ID_DIR, u.id_file);
}
