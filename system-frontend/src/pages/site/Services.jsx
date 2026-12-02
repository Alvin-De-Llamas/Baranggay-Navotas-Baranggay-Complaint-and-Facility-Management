import { useState } from "react";
import PageHead from "../../components/site/PageHead";
import FacilityCard from "../../components/site/FacilityCard";
import { facilities } from "../../data/facilities";
import { useLoginRedirect } from "../../hooks/useLoginRedirect";

const tabs = [["all", "All"], ["avail", "Available"], ["resv", "Reserved"]];

export default function Services() {
  const goLogin = useLoginRedirect();
  const [filter, setFilter] = useState("all");

  return (
    <div className="page" id="services">
      <PageHead title="Our Services" subtitle="Facility reservation and complaint filing for Barangay Navotas residents" />
      <section className="section">
        <div className="wrap">

          <div className="svc-block">
            <h3>🏟️ Facility Reservation</h3>
            <p>Browse facilities and see availability. An account is needed only when you submit a request.</p>
            <div className="tabs">
              {tabs.map(([id, label]) => (
                <button key={id} className={filter === id ? "on" : ""} onClick={() => setFilter(id)}>{label}</button>
              ))}
            </div>
            <div className="fac-grid">
              {facilities.map((f) => (
                <FacilityCard key={f.id} f={f} desc={f.desc}
                  style={{ display: filter === "all" || f.status === filter ? "" : "none" }} />
              ))}
            </div>
            <div className="two" style={{ marginTop: 24 }}>
              <div className="how">
                <h4>Steps</h4>
                <ol>
                  <li><span>Pick facility, date, time, purpose</span></li>
                  <li><span>Barangay approves or rejects</span></li>
                  <li><span>Pick up on the scheduled date</span></li>
                  <li><span>Return and get return confirmation</span></li>
                </ol>
              </div>
              <div className="how">
                <h4>Good to know</h4>
                <ul className="req">
                  <li>Requests are reviewed within 1–3 days</li>
                  <li>Bring a valid ID at pick-up</li>
                  <li>You will be notified of every status update</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="svc-block">
            <h3>📝 File a Complaint</h3>
            <p>Report a concern or incident in your area. The barangay evaluates it and may send a tanod.</p>
            <div className="two">
              <div className="how">
                <h4>Steps</h4>
                <ol>
                  <li><span>Log in and fill out the complaint form</span></li>
                  <li><span>Attach a photo as proof</span></li>
                  <li><span>Barangay evaluates and may dispatch a tanod</span></li>
                  <li><span>Get notified when it is resolved</span></li>
                </ol>
              </div>
              <div className="how">
                <h4>What you need</h4>
                <ul className="req">
                  <li>Your account (log in or register)</li>
                  <li>Location and short description</li>
                  <li>At least one clear photo</li>
                </ul>
                <p style={{ margin: "16px 0 0" }}>
                  <button className="btn gold" onClick={() => goLogin("Log in to file a complaint.")}>File a complaint</button>
                </p>
              </div>
            </div>
          </div>

          <p className="hint">Browsing is open to everyone. You will be asked to log in only when you submit a reservation or a complaint.</p>
        </div>
      </section>
    </div>
  );
}
