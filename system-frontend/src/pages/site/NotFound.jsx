import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="page">
      <section className="section">
        <div className="wrap" style={{ textAlign: "center" }}>
          <h3 style={{ fontSize: "1.8rem", marginBottom: 12 }}>Page not found</h3>
          <p style={{ color: "var(--mut)", marginBottom: 20 }}>The page you are looking for does not exist.</p>
          <Link className="btn" to="/" style={{ textDecoration: "none", display: "inline-block" }}>Go to home</Link>
        </div>
      </section>
    </div>
  );
}
