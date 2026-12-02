import { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import FormErrors from "../../components/portal/FormErrors";
import { useToast } from "../../hooks/useToast";
import { COMPLAINT_CATEGORIES } from "../../data/residentData";
import { api } from "../../services/api";

export default function Complaint() {
  const { refresh } = useOutletContext();
  const toast = useToast();
  const fileInput = useRef(null);
  const [form, setForm] = useState({ category: COMPLAINT_CATEGORIES[0], house: "", description: "" });
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState([]);
  const [done, setDone] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const pick = (e) => {
    const f = e.target.files[0];
    setPhoto(null);
    if (!f) return;
    if (!f.type.startsWith("image/")) { setErrors(["Upload an image file (JPG, PNG, or WEBP)."]); e.target.value = ""; return; }
    if (f.size > 5 * 1048576) { setErrors(["The photo is larger than 5 MB."]); e.target.value = ""; return; }
    setErrors([]);
    setPhoto({ file: f, url: URL.createObjectURL(f) });
  };

  const submit = async () => {
    const list = [];
    if (!form.category) list.push("Choose a category.");
    if (!form.house.trim()) list.push("Enter the house number.");
    if (form.description.trim().length < 10) list.push("Describe what happened (at least 10 characters).");
    if (!photo?.file) list.push("Attach a photo as proof.");
    setErrors(list);
    setDone("");
    if (list.length) return;

    const fd = new FormData();
    fd.append("category", form.category);
    fd.append("house", form.house.trim());
    fd.append("description", form.description.trim());
    fd.append("photo", photo.file);

    setLoading(true);
    try {
      const data = await api("/complaints", { method: "POST", auth: true, body: fd });
      setForm({ category: COMPLAINT_CATEGORIES[0], house: "", description: "" });
      setPhoto(null);
      if (fileInput.current) fileInput.current.value = "";
      setDone(`Complaint submitted. Your reference number is ${data.reference}. The barangay will evaluate it.`);
      toast.success("Complaint submitted", `${data.reference} - Sent for evaluation`);
      await refresh?.({ silent: true });
    } catch (err) {
      const vals = err.errors && typeof err.errors === "object" ? Object.values(err.errors).filter(Boolean) : [];
      setErrors(vals.length ? vals : [err.message]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="view">
      <div className="split">
        <div className="box fm">
          <h2>File a Complaint</h2>
          <p className="sub">Describe the concern and attach a photo as proof. The barangay will evaluate it and may send a tanod.</p>
          <label htmlFor="cc">Category</label>
          <select id="cc" value={form.category} onChange={set("category")}>
            {COMPLAINT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <label htmlFor="cl">House number</label>
          <input id="cl" placeholder="e.g. 12, or Blk 3 Lot 5" autoComplete="off" value={form.house} onChange={set("house")} />
          <label htmlFor="cd2">What happened?</label>
          <textarea id="cd2" rows="4" placeholder="Describe the concern" value={form.description} onChange={set("description")} />
          <label>Photo proof</label>
          <input type="file" id="cf" className="sr" accept="image/*" ref={fileInput} onChange={pick} />
          <label className="drop" htmlFor="cf" style={{ marginTop: 0 }}>
            <span style={{ fontSize: "1.5rem" }}>+</span><b>Click to upload a photo</b><small>JPG, PNG, or WEBP - max 5 MB</small>
          </label>
          <div className="prev">
            {photo && (<><img src={photo.url} alt="Photo preview" /><span>{photo.file.name}</span></>)}
          </div>
          <FormErrors list={errors} />
          <button className="go" onClick={submit} disabled={loading}>{loading ? "Submitting..." : "Submit complaint"}</button>
          {done && <div className="ok" role="status">{done}</div>}
        </div>
        <aside className="box side">
          <h3>What happens next</h3>
          <ol className="stp">
            <li>The barangay evaluates your complaint</li>
            <li>A tanod may be dispatched</li>
            <li>You get a notification when it is resolved</li>
          </ol>
          <div className="tip">A clear photo helps the barangay act faster.</div>
        </aside>
      </div>
    </section>
  );
}