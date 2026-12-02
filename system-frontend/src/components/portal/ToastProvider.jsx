import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ToastContext } from "../../context/toastContext";

const DURATION = 4800;
const MAX_VISIBLE = 4;

const ICONS = {
  success: <path className="d" d="M5 12.5l4.5 4.5L19 7.5" />,
  error: <path className="d" d="M6 6l12 12M18 6L6 18" />,
  warning: <path className="d" d="M12 7v6m0 4h.01" />,
  info: <path className="d" d="M12 11v6m0-10h.01" />,
};

// Old calls like toast("Registration rejected", "...") keep working: the style is guessed from the title.
function inferType(title = "") {
  if (/reject|fail|error|denied|declin|cancel/i.test(title)) return "error";
  if (/reminder|warning|overdue|off duty/i.test(title)) return "warning";
  if (/notice|sent|notif|on duty|scheduled/i.test(title)) return "info";
  return "success";
}

function ToastItem({ t, dismiss }) {
  const [paused, setPaused] = useState(false);
  const left = useRef(DURATION);
  const startedAt = useRef(0);

  // Timer pauses while the mouse is over the toast and resumes with the time that was left.
  useEffect(() => {
    if (paused || t.out) return;
    startedAt.current = Date.now();
    const timer = setTimeout(() => dismiss(t.id), left.current);
    return () => {
      clearTimeout(timer);
      left.current -= Date.now() - startedAt.current;
    };
  }, [paused, t.out, t.id, dismiss]);

  return (
    <div
      className={`tst ${t.type}${t.out ? " out" : ""}${paused ? " paused" : ""}`}
      role={t.type === "error" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <span className="tst-ic">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {t.type === "warning" || t.type === "info" ? <circle cx="12" cy="12" r="9.5" strokeWidth="1.6" opacity=".35" /> : null}
          {ICONS[t.type]}
        </svg>
      </span>
      <div className="tst-tx">
        <b>{t.title}</b>
        {t.msg && <p>{t.msg}</p>}
      </div>
      <button className="tst-x" aria-label="Dismiss notification" onClick={() => dismiss(t.id)}>×</button>
      <i className="tst-bar" style={{ "--dur": DURATION + "ms" }} />
    </div>
  );
}

// toast("Title", "message")                → style guessed from the title
// toast.success / .error / .warning / .info ("Title", "message")
export default function ToastProvider({ children }) {
  const [list, setList] = useState([]);

  const dismiss = useCallback((id) => {
    setList((l) => l.map((t) => (t.id === id ? { ...t, out: true } : t)));
    setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), 320);
  }, []);

  const toast = useMemo(() => {
    const push = (title, msg, type) => {
      const id = Date.now() + Math.random();
      setList((l) => [...l, { id, title, msg, type: type || inferType(title) }].slice(-MAX_VISIBLE));
      return id;
    };
    const fn = (title, msg, type) => push(title, msg, type);
    ["success", "error", "warning", "info"].forEach((k) => { fn[k] = (title, msg) => push(title, msg, k); });
    fn.dismiss = dismiss;
    return fn;
  }, [dismiss]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-host" aria-live="polite">
        {list.map((t) => <ToastItem key={t.id} t={t} dismiss={dismiss} />)}
      </div>
    </ToastContext.Provider>
  );
} 