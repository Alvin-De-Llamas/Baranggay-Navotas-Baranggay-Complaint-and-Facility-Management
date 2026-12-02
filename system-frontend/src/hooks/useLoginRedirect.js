import { useNavigate } from "react-router-dom";

// Sends a visitor to the login page with a message, e.g. go("Log in to reserve the Covered Court.")
export function useLoginRedirect() {
  const navigate = useNavigate();
  return (why) => navigate("/login" + (why ? "?why=" + encodeURIComponent(why) : ""));
}
