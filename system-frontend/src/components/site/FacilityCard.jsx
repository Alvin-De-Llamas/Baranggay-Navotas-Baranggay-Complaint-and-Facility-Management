import Photo from "./Photo";
import { useLoginRedirect } from "../../hooks/useLoginRedirect";

export default function FacilityCard({ f, desc, style }) {
  const goLogin = useLoginRedirect();

  return (
    <div className="fac" style={style}>
      <div className="img"><Photo src={f.img} alt={f.name} />{f.icon}</div>
      <div className="b">
        <h4>{f.name}</h4>
        <p>{desc}</p>
        <div className="row">
          <span className={`pill ${f.status === "avail" ? "ok" : "no"}`}>{f.label}</span>
          <button className="btn sm" onClick={() => goLogin(f.login)}>Reserve</button>
        </div>
      </div>
    </div>
  );
}
