const BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export const session = {
  get token() {
    return localStorage.getItem("token") || "";
  },
  get user() {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  },
  get firstName() {
    const name = session.user?.name;
    if (!name) return "";
    const titles = new Set(["hepe", "officer", "tanod", "chief"]);
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    return parts.find((part) => !titles.has(part.toLowerCase())) || parts[0] || "";
  },
  save({ token, user }) {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(user));
  },
  clear() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

export async function api(path, { method = "GET", body, auth = false, raw = false, signal } = {}) {
  const headers = {};
  if (auth && session.token) headers.Authorization = `Bearer ${session.token}`;

  let payload;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${BASE}/api${path}`, { method, headers, body: payload, signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    const err = new Error("Cannot reach the server. Make sure the backend is running.");
    err.errors = {};
    throw err;
  }

  const fail = (data) => {
    if (response.status === 401 && auth) {
      session.clear();
      if (!window.location.pathname.startsWith("/login")) {
        window.location.replace(`/login?why=${encodeURIComponent("Your session expired. Please log in again.")}`);
      }
    }
    const err = new Error(data.message || "Something went wrong. Please try again.");
    err.status = response.status;
    err.code = data.code;
    err.errors = data.errors || {};
    throw err;
  };

  if (raw) {
    if (!response.ok) fail(await response.json().catch(() => ({})));
    return { blob: await response.blob(), contentType: response.headers.get("content-type") || "" };
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) fail(data);
  return data;
}
