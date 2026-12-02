import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import LoginView from "../components/auth/LoginView";
import RegisterView from "../components/auth/RegisterView";
import { LOGO } from "../data/authAssets";
import { useSpotlight, useRipple } from "../hooks/useEffects";
import { refNo } from "../utils/format";

// /login  and  /login?mode=register  and  /login?why=Some message
export default function AuthPage() {
  const [params] = useSearchParams();
  const [view, setView] = useState(params.get("mode") === "register" ? "register" : "login");
  const [why, setWhy] = useState(params.get("why") || "");
  const [pending, setPending] = useState(null); // just registered, waiting for admin
  const regCount = useRef(0);

  useSpotlight(".lcard,.rcard");
  useRipple(".lgo,.btn");

  useEffect(() => {
    document.title = (view === "register" ? "Create Account" : "Log In") + " — Barangay Navotas";
    window.scrollTo(0, 0);
  }, [view]);

  const openLogin = () => { setWhy(""); setView("login"); };

  const registered = (email) => {
    const ref = refNo("REG", ++regCount.current);
    setPending({ email, ref });
    return ref;
  };

  return (
    <div className="auth-pg">
      <header className="bar">
        <Link className="brand" to="/">
          <img alt="" src={LOGO} />
          <span><b>Barangay Navotas</b><small>Facility Reservation and Complaint System</small></span>
        </Link>
        <Link className="back" to="/">← Back to website</Link>
      </header>

      <div key={view} className="view-swap">
        {view === "login" ? (
          <LoginView why={why} pending={pending} onRegister={() => setView("register")} />
        ) : (
          <RegisterView onRegistered={registered} onLogin={openLogin} />
        )}
      </div>
    </div>
  );
}
