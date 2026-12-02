import { announcements } from "../data/announcements";

export default function Announcements() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="sec-head"><h3>Latest announcements</h3></div>
        <div className="ann-grid">
          {announcements.map((a) => (
            <div className="ann" key={a.title}>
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
