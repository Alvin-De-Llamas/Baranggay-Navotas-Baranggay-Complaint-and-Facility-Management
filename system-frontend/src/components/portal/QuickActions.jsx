import { useNavigate } from "react-router-dom";

// items = [{ to, icon, title, text, cta }]
export default function QuickActions({ items }) {
  const navigate = useNavigate();
  return (
    <div className="qa">
      {items.map((q, i) => (
        <button key={q.to} className="qc" style={{ "--d": 0.1 + i * 0.08 + "s" }} onClick={() => { navigate(q.to); window.scrollTo(0, 0); }}>
          <div className="top2"><div className="ic">{q.icon}</div><h3>{q.title}</h3></div>
          <p>{q.text}</p>
          <span>{q.cta}</span>
        </button>
      ))}
    </div>
  );
}
