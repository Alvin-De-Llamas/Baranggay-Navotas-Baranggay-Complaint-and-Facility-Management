import { useCallback, useEffect, useRef, useState } from "react";

// Pop-up window. Closes with Esc, the × button, or by clicking outside. Animates out, locks page scroll
// and returns keyboard focus to where it was.
export default function Modal({ onClose, children, className = "" }) {
  const box = useRef(null);
  const [closing, setClosing] = useState(false);

  const close = useCallback(() => {
    setClosing(true);
    setTimeout(onClose, 180);
  }, [onClose]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close]);

  useEffect(() => {
    const before = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const first = box.current?.querySelector("select,input,textarea");
    (first || box.current)?.focus({ preventScroll: true });
    if (box.current) box.current.scrollTop = 0;
    return () => {
      document.body.style.overflow = overflow;
      before?.focus?.({ preventScroll: true });
    };
  }, []);

  return (
    <div className={"ov" + (closing ? " closing" : "")} role="dialog" aria-modal="true" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className={"md" + (className ? " " + className : "")} ref={box} tabIndex={-1}>
        <button className="md-x" aria-label="Close" onClick={close}>×</button>
        {children}
      </div>
    </div>
  );
}