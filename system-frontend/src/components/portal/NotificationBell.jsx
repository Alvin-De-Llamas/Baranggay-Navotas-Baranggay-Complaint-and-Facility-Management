import { useEffect, useRef, useState } from "react";

// items = [{ id, title, text, time, unread, onClick }]
export default function NotificationBell({ items, unread, onReadAll, onViewAll }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => !box.current?.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="bell-wrap" ref={box}>
      <button
        className={"ibtn" + (unread > 0 ? " has" : "")}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 1112 0c0 5 2 6.5 2 6.5H4S6 14 6 9z" />
          <path d="M10 19a2 2 0 004 0" />
        </svg>
        {unread > 0 && <span className="cnt">{unread > 9 ? "9+" : unread}</span>}
      </button>

      {open && (
        <div className="bell-pop" role="dialog" aria-label="Notifications">
          <div className="bp-head">
            <b>Notifications</b>
            {unread > 0 && onReadAll && <button className="lnk" onClick={onReadAll}>Mark all as read</button>}
          </div>
          <div className="bp-list">
            {items.length === 0 ? (
              <div className="bp-empty">
                <span>🎉</span>
                <b>You're all caught up</b>
                <small>Nothing needs your attention right now.</small>
              </div>
            ) : (
              items.map((it) => (
                <button key={it.id} className={"bp-item" + (it.unread ? " u" : "")} onClick={() => { it.onClick?.(); setOpen(false); }}>
                  <i />
                  <span><b>{it.title}</b>{it.text && <em>{it.text}</em>}{it.time && <small>{it.time}</small>}</span>
                </button>
              ))
            )}
          </div>
          {onViewAll && <button className="bp-foot" onClick={() => { onViewAll(); setOpen(false); }}>View all notifications →</button>}
        </div>
      )}
    </div>
  );
}