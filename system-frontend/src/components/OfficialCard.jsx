import Photo from "./Photo";

export default function OfficialCard({ p }) {
  return (
    <div className="off">
      <div className="ph"><Photo src={p.img} alt={p.name} /></div>
      <h4>{p.name}</h4>
      <div className="role">{p.role}</div>
      <div className="sub">{p.sub}</div>
    </div>
  );
}


