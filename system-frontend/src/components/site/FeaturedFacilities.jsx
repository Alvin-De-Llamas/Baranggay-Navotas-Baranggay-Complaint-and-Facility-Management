import { useNavigate } from "react-router-dom";
import FacilityCard from "./FacilityCard";
import { facilities } from "../../data/facilities";

export default function FeaturedFacilities() {
  const navigate = useNavigate();
  return (
    <section className="section band">
      <div className="wrap">
        <div className="sec-head">
          <h3>Available facilities</h3>
          <button className="sec-link" onClick={() => navigate("/services")}>See all and availability →</button>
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
