// tabs = [[value, label], ...]
export default function Tabs({ tabs, value, onChange }) {
  return (
    <div className="tabs">
      {tabs.map(([v, label]) => (
        <button key={v} className={v === value ? "on" : ""} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  );
}
