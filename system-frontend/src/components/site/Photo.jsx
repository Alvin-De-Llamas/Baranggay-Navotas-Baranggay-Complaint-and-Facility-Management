import { useState } from "react";

// Shows an image from /public. If the file is missing, shows nothing
// so the placeholder behind it stays visible.
export default function Photo({ src, alt }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return <img src={`/${src}`} alt={alt} onError={() => setOk(false)} />;
}
