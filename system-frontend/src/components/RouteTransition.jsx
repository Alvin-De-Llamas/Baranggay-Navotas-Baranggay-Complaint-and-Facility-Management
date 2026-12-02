import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useToast } from "../hooks/useToast";
import { LOGO } from "../data/authAssets";
import { session } from "../services/api";

// Which part of the app a URL belongs to. Moving between parts plays the curtain animation.
const sectionOf = (p) => (/^\/(resident|admin|tanod)(\/|$)/.test(p) ? "portal" : p === "/login" ? "auth" : "site");
const COVER = 800;  // curtain closing
const REVEAL = 850; // curtain opening

const KINDS = {
  splash: { logo: true, title: "Barangay Navotas", sub: "Loading…", hold: 600 },
  login: { icon: "🔐", title: "Secure Login", sub: "Opening the sign-in page…", hold: 350 },
  portal: { icon: "✨", title: "Welcome back", sub: "Signing you in…", hold: 1000 },
  logout: { icon: "👋", title: "Logging out", sub: "Securing your session…", hold: 850 },
  site: { icon: "🏛️", title: "Barangay Navotas", sub: "Back to the website…", hold: 350 },
};

function Curtain({ phase, kind }) {
  if (phase === "idle" || !kind) return null;
  return (
    <div className={`curtain ${phase}`} style={{ "--hold": kind.hold + "ms" }} aria-hidden="true">
      <div className="ct-bars">{[0, 1, 2, 3, 4].map((i) => <i key={i} style={{ "--i": i }} />)}</div>
      <div className="ct-msg">
        <div className="ct-ring">{kind.logo ? <img alt="" src={LOGO} /> : <span>{kind.icon}</span>}</div>
        <h3>{kind.title}</h3>
        <p>{kind.sub}</p>
        <div className="ct-load"><i /></div>
      </div>
    </div>
  );
}

// Keeps the old page on screen while a curtain closes, swaps the page, then opens the curtain.
// Also shows the "Welcome back" / "Logged out" notifications. children = (location) => <Routes .../>
export default function RouteTransition({ children }) {
  const location = useLocation();
  const toast = useToast();
  const [shown, setShown] = useState(location);
  const [phase, setPhase] = useState("hold");
  const [kind, setKind] = useState(KINDS.splash);
  const latest = useRef(location);
  const busy = useRef(true);
  const timers = useRef([]);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const finish = () => {
    setPhase("idle");
    busy.current = false;
    setShown(latest.current);
  };

  // first visit: short splash screen
  useEffect(() => {
    later(() => setPhase("reveal"), KINDS.splash.hold);
    later(finish, KINDS.splash.hold + REVEAL);
    return () => { timers.current.forEach(clearTimeout); timers.current = []; busy.current = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    latest.current = location;
    if (location.key === shown.key) return;
    const from = sectionOf(shown.pathname);
    const to = sectionOf(location.pathname);

    if (from === to) { setShown(location); return; } // same area: pages animate themselves
    if (busy.current) return; // a curtain is already running, it will pick up the newest page

    busy.current = true;
    const name = to === "auth" ? (from === "portal" ? "logout" : "login") : to === "portal" ? "portal" : "site";
    const k = KINDS[name];
    setKind(k);
    setPhase("cover");
    later(() => { setShown(latest.current); window.scrollTo(0, 0); setPhase("hold"); }, COVER);
    later(() => setPhase("reveal"), COVER + k.hold);
    later(() => {
      if (name === "logout") toast.success("Logged out successfully", "Your session ended safely. See you again soon! 👋");
      if (name === "portal") {
        const isAdmin = session.user?.role === "admin";
        toast.success(isAdmin ? "Welcome Admin" : `Welcome back, ${session.firstName || "there"}!`, "You are now signed in to the barangay portal.");
      }
    }, COVER + k.hold + 300);
    later(finish, COVER + k.hold + REVEAL);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, shown]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  return (
    <>
      {children(shown)}
      <Curtain phase={phase} kind={kind} />
    </>
  );
}

