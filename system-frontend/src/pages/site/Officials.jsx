import PageHead from "../../components/site/PageHead";
import Photo from "../../components/site/Photo";
import OfficialCard from "../../components/site/OfficialCard";
import { captain, groups } from "../../data/officials";

export default function Officials() {
  return (
    <div className="page" id="officials">
      <PageHead title="Barangay Officials" subtitle="Elected leaders and staff serving Barangay Navotas, 2025–2028 term" />
      <section className="section">
        <div className="wrap">
          <div className="chair">
            <div className="photo"><Photo src={captain.img} alt={captain.name} /></div>
            <h3>{captain.name}</h3>
            <div className="role">{captain.role}</div>
            <p>{captain.about}</p>
          </div>
          {groups.map((g) => (
            <div key={g.title}>
              <h4 className="grp">{g.title}</h4>
              <div className="off-grid">
                {g.people.map((p) => <OfficialCard key={p.name} p={p} />)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
