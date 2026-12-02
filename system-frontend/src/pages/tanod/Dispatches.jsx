import { useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import Pill from "../../components/portal/Pill";
import Bt from "../../components/portal/Bt";
import Modal from "../../components/portal/Modal";
import KeyValue from "../../components/portal/KeyValue";
import { useToast } from "../../hooks/useToast";
import { nowT } from "../../utils/format";
import { api } from "../../services/api";

function PhotoLink({ dispatch }) {
  const [url, setUrl] = useState(null);
  const obj = useRef(null);
  useEffect(() => () => { if (obj.current) URL.revokeObjectURL(obj.current); }, []);
  if (!dispatch.hasPhoto) return <span className="mini">No photo</span>;
  const open = async () => {
    if (url) { window.open(url, "_blank", "noopener"); return; }
    const { blob } = await api(`/complaints/${dispatch.id}/photo`, { auth: true, raw: true });
    obj.current = URL.createObjectURL(blob);
    setUrl(obj.current);
    window.open(obj.current, "_blank", "noopener");
  };
  return <button className="lnk" onClick={open}>View photo</button>;
}

export default function Dispatches() {
  const { dis, accept, submitReport } = useOutletContext();
  const toast = useToast();
  const [reporting, setReporting] = useState(null);
  const [busy, setBusy] = useState(null);
  const current = reporting && dis.find((d) => d.id === reporting);

  const doAccept = async (d) => {
    setBusy(d.id);
    try { await accept(d.id); toast.success("Dispatch accepted", `${d.ref} - the admin was notified`); }
    catch (e) { toast.error("Action failed", e.message); }
    finally { setBusy(null); }
  };

  return (
    <section className="view">
      <div className="box" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: "1.4rem", marginBottom: 4 }}>Dispatches</h2>
        <p className="sub">Accept a dispatch, respond to the incident, then submit your report to the admin.</p>
      </div>
      <div className="cards2">
        {dis.length === 0 && <div className="box"><div className="empty">Nothing here.</div></div>}
        {dis.map((d) => (
          <div className="box" key={d.id}>
            <div className="rh"><div><b>{d.ref}</b> - {d.cat}</div><Pill status={d.status} /></div>
            <KeyValue rows={[["House", d.house], ["Concern", d.desc], ["Dispatched", d.from], ["Photo", <PhotoLink key="p" dispatch={d} />]]} />
            <div className="acts">
              {d.status === "New" && <Bt kind="okb" onClick={() => doAccept(d)}>{busy === d.id ? "Accepting..." : "Accept dispatch"}</Bt>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
