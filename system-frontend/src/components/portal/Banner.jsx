import { useClock } from "../../hooks/useClock";

// Blue welcome banner at the top of each dashboard.
export default function Banner({ kick, title, sub, children }) {
  const { date, time } = useClock();
  return (
    <div className="banner">
      <div>
        <small className="kick">{kick}</small>
        <h1>{title}</h1>
        <p>{sub}</p>
        {children}
      </div>
      <div className="clock"><small>{date}</small><b>{time}</b></div>
    </div>
  );
}
