import { query } from "../config/db.js";
import { HttpError } from "../utils/errors.js";
import { refNo, nowHHMM, todayStr, TIME_RE } from "../utils/format.js";
import { PHOTO_DIR, safePath } from "../middleware/upload.js";
import { notify, notifyRole } from "./notificationService.js";

export const CATEGORIES = ["Noise", "Garbage / sanitation", "Road or drainage", "Peace and order", "Other"];
export const OUTCOMES = ["Resolved on site", "Needs follow-up", "Referred to authorities"];

const SELECT = `SELECT c.*, u.name AS resident_name, t.name AS tanod_name
  FROM complaints c JOIN users u ON u.id = c.user_id LEFT JOIN users t ON t.id = c.tanod_id`;

const dto = (c) => ({
  id: c.id,
  reference: refNo("CMP", c.id),
  category: c.category,
  house: c.house,
  description: c.description,
  status: c.status,
  resident: { id: c.user_id, name: c.resident_name },
  tanod: c.tanod_id ? { id: c.tanod_id, name: c.tanod_name } : null,
  dispatchStatus: c.dispatch_status,
  hasPhoto: !!c.photo,
  rejectReason: c.reject_reason,
  createdAt: c.created_at,
});

// The tanod only sees his own dispatches, with the dispatch status as the status.
const dispatchDto = (c) => ({
  id: c.id,
  reference: refNo("CMP", c.id),
  category: c.category,
  house: c.house,
  description: c.description,
  dispatchedAt: c.dispatched_at,
  status: c.dispatch_status,
  hasPhoto: !!c.photo,
});

async function getRow(id) {
  const [row] = await query(SELECT + " WHERE c.id = ?", [id]);
  if (!row) throw new HttpError(404, "Complaint not found.");
  return row;
}

// ---------------- resident ----------------
export async function create(user, body, file) {
  const e = {};
  const category = String(body.category ?? "");
  const house = String(body.house ?? "").trim();
  const description = String(body.description ?? "").trim();
  if (!CATEGORIES.includes(category)) e.category = "Choose a category.";
  if (!house) e.house = "Enter the house number.";
  else if (house.length > 60) e.house = "House number is too long.";
  if (description.length < 10) e.description = "Describe what happened (at least 10 characters).";
  else if (description.length > 1000) e.description = "Description is too long (max 1000 characters).";
  if (!file) e.photo = "Attach a photo as proof.";
  if (Object.keys(e).length) throw new HttpError(400, "Please fix the highlighted fields.", e);

  const r = await query(
    "INSERT INTO complaints (user_id, category, house, description, photo, status) VALUES (?, ?, ?, ?, ?, 'Pending')",
    [user.id, category, house, description, file.filename]
  );
  const ref = refNo("CMP", r.insertId);
  await notifyRole("admin", "warning", "New complaint", `${ref} · ${category} at House no. ${house} needs evaluation.`);
  await notify(user.id, "info", "Complaint received", `${ref} was sent to the barangay for evaluation.`);
  return dto(await getRow(r.insertId));
}

export async function listMine(userId) {
  return (await query(SELECT + " WHERE c.user_id = ? ORDER BY c.id DESC", [userId])).map(dto);
}

// owner, admin, or the tanod it was dispatched to
export async function photoPath(id, user) {
  const c = await getRow(id);
  const allowed = user.role === "admin" || c.user_id === user.id || (user.role === "tanod" && c.tanod_id === user.id);
  if (!allowed || !c.photo) throw new HttpError(404, "Photo not found.");
  return safePath(PHOTO_DIR, c.photo);
}

// ---------------- admin ----------------
export async function listAll(status) {
  const rows = await query(SELECT + (status ? " WHERE c.status IN (?)" : "") + " ORDER BY c.id DESC", status ? [status.split(",")] : []);
  return rows.map(dto);
}

async function decide(id, set, params, notice, tanodNotice) {
  const r = await query(`UPDATE complaints SET ${set} WHERE id = ? AND status = 'Pending'`, [...params, id]);
  if (!r.affectedRows) {
    const [x] = await query("SELECT status FROM complaints WHERE id = ?", [id]);
    if (!x) throw new HttpError(404, "Complaint not found.");
    throw new HttpError(409, `This complaint is already "${x.status}".`);
  }
  const c = await getRow(id);
  await notify(c.user_id, notice[0], notice[1], `${refNo("CMP", id)} · ${notice[2]}`);
  if (tanodNotice) await notify(c.tanod_id, "warning", "New dispatch", `${refNo("CMP", id)} · ${c.category} at House no. ${c.house}. Please respond.`);
  return dto(c);
}

export async function dispatch(id, tanodId) {
  const [t] = await query("SELECT id, name FROM users WHERE id = ? AND role = 'tanod' AND status = 'Approved'", [Number(tanodId) || 0]);
  if (!t) throw new HttpError(400, "Choose a tanod.", { tanodId: "Select a tanod to dispatch." });
  return decide(id, "status = 'Dispatched', tanod_id = ?, dispatch_status = 'New', dispatched_at = NOW()", [t.id],
    ["info", "Tanod dispatched", `${t.name} is on the way.`], true);
}

export const resolve = (id) =>
  decide(id, "status = 'Resolved'", [], ["success", "Complaint resolved", "The barangay resolved your complaint."]);

export function reject(id, reason) {
  const why = String(reason ?? "").trim();
  if (!why) throw new HttpError(400, "Choose or enter a reason.", { reason: "A reason is required." });
  return decide(id, "status = 'Rejected', reject_reason = ?", [why.slice(0, 255)], ["error", "Complaint rejected", why.slice(0, 255)]);
}

// ---------------- tanod ----------------
export async function listDispatches(tanodId) {
  const rows = await query(SELECT + " WHERE c.tanod_id = ? AND c.dispatch_status IS NOT NULL ORDER BY c.dispatched_at DESC, c.id DESC", [tanodId]);
  return rows.map(dispatchDto);
}

export async function accept(id, tanodId) {
  const r = await query(
    "UPDATE complaints SET dispatch_status = 'Accepted' WHERE id = ? AND tanod_id = ? AND dispatch_status = 'New'",
    [id, tanodId]
  );
  if (!r.affectedRows) throw new HttpError(409, "This dispatch cannot be accepted (it was already accepted or is not yours).");
  const c = await getRow(id);
  await notifyRole("admin", "info", "Dispatch accepted", `${c.tanod_name} accepted ${refNo("CMP", id)}.`);
  await notify(c.user_id, "info", "A tanod is responding", `${refNo("CMP", id)} · ${c.tanod_name} accepted your complaint.`);
  return dispatchDto(c);
}

// The tanod's report for a dispatch. Creates the incident report and sends the complaint back to the admin.
export async function submitReport(id, tanodId, body) {
  const e = {};
  const details = String(body.findings ?? "").trim();
  const action = String(body.action ?? "").trim();
  const outcome = String(body.outcome ?? "");
  const time = String(body.arrivalTime ?? "") || nowHHMM();
  if (!details) e.findings = "Describe what you found.";
  if (!action) e.action = "Enter the action you took.";
  if (details.length > 1000) e.findings = "Too long (max 1000 characters).";
  if (action.length > 1000) e.action = "Too long (max 1000 characters).";
  if (!OUTCOMES.includes(outcome)) e.outcome = "Choose an outcome.";
  if (!TIME_RE.test(time)) e.arrivalTime = "Enter a valid time.";
  if (Object.keys(e).length) throw new HttpError(400, "Please fix the highlighted fields.", e);

  const r = await query(
    "UPDATE complaints SET dispatch_status = 'Reported', status = 'Report submitted' WHERE id = ? AND tanod_id = ? AND dispatch_status = 'Accepted'",
    [id, tanodId]
  );
  if (!r.affectedRows) throw new HttpError(409, "Accept the dispatch first. You can only report once.");
  const c = await getRow(id);
  const ins = await query(
    `INSERT INTO incident_reports (complaint_id, tanod_id, type, house, incident_time, details, action, outcome, source, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Dispatch', 'Submitted')`,
    [id, tanodId, c.category, c.house, `${todayStr()} ${time}:00`, details, action, outcome]
  );
  await notifyRole("admin", "info", "Incident report submitted", `${refNo("INC", ins.insertId)} by ${c.tanod_name} is waiting for review.`);
  return { reference: refNo("INC", ins.insertId), status: "Submitted", outcome };
}
