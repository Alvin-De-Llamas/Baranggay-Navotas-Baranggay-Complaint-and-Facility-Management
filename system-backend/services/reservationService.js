import pool, { query } from "../config/db.js";
import { HttpError } from "../utils/errors.js";
import { refNo, hhmm, todayStr, DATE_RE, TIME_RE, PHONE_RE, isRealDate } from "../utils/format.js";
import { notify, notifyRole } from "./notificationService.js";

const SELECT = "SELECT r.*, f.name AS facility_name FROM reservations r JOIN facilities f ON f.id = r.facility_id";
// A slot is taken while the request is still alive.
const ACTIVE = "('Pending','Approved','Scheduled','Picked up')";

export const dto = (r) => ({
  id: r.id,
  reference: refNo("RSV", r.id),
  resident: { name: r.resident_name, contactNumber: r.contact_number },
  facilityId: r.facility_id,
  facilityName: r.facility_name,
  date: r.date,
  startTime: hhmm(r.start_time),
  endTime: hhmm(r.end_time),
  purpose: r.purpose,
  status: r.status,
  scheduledFor: r.scheduled_at,
  rejectReason: r.reject_reason,
  createdAt: r.created_at,
});

// Same rules and messages as the reservation form in the frontend.
export async function validate(data) {
  const e = {};
  const name = String(data.residentName ?? "").trim();
  const phone = String(data.contactNumber ?? "").replace(/[\s-]/g, "");
  const purpose = String(data.purpose ?? "").trim();

  if (!name) e.residentName = "Full name is required.";
  if (!PHONE_RE.test(phone)) e.contactNumber = "Enter a valid mobile number (e.g. 09171234567).";

  if (!data.facilityId) e.facilityId = "Please choose a facility.";
  else {
    const [f] = await query("SELECT id FROM facilities WHERE id = ?", [String(data.facilityId)]);
    if (!f) e.facilityId = "Selected facility does not exist.";
  }

  if (!data.date) e.date = "Date is required.";
  else if (!DATE_RE.test(data.date) || !isRealDate(data.date)) e.date = "Date format must be YYYY-MM-DD.";
  else if (data.date < todayStr()) e.date = "Date cannot be in the past.";

  if (!data.startTime) e.startTime = "Start time is required.";
  else if (!TIME_RE.test(data.startTime)) e.startTime = "Start time format must be HH:MM.";

  if (!data.endTime) e.endTime = "End time is required.";
  else if (!TIME_RE.test(data.endTime)) e.endTime = "End time format must be HH:MM.";
  else if (!e.startTime && data.endTime <= data.startTime) e.endTime = "End time must be later than start time.";

  if (purpose.length < 10) e.purpose = "Please describe the purpose (at least 10 characters).";
  if (purpose.length > 500) e.purpose = "Purpose is too long (max 500 characters).";
  return e;
}

// A resident asks for a facility.
export async function create(user, input) {
  // if the form did not send the name or number, use the ones from the account
  const data = {
    ...input,
    residentName: String(input.residentName ?? "").trim() || user.name,
    contactNumber: String(input.contactNumber ?? "").trim() || user.mobile,
  };
  const errors = await validate(data);
  if (Object.keys(errors).length) throw new HttpError(400, "Please fix the highlighted fields.", errors);

  const conn = await pool.getConnection();
  let id;
  try {
    await conn.beginTransaction();
    // lock the facility row so two people cannot book the same slot at the same moment
    const [[fac]] = await conn.query("SELECT id, name, exclusive FROM facilities WHERE id = ? FOR UPDATE", [data.facilityId]);
    if (fac.exclusive) {
      const [clash] = await conn.query(
        `SELECT id FROM reservations WHERE facility_id = ? AND date = ? AND status IN ${ACTIVE}
         AND ? < end_time AND ? > start_time LIMIT 1`,
        [data.facilityId, data.date, data.startTime, data.endTime]
      );
      if (clash.length) {
        throw new HttpError(409, "That facility is already requested or reserved for the selected date and time. Please choose another schedule.", { date: "Schedule not available." });
      }
    }
    const [r] = await conn.query(
      `INSERT INTO reservations (user_id, facility_id, resident_name, contact_number, date, start_time, end_time, purpose, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [user.id, data.facilityId, data.residentName.trim(), data.contactNumber.replace(/[\s-]/g, ""), data.date, data.startTime, data.endTime, data.purpose.trim()]
    );
    id = r.insertId;
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  const row = await getRow(id);
  await notifyRole("admin", "info", "New reservation request", `${row.resident_name} requested ${row.facility_name} on ${row.date}.`);
  await notify(user.id, "info", "Request submitted", `${refNo("RSV", id)} · ${row.facility_name} is waiting for approval.`);
  return dto(row);
}

async function getRow(id) {
  const [row] = await query(SELECT + " WHERE r.id = ?", [id]);
  if (!row) throw new HttpError(404, "Reservation not found.");
  return row;
}

export async function listMine(userId) {
  return (await query(SELECT + " WHERE r.user_id = ? ORDER BY r.id DESC", [userId])).map(dto);
}

// owner or admin only (others get "not found" so they cannot guess ids)
export async function getById(id, user) {
  const [row] = await query(SELECT + " WHERE r.id = ?", [id]);
  if (!row || (user.role !== "admin" && row.user_id !== user.id)) throw new HttpError(404, "Reservation not found.");
  return dto(row);
}

export async function listAll(status) {
  const rows = await query(SELECT + (status ? " WHERE r.status IN (?)" : "") + " ORDER BY r.id DESC", status ? [status.split(",")] : []);
  return rows.map(dto);
}

// ---- admin actions. Each one only works from the right status, so it cannot be done twice. ----
async function move(id, from, set, params, notice) {
  const r = await query(`UPDATE reservations SET ${set} WHERE id = ? AND status IN (?)`, [...params, id, [].concat(from)]);
  if (!r.affectedRows) {
    const [x] = await query("SELECT status FROM reservations WHERE id = ?", [id]);
    if (!x) throw new HttpError(404, "Reservation not found.");
    throw new HttpError(409, `This reservation is already "${x.status}".`);
  }
  const row = await getRow(id);
  if (notice) await notify(row.user_id, notice[0], notice[1], `${refNo("RSV", id)} · ${row.facility_name}${notice[2] ? " · " + notice[2] : ""}`);
  return dto(row);
}

export const approve = (id) => move(id, "Pending", "status = 'Approved', reject_reason = NULL", [], ["success", "Reservation approved"]);

export function reject(id, reason) {
  const why = String(reason ?? "").trim();
  if (!why) throw new HttpError(400, "Choose or enter a reason.", { reason: "A reason is required." });
  return move(id, "Pending", "status = 'Rejected', reject_reason = ?", [why.slice(0, 255)], ["error", "Reservation rejected", why.slice(0, 255)]);
}

export function schedule(id, { date, time } = {}) {
  const e = {};
  if (!DATE_RE.test(date ?? "") || !isRealDate(date)) e.date = "Choose the pick-up date.";
  else if (date < todayStr()) e.date = "The pick-up date cannot be in the past.";
  if (!TIME_RE.test(time ?? "")) e.time = "Choose the pick-up time.";
  if (Object.keys(e).length) throw new HttpError(400, "Please fix the highlighted fields.", e);
  return move(id, "Approved", "status = 'Scheduled', scheduled_at = ?", [`${date} ${time}:00`], ["info", "Pick-up scheduled", `${date} ${time}`]);
}

export const pickedUp = (id) => move(id, "Scheduled", "status = 'Picked up'", [], null);

export const returned = (id) => move(id, "Picked up", "status = 'Returned'", [], ["success", "Return confirmed", "Thank you for returning it."]);

// reminder only: the status does not change
export async function notifyReturn(id) {
  const row = await getRow(id);
  if (row.status !== "Picked up") throw new HttpError(409, `This reservation is "${row.status}", so there is nothing to return yet.`);
  await notify(row.user_id, "warning", "Please return the facility", `${refNo("RSV", id)} · ${row.facility_name}`);
  return dto(row);
}
