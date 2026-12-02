import { useState, useEffect } from "react";

const links = [
  ["home", "Home"],
  ["about", "About"],
  ["officials", "Barangay Officials"],
  ["services", "Services"],
  ["contact", "Contact Us"],
];

export default function Header({ page, onNavigate }) {
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const sync = () => setSolid(window.scrollY > 60 || page !== "home");
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [page]);

  return (
    <header className={solid ? "solid" : ""}>
      <div className="site-title">The Official Website of Barangay Navotas</div>
      <nav>
        {links.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className={page === id ? "on" : ""}
            onClick={(e) => { e.preventDefault(); onNavigate(id); }}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="auth">
        <a className="lg" href="/login">Login</a>
        <a className="gs" href="/login?mode=register">Get Started</a>
      </div>
    </header>
  );
}