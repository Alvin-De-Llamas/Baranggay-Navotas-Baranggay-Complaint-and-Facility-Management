import { useState } from "react";
import PageHead from "../../components/site/PageHead";

const hall = [
  ["Address", "Barangay Hall, Navotas"],
  ["Office hours", "Mon–Fri, 8:00 AM – 5:00 PM"],
  ["Telephone", "(02) 8000-0000"],
  ["Email", "navotas.brgy@email.gov.ph"],
];
const hotlines = [
  ["Barangay Tanod", "0917-000-0000"],
  ["Health Center", "0917-000-0001"],
  ["Fire", "160"],
  ["Police", "911"],
];

const Lines = ({ rows }) => rows.map(([k, v]) => (
  <div className="c-line" key={k}><span>{k}</span><b>{v}</b></div>
));

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="page" id="contact">
      <PageHead title="Contact Us" subtitle="Reach the barangay hall for questions, concerns, or emergencies" />
      <section className="section">
        <div className="wrap">
          <div className="c-grid">
            <div className="c-card">
              <h3>Barangay Hall</h3>
              <Lines rows={hall} />
              <h3 style={{ margin: "22px 0 10px" }}>Emergency hotlines</h3>
              <Lines rows={hotlines} />
            </div>
            <div className="c-card">
              <h3>Send a message</h3>
              <label htmlFor="cn">Name</label>
              <input id="cn" value={form.name} onChange={set("name")} />
              <label htmlFor="ce">Email</label>
              <input id="ce" type="email" value={form.email} onChange={set("email")} />
              <label htmlFor="cm">Message</label>
              <textarea id="cm" rows="5" value={form.message} onChange={set("message")} />
              <p style={{ margin: "14px 0 0" }}>
                <button className="btn" onClick={() => setSent(true)}>Send message</button>
              </p>
              {sent && <div className="msg">Thank you. This is a demo, so no message was sent.</div>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
