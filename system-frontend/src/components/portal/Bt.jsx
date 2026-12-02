// Small action button for tables.  <Bt kind="okb">Approve</Bt>   kind: okb (green) | no (red) | ghost | "" (blue)
export default function Bt({ kind = "", onClick, children }) {
  return <button className={"bt sm " + kind} onClick={onClick}>{children}</button>;
}
