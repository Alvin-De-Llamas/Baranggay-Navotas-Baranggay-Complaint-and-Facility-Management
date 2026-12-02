import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { announcements as fallback } from "../../data/announcements";
import { fullDate } from "../../utils/format";

export default function Announcements() {
  const [items, setItems] = useState(fallback);

  useEffect(() => {
    let alive = true;
    api("/announcements").then((rows) => {
      if (!alive || !Array.isArray(rows)) return;
      setItems(rows.map((a) => ({ title: a.title, text: a.message, date: fullDate(a.date).toUpperCase() })));
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  return (
    <section className="section">
      <div className="wrap">
        <div className="sec-head"><h3>Latest announcements</h3></div>
        <div className="ann-grid">
          {items.map((a, i) => (
            <div className="ann" key={a.id || a.title + i}>
              <small>{a.date}</small>
              <h4>{a.title}</h4>
              <p>{a.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
