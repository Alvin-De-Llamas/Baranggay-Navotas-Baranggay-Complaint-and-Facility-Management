import bcrypt from "bcryptjs";
import { query } from "../config/db.js";

const [emailArg, password] = process.argv.slice(2);
const email = String(emailArg ?? "").trim().toLowerCase();

if (!email || password === undefined) {
  console.error("Usage: node scripts/set-password.mjs <email> <newPassword>");
  process.exit(1);
}

if (password.length < 8 || password.length > 72) {
  console.error("Password must be 8 to 72 characters.");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 10);
const result = await query("UPDATE users SET password_hash = ? WHERE email = ?", [hash, email]);

if (!result.affectedRows) {
  console.error(`No user found with email: ${email}`);
  process.exit(1);
}

console.log(`Password updated for ${email}.`);
process.exit(0);
