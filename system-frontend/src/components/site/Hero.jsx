import { useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";

const TITLE = "BARANGAY NAVOTAS";

export default function Hero() {
  const bg = useRef(null);
  const rm = useMemo(() => matchMedia("(prefers-reduced-motion:reduce)").matches, []);

  // random floating dots
  const dots = useMemo(
    () => Array.from({ length: 26 }, () => ({
      left: Math.random() * 100 + "%",
      size: 2 + Math.random() * 4,
      dur: 9 + Math.random() * 12,
      delay: -Math.random() * 20,
    })),
    []
  );

  // parallax on the background
  useEffect(() => {
    if (rm) return;
    const onScroll = () => {
      if (bg.current && window.scrollY < window.innerHeight * 1.2)
        bg.current.style.transform = `translateY(${window.scrollY * 0.2}px)`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [rm]);

  return (
    <section className="hero">
      <div className="hero-bg" ref={bg} />
      {!rm && (<><i className="orb o1" /><i className="orb o2" /><i className="orb o3" /></>)}
      <div className="hero-shade" />
      {!rm && (
        <div className="pts">
          {dots.map((d, i) => (
            <i key={i} style={{ left: d.left, width: d.size, height: d.size, animationDuration: d.dur + "s", animationDelay: d.delay + "s" }} />
          ))}
        </div>
      )}
      <div className="hero-in">
        <div className="eyebrow">WELCOME TO</div>
        <h2>
          {TITLE.split(" ").map((w, i) => (
            <span key={w}>
              <span className="w" style={{ "--i": i }}>{w}</span>{" "}
            </span>
          ))}
        </h2>
        <p>Serving our community with integrity</p>
        <div className="hero-cta">
          <Link className="hero-btn solid" to="/login?mode=register">Get Started <span>→</span></Link>
          <Link className="hero-btn glass" to="/services">Explore Services</Link>
        </div>
      </div>
    </section>
  );
}
