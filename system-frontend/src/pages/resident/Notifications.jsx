import { useOutletContext } from "react-router-dom";

export default function Notifications() {
  const { notes, readNote, readAll } = useOutletContext();
  return (
    <section className="view" id="v-not">
      <div className="box">
        <div className="nh">
          <h2 style={{ fontSize: "1.4rem" }}>Notifications</h2>
          <button className="lnk" onClick={readAll}>Mark all as read</button>
        </div>
        <div>
          {notes.length === 0 && <div className="empty">No notifications yet.</div>}
          {notes.map((n) => (
            <div key={n.id} className={"nt " + (n.read ? "" : "u")} onClick={() => readNote(n.id)}>
              <i></i>
              <div><b>{n.title}</b><p>{n.body}</p><small>{n.time}</small></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
