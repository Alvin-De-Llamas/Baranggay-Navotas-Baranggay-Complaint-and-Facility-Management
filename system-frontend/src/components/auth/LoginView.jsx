import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PasswordInput from "./PasswordInput";
import { api, session } from "../../services/api";

const ROLES = [["Resident", "🏠 Resident"], ["Admin", "🛡️ Admin"], ["Tanod", "👮 Tanod"]];
const HOME = { Resident: "/resident", Admin: "/admin", Tanod: "/tanod" };

export default function LoginView({ why, onRegister }) {
  const navigate = useNavigate();
  const [role, setRole] = useState("Resident");
  const [form, setForm] = useState({ email: "", password: "" });
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    if (e) e.preventDefault();

    const email = form.email.trim().toLowerCase();
    const password = form.password;
    const backendRole = role.toLowerCase();

    if (!email || !password) {
      setMsg("Please enter both email and password.");
      return;
    }

    setMsg("");
    setLoading(true);

    try {
      const data = await api("/auth/login", {
        method: "POST",
        body: { email, password, role: backendRole },
      });

      session.save(data);
      navigate(HOME[role]);

    } catch (error) {
      setMsg(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-split">
      <section className="login-left">
        <span className="badge">🛡️ Secure Portal</span>
        <h2>Welcome to<br /><em>Barangay Navotas</em></h2>
        <p>Sign in to reserve facilities, file complaints, and get updates from the barangay.</p>
        <ul className="feat">
          <li><span>🏟️</span>Reserve barangay facilities online</li>
          <li><span>📝</span>File complaints with photo proof</li>
          <li><span>🔔</span>Get updates on every request</li>
        </ul>
      </section>
      <section className="login-right">
        <div className="lcard">
          <h3>👤 Log In</h3>
          <p className="lsub">Enter your credentials to continue</p>
          {why && <div className="notice">{why}</div>}

          <form onSubmit={submit} noValidate>
            <span className="lbl">Login as</span>
            <div className="roles" style={{ "--i": ROLES.findIndex(([r]) => r === role) }}>
              {ROLES.map(([r, label]) => (
                <button key={r} type="button" className={r === role ? "on" : ""} onClick={() => { setRole(r); setMsg(""); }}>{label}</button>
              ))}
            </div>

            <label className="lbl" htmlFor="le">Email address</label>
            <input id="le" type="email" autoComplete="username" placeholder="your@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <label className="lbl" htmlFor="lp">Password</label>
            <PasswordInput id="lp" autoComplete="current-password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />

            <div className="opts">
              <label className="chk"><input type="checkbox" /> Remember me</label>
              <button type="button" className="lnk">Forgot password?</button>
            </div>
            <button type="submit" className={"lgo" + (loading ? " loading" : "")} disabled={loading}>
              {loading ? <><span className="spinr" /> Signing in…</> : `Log In as ${role}`}
            </button>
          </form>
          {msg && <div className="msg" role="status" style={{ display: "block" }}>{msg}</div>}
          <div className="lfoot">Don't have an account? <button type="button" className="lnk" onClick={onRegister}>Register here</button></div>
        </div>
      </section>
    </main>
  );
}