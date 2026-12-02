import { HttpError } from "./errors.js";

// :id from the URL as a positive whole number, otherwise "not found" (never reaches the database as NaN)
export const idParam = (req) => {
  const n = Number(req.params.id);
  if (!Number.isInteger(n) || n < 1) throw new HttpError(404, "Not found.");
  return n;
};

export const refNo = (prefix, id) => prefix + "-" + String(id).padStart(4, "0");

// "18:00:00" -> "18:00"
export const hhmm = (t) => (t ? String(t).slice(0, 5) : t);

const p2 = (n) => String(n).padStart(2, "0");
export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
};
export const nowHHMM = () => {
  const d = new Date();
  return `${p2(d.getHours())}:${p2(d.getMinutes())}`;
};

export const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
export const PHONE_RE = /^(09\d{9}|\+639\d{9})$/;
export const EMAIL_RE = /^\S+@\S+\.\S+$/;

export const isRealDate = (s) => DATE_RE.test(s) && !Number.isNaN(new Date(s + "T00:00:00").getTime());
