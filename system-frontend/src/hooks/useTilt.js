import { useEffect } from "react";

// 3D tilt that follows the mouse over cards. useTilt(".st,.qc", 8)
export function useTilt(selector, max = 8) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion:reduce)").matches || matchMedia("(hover:none)").matches) return;
    let cur = null;
    const reset = () => {
      if (!cur) return;
      cur.style.setProperty("--rx", "0deg");
      cur.style.setProperty("--ry", "0deg");
      cur = null;
    };
    const move = (e) => {
      const el = e.target.closest?.(selector);
      if (el !== cur) reset();
      if (!el) return;
      cur = el;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * max + "deg");
      el.style.setProperty("--rx", -((e.clientY - r.top) / r.height - 0.5) * max + "deg");
    };
    document.addEventListener("pointermove", move);
    return () => { document.removeEventListener("pointermove", move); reset(); };
  }, [selector, max]);
}
