import bcrypt from "bcryptjs";
import { query } from "../config/db.js";
import { sign } from "../middleware/auth.js";
import { HttpError } from "../utils/errors.js";
import { refNo, isRealDate, todayStr, PHONE_RE, EMAIL_RE } from "../utils/format.js";
import { notifyRole } from "./notificationService.js";

const ROLE = { resident: "resident", admin: "admin", tanod: "tanod" };
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 10); // so a wrong email takes as long as a wrong password

export const publicUser = (u) => ({
  id: u.id,
  reference: refNo("ACC", u.id),
  role: u.role,
  name: u.name,
  email: u.email,
  mobile: u.mobile,
  address: u.address,
  status: u.status,
  onDuty: !!u.on_duty,
});

function validateRegister(b) {
  const e = {};
  const s = (k) => String(b[k] ?? "").trim();
  if (s("name").length < 2) e.name = "Full name is required.";
  if (s("name").length > 120) e.name = "Full name is too long.";
  if (!EMAIL_RE.test(s("email")) || s("email").length > 150) e.email = "Enter a valid email address.";
  if (!s("birth")) e.birth = "Select your birthdate.";
  else if (!isRealDate(s("birth")) || s("birth") > todayStr()) e.birth = "Enter a valid birthdate.";
  if (!PHONE_RE.test(s("contact").replace(/[\s-]/g, ""))) e.contact = "Enter a valid mobile number, for example 09123456789.";
  if (!s("address")) e.address = "Enter your address in Barangay Navotas.";
  else if (s("address").length > 255) e.address = "Address is too long.";
  const pw = String(b.password ?? "");
  if (pw.length < 8) e.password = "Password must be at least 8 characters.";
  else if (pw.length > 72) e.password = "Password is too long (max 72 characters).";
  return e;
}

// A new resident. The account stays "Pending" until an admin checks the National ID.
export async function register(body, file) {
  const e = validateRegister(body);
  if (!file) e.idFile = "Upload a photo or PDF of your National ID.";
  if (Object.keys(e).length) throw new HttpError(400, "Please fix the highlighted fields.", e);

  const email = body.email.trim().toLowerCase();
  const dup = await query("SELECT id FROM users WHERE email = ?", [email]);
  if (dup.length) throw new HttpError(409, "That email is already registered.", { email: "Email already in use." });

  const hash = await bcrypt.hash(String(body.password), 10);
  const r = await query(
    "INSERT INTO users (role, name, email, mobile, address, birthdate, password_hash, id_file, status) VALUES ('resident', ?, ?, ?, ?, ?, ?, ?, 'Pending')",
    [body.name.trim(), email, body.contact.replace(/[\s-]/g, ""), body.address.trim(), body.birth, hash, file.filename]
  );
  await notifyRole("admin", "info", "New account registration", `${body.name.trim()} submitted a National ID for verification.`);
  return { id: r.insertId, reference: refNo("ACC", r.insertId), status: "Pending", name: body.name.trim(), email, submittedAt: todayStr() };
}

// body: { email, password, role: "Resident" | "Admin" | "Tanod" } (case-insensitive)
export async function login({ email, password, role } = {}) {
  const wanted = ROLE[String(role ?? "").trim().toLowerCase()];
  if (!email || !password || !wanted) throw new HttpError(400, "Enter your email, password, and role.");

  const [u] = await query("SELECT * FROM users WHERE email = ?", [String(email).trim().toLowerCase()]);
  const ok = await bcrypt.compare(String(password), u ? u.password_hash : DUMMY_HASH);
  if (!u || !ok || u.role !== wanted) throw new HttpError(401, "Incorrect email, password, or role.");

  if (u.status === "Pending") {
    throw new HttpError(403, "Your account is still pending. The barangay admin is verifying your National ID. You can log in once it is approved.", {}, "PENDING");
  }
  if (u.status === "Rejected") {
    throw new HttpError(403, "Your registration was rejected" + (u.reject_reason ? ": " + u.reject_reason : ".") + " Please register again with a clear National ID.", {}, "REJECTED");
  }
  return { token: sign(u), user: publicUser(u) };
}

export async function me(id) {
  const [u] = await query("SELECT * FROM users WHERE id = ?", [id]);
  return publicUser(u);
}

export async function setDuty(id, onDuty) {
  await query("UPDATE users SET on_duty = ? WHERE id = ?", [onDuty ? 1 : 0, id]);
  return { onDuty: !!onDuty };
}
