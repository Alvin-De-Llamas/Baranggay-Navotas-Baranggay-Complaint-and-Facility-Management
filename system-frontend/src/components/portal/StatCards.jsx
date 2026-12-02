import { useEffect, useState } from "react";

function CountUp({ to }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
      const id = requestAnimationFrame(() => setN(to));
      return () => cancelAnimationFrame(id);
    }
    let raf;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min((t - t0) / 800, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{n}</>;
}

// items = [[icon, number, label], ...]
export default function StatCards({ items }) {
  return (
    <div className="stats">
      {items.map(([icon, n, label], i) => (
        <div className="st" key={label} style={{ "--d": 0.1 + i * 0.08 + "s" }}>
          <span>{icon}</span>
          <div><b><CountUp to={n} /></b><small>{label}</small></div>
        </div>
      ))}
    </div>
  );
}
