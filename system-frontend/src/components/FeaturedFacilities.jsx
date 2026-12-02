import FacilityCard from "./FacilityCard";
import { facilities } from "../data/facilities";

export default function FeaturedFacilities({ onNavigate }) {
  return (
    <section className="section band">
      <div className="wrap">
        <div className="sec-head">
          <h3>Available facilities</h3>
          <button className="sec-link" onClick={() => onNavigate("services")}>See all and availability →</button>
        </div>
        <div className="fac-grid">
          {facilities.filter((f) => f.home).map((f) => (
            <FacilityCard key={f.id} f={f} desc={f.homeDesc} />
          ))}
        </div>
      </div>
    </section>
  );
}

