import { query } from "../config/db.js";

const tally = (rows) => Object.fromEntries(rows.map((r) => [r.k, Number(r.n)]));
const one = async (sql) => Number((await query(sql))[0].n);

// Numbers for the red badges on the admin menu.
export async function summary() {
  return {
    accounts: await one("SELECT COUNT(*) n FROM users WHERE role = 'resident' AND status = 'Pending'"),
    reservations: await one("SELECT COUNT(*) n FROM reservations WHERE status = 'Pending'"),
    complaints: await one("SELECT COUNT(*) n FROM complaints WHERE status = 'Pending'"),
    reports: await one("SELECT COUNT(*) n FROM incident_reports WHERE status = 'Submitted'"),
  };
}

export async function analytics() {
  return {
    totals: {
      reservations: await one("SELECT COUNT(*) n FROM reservations"),
      complaints: await one("SELECT COUNT(*) n FROM complaints"),
      reports: await one("SELECT COUNT(*) n FROM incident_reports"),
      verifiedResidents: await one("SELECT COUNT(*) n FROM users WHERE role = 'resident' AND status = 'Approved'"),
    },
    reservationsByFacility: tally(await query("SELECT f.name k, COUNT(*) n FROM reservations r JOIN facilities f ON f.id = r.facility_id GROUP BY f.name")),
    complaintsByCategory: tally(await query("SELECT category k, COUNT(*) n FROM complaints GROUP BY category")),
    complaintStatus: tally(await query("SELECT status k, COUNT(*) n FROM complaints GROUP BY status")),
  };
}

export async function tanods() {
  const rows = await query("SELECT id, name, on_duty FROM users WHERE role = 'tanod' AND status = 'Approved' ORDER BY name");
  return rows.map((t) => ({ id: t.id, name: t.name, onDuty: !!t.on_duty }));
}
