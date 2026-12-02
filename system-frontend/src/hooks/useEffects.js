import { useEffect } from "react";

const REVEAL =
  ".sec-head,.how,.fac,.ann,.off,.mv div,.c-card,.svc-block,.chair,.grp,.bldg-art,.cap-grid>*,.about-grid>*";
const SPOT = ".how,.fac,.ann,.off,.mv div,.c-card,.svc-block";

// Fade-up on scroll. Runs again every time the page changes.
export function useReveal(page) {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    document.querySelectorAll(REVEAL).forEach((el) => {
      const sib = [...el.parentElement.children].filter((c) => c.matches(REVEAL));
      el.style.setProperty("--d", Math.min(sib.indexOf(el), 7) * 0.09 + "s");
      el.classList.add("rv");
      io.observe(el);
    });
    return () => io.disconnect();
  }, [page]);
}

// Gold glow that follows the mouse over cards.
export function useSpotlight() {
  useEffect(() => {
    const move = (e) => {
      const el = e.target.closest?.(SPOT);
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", e.clientX - r.left + "px");
      el.style.setProperty("--my", e.clientY - r.top + "px");
    };
    document.addEventListener("pointermove", move);
    return () => document.removeEventListener("pointermove", move);
  }, []);
}

// Ripple on buttons.
export function useRipple() {
  useEffect(() => {
    const rm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const click = (e) => {
      const b = e.target.closest?.(".btn,.auth .gs");
      if (!b || rm) return;
      const r = b.getBoundingClientRect();
      const d = Math.max(r.width, r.height);
      const s = document.createElement("span");
      s.className = "rip";
      s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
      b.appendChild(s);
      setTimeout(() => s.remove(), 650);
    };
    document.addEventListener("click", click);
    return () => document.removeEventListener("click", click);
  }, []);
}
