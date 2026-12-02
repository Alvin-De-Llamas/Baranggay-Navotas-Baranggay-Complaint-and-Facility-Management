export default function HowItWorks() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="sec-head"><h3>How it works</h3></div>
        <div className="steps2">
          <div className="how">
            <h4>🏟️ Facility Reservation</h4>
            <ol>
              <li><span><b>Choose</b> a facility, date, time, and purpose</span></li>
              <li><span><b>Wait</b> for the barangay to approve or reject your request</span></li>
              <li><span><b>Pick up</b> on the scheduled date and return it after use</span></li>
            </ol>
          </div>
          <div className="how">
            <h4>📝 Complaint</h4>
            <ol>
              <li><span><b>Submit</b> the complaint form with a photo as proof</span></li>
              <li><span><b>Barangay evaluates</b> it and may dispatch a tanod</span></li>
              <li><span><b>Track</b> updates until your case is resolved</span></li>
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

