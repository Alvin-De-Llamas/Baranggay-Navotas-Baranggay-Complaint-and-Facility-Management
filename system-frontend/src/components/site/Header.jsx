import { useState, useEffect } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";

const links = [
  ["/", "Home"],
  ["/about", "About"],
  ["/officials", "Barangay Officials"],
  ["/services", "Services"],
  ["/contact", "Contact Us"],
];

export default function Header() {
  const { pathname } = useLocation();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const sync = () => setSolid(window.scrollY > 60 || pathname !== "/");
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [pathname]);

  return (
    <header className={solid ? "solid" : ""}>
      <div className="site-title">The Official Website of Barangay Navotas</div>
      <nav>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "on" : "")}>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="auth">
        <Link className="lg" to="/login">Login</Link>
        <Link className="gs" to="/login?mode=register">Get Started</Link>
      </div>
    </header>
  );
}
