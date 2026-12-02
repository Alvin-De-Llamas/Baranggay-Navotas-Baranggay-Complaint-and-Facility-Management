export const today = () =>
  new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export const nowT = () => new Date().toTimeString().slice(0, 5); // "14:30"

export const nowS = () =>
  new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" }) +
  ", " +
  new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

// "18:00" -> "6:00 PM"
export const t12 = (t) => {
  if (!t) return "";
  const [h, m] = String(t).slice(0, 5).split(":").map(Number);
  return (h % 12 || 12) + ":" + String(m).padStart(2, "0") + " " + (h < 12 ? "AM" : "PM");
};

// "2026-10-05" -> "Oct 5"
export const shortDate = (d) => {
  if (!d) return "";
  const dt = new Date(String(d).slice(0, 10) + "T00:00");
  return Number.isNaN(dt.getTime()) ? String(d) : dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
};

export const fullDate = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d).slice(0, 10);
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

export const whenText = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return String(d);
  const diff = Date.now() - dt.getTime();
  if (diff < 60000) return "Just now";
  if (diff < 3600000) return Math.floor(diff / 60000) + " min ago";
  if (diff < 86400000) return Math.floor(diff / 3600000) + " hr ago";
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" }) + ", " +
    dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
};

// earliest date allowed in a date input (today, local time)
export const minDate = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

export const refNo = (prefix, n) => prefix + "-" + String(n).padStart(4, "0");
