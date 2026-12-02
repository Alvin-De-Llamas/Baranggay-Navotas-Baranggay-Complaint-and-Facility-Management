import { useState } from "react";
import DataTable from "../../components/portal/DataTable";
import Pill from "../../components/portal/Pill";
import RequestPreview from "./RequestPreview";

export default function RequestTable({ rows, enablePreview = false }) {
  const [selected, setSelected] = useState(null);

  const canPreview = (r) => enablePreview && !!r.raw;
  const open = (r) => { if (canPreview(r)) setSelected(r); };
  const onKey = (e, r) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open(r);
    }
  };

  return (
    <>
      <DataTable heads={["Reference", "Type", "Details", "Filed", "Status"]}>
        {rows.map((r) => (
          <tr
            key={r.ref}
            className={canPreview(r) ? "clickable" : undefined}
            onClick={() => open(r)}
            onKeyDown={(e) => onKey(e, r)}
            tabIndex={canPreview(r) ? 0 : undefined}
            role={canPreview(r) ? "button" : undefined}
            aria-label={canPreview(r) ? `Preview ${r.ref}` : undefined}
          >
            <td>{r.ref}</td><td>{r.type}</td><td>{r.what}</td><td>{r.date}</td><td><Pill status={r.status} /></td>
          </tr>
        ))}
      </DataTable>
      {selected && <RequestPreview row={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
