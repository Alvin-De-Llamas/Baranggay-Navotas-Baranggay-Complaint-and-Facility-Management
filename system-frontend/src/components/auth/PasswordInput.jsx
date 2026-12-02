import { useState } from "react";

// Password field with a show/hide button.
export default function PasswordInput(props) {
  const [show, setShow] = useState(false);
  return (
    <div className="pw">
      <input {...props} type={show ? "text" : "password"} />
      <button type="button" className="eye" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow(!show)}>
        {show ? "\uD83D\uDE48" : "\uD83D\uDC41"}
      </button>
    </div>
  );
}
