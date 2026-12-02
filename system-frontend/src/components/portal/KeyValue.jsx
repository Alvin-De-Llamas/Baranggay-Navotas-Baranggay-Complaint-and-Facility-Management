import { Fragment } from "react";

// Label/value list used inside pop-ups and report cards.  rows = [["Name", "Juan"], ...]
export default function KeyValue({ rows }) {
  return (
    <div className="kv">
      {rows.map(([k, v]) => (
        <Fragment key={k}><b>{k}</b><span>{v}</span></Fragment>
      ))}
    </div>
  );
}
