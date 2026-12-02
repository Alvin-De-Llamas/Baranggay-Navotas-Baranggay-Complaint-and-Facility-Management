import { useState } from "react";
import { Link } from "react-router-dom";
import PasswordInput from "./PasswordInput";
import IdUpload from "./IdUpload";
import { api } from "../../services/api";

const EMPTY = { name: "", email: "", birth: "", contact: "", address: "", pw: "", pw2: "" };

export default function RegisterView({ onLogin }) {
  const [form, setForm] = useState(EMPTY);
  const [idFile, setIdFile] = useState(null);
  const [agree, setAgree] = useState(false);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    const v = (k) => form[k].trim();
    const list = [];
    if (!v("name")) list.push("Enter your full name.");
    if (!/^\S+@\S+\.\S+$/.test(v("email"))) list.push("Enter a valid email address.");
    if (!v("birth")) list.push("Select your birthdate.");
    if (!/^(09|\+639)\d{9}$/.test(v("contact").replace(/[\s-]/g, ""))) list.push("Enter a valid mobile number, for example 09123456789.");
    if (!v("address")) list.push("Enter your address in Barangay Navotas.");
    if (form.pw.length < 8) list.push("Password must be at least 8 characters.");
    if (form.pw !== form.pw2) list.push("Passwords do not match.");
    if (!idFile) list.push("Upload a photo or PDF of your National ID.");
    if (!agree) list.push("Agree to the Terms and Privacy Policy.");
    
    setErrors(list);
    if (list.length) return;

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("name", v("name"));
      formData.append("email", v("email").toLowerCase());
      formData.append("birth", v("birth"));
      formData.append("contact", v("contact"));
      formData.append("address", v("address"));
      formData.append("password", form.pw);
      formData.append("idFile", idFile); // Ito yung ID file

      const data = await api("/auth/register", { method: "POST", body: formData });

      setDone([
        ["Reference", data.reference],
        ["Name", data.name],
        ["Email", data.email],
        ["Status", data.status],
        ["Submitted", data.submittedAt],
      ]);
      window.scrollTo(0, 0);

    } catch (error) {
      setErrors(error.errors && Object.keys(error.errors).length ? Object.values(error.errors) : [error.message]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="reg-split">
      <section className="reg-form-side">
        <div className="rcard">
          {!done ? (
            <div>
              <h3>Create a Resident Account</h3>
              <p className="lsub">For residents of Barangay Navotas only. The barangay admin checks your National ID before your account is activated.</p>
              <div className="steps3"><span><b>1</b> Fill out form</span><span><b>2</b> Upload National ID</span><span><b>3</b> Admin verifies</span></div>

              <label className="lbl" htmlFor="rn">Full name *</label>
              <input id="rn" autoComplete="name" placeholder="Juan Dela Cruz" value={form.name} onChange={set("name")} />
              <div className="grid2">
                <div><label className="lbl" htmlFor="re">Email *</label><input id="re" type="email" autoComplete="email" placeholder="your@email.com" value={form.email} onChange={set("email")} /></div>
                <div><label className="lbl" htmlFor="rb">Birthdate *</label><input id="rb" type="date" value={form.birth} onChange={set("birth")} /></div>
                <div><label className="lbl" htmlFor="rc">Contact *</label><input id="rc" autoComplete="tel" placeholder="09123456789" value={form.contact} onChange={set("contact")} /></div>
                <div><label className="lbl" htmlFor="ra">Address *</label><input id="ra" autoComplete="street-address" placeholder="House #, Street, Navotas" value={form.address} onChange={set("address")} /></div>
                <div><label className="lbl" htmlFor="rp">Password *</label><PasswordInput id="rp" autoComplete="new-password" placeholder="••••••••" value={form.pw} onChange={set("pw")} /></div>
                <div><label className="lbl" htmlFor="rp2">Confirm *</label><PasswordInput id="rp2" autoComplete="new-password" placeholder="••••••••" value={form.pw2} onChange={set("pw2")} /></div>
              </div>
              <div className="hint2">Min. 8 characters</div>

              <span className="lbl">National ID (proof you live in Barangay Navotas) *</span>
              <IdUpload file={idFile} onChange={setIdFile} onError={(m) => setErrors(m ? [m] : [])} />

              <label className="agree">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>I agree to the <button type="button" className="lnk">Terms</button> and <button type="button" className="lnk">Privacy Policy</button>. My ID is used only to verify my residency.</span>
              </label>

              {errors.length > 0 && (
                <div className="errbox" role="alert"><ul>{errors.map((t) => <li key={t}>{t}</li>)}</ul></div>
              )}
              <button type="button" className="lgo" onClick={submit} disabled={loading}>
                {loading ? "Submitting…" : "Register as Resident"}
              </button>
              <div className="lfoot">Already have an account? <button type="button" className="lnk" onClick={onLogin}>Log in</button></div>
            </div>
          ) : (
            <div className="done">
              <div className="done-ic">⏳</div>
              <h3>Registration submitted</h3>
              <p style={{ margin: "8px 0" }}><span className="pill pend">Pending verification</span></p>
              <p className="lsub">The barangay admin will check your National ID to confirm that you live in Barangay Navotas. You can log in once your account is approved.</p>
              <div className="sumry">
                {done.map(([k, val]) => <div className="c-line" key={k}><span>{k}</span><b>{val}</b></div>)}
              </div>
              <div className="done-btns">
                <Link className="btn" to="/">Back to Home</Link>
                <button type="button" className="btn ghost" onClick={onLogin}>Go to Log In</button>
              </div>
            </div>
          )}
        </div>
      </section>
      <section className="reg-text">
        <span className="badge">👤 New Account</span>
        <h2>Join <em>Barangay Navotas</em></h2>
        <p>Register to reserve facilities and file complaints. Open to verified residents of Barangay Navotas.</p>
        <ul className="feat">
          <li><span>🪪</span>Verify with your National ID</li>
          <li><span>⏳</span>Admin reviews your registration</li>
          <li><span>✅</span>Start using the portal once approved</li>
        </ul>
      </section>
    </main>
  );
}