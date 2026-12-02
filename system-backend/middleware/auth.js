import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { query } from "../config/db.js";
import { HttpError } from "../utils/errors.js";

export const sign = (user) => jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, { expiresIn: "8h" });

// Needs the header   Authorization: Bearer <token>
// Also checks the account in the database, so a rejected or deleted user cannot keep using an old token.
export async function requireAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new HttpError(401, "Please log in.");

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, "Your session expired. Please log in again.");
  }

  const [user] = await query("SELECT id, role, name, mobile, status FROM users WHERE id = ?", [payload.id]);
  if (!user || user.status !== "Approved") throw new HttpError(401, "Your account is not active. Please log in again.");
  req.user = user;
  next();
}

// router.use(requireRole("admin"))
export const requireRole = (...roles) => (req, _res, next) => {
  if (!roles.includes(req.user.role)) throw new HttpError(403, "You do not have access to this.");
  next();
};
