// Red box with a list of problems. Shows nothing when the list is empty.
export default function FormErrors({ list }) {
  if (!list.length) return null;
  return (
    <div className="err" role="alert">
      <ul>{list.map((t) => <li key={t}>{t}</li>)}</ul>
    </div>
  );
}
