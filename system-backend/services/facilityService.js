import { query } from "../config/db.js";
import { hhmm, todayStr } from "../utils/format.js";

// Public list. `nextBooking` is the nearest upcoming request/reservation (or null).
export async function list() {
  const facilities = await query("SELECT id, name, exclusive, description, stock FROM facilities ORDER BY name");
  const booked = await query(
    `SELECT facility_id, date, start_time, end_time FROM reservations
     WHERE date >= ? AND status IN ('Pending','Approved','Scheduled','Picked up') ORDER BY date, start_time`,
    [todayStr()]
  );
  return facilities.map((f) => {
    const next = booked.find((b) => b.facility_id === f.id);
    return {
      id: f.id,
      name: f.name,
      description: f.description,
      exclusive: !!f.exclusive,
      stock: f.stock,
      nextBooking: f.exclusive && next ? { date: next.date, startTime: hhmm(next.start_time), endTime: hhmm(next.end_time) } : null,
    };
  });
}
