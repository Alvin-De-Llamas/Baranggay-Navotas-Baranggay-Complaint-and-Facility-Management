import PageHead from "../../components/site/PageHead";
import Photo from "../../components/site/Photo";

export default function About() {
  return (
    <div className="page" id="about">
      <PageHead title="About Barangay Navotas" subtitle="Our story, mission, and leadership" />
      <section className="section">
        <div className="wrap">
          <div className="about-grid">
            <div className="bldg-art" role="img" aria-label="Barangay hall">
              <Photo src="about.jpg" alt="Barangay hall" />
            </div>
            <div>
              <h3>Serving our community since 1975</h3>
              <p>The Barangay Hall stands at the heart of our community, where residents come for assistance and public service every working day.</p>
              <p>From a small village to a growing barangay, we keep improving how we serve residents, from managing shared facilities to responding quickly to community concerns.</p>
            </div>
          </div>
          <div className="mv">
            <div><h4>Mission</h4><p>To deliver fast, fair, and transparent public service, and keep our community safe and orderly.</p></div>
            <div><h4>Vision</h4><p>A united, safe, and progressive barangay where every resident is heard and served.</p></div>
          </div>
        </div>
      </section>
      <section className="section captain">
        <div className="wrap">
          <div className="cap-grid">
            <div>
              <div className="cap-photo"><Photo src="captain.jpg" alt="Juan D. Reyes" /><span>Captain's photo</span></div>
            </div>
            <div>
              <h2>The Captain's Corner</h2>
              <p>As I set my gaze to the future of our barangay, my mission is to build a community known for effective governance, responsive leadership, transparency, and accountability.</p>
              <p>Welcome to Barangay Navotas. We are proud to serve with dedication and integrity, maintaining peace and order for the benefit of all residents.</p>
              <div className="cap-name">Juan D. Reyes</div>
              <div className="cap-role">Barangay Captain, Brgy. Navotas</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
