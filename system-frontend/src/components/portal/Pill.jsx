// <Pill status="Picked up" />  (the class name is the status without spaces)
export default function Pill({ status }) {
  return <span className={"pill " + status.replace(/\s+/g, "")}>{status}</span>;
}
