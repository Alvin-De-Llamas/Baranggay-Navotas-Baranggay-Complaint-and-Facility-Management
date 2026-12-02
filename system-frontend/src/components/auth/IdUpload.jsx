import { useEffect, useRef, useState } from "react";

const fmtSize = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");

// National ID upload box (click or drag and drop).
// file = chosen File or null.  onChange(file)  onError(message)
export default function IdUpload({ file, onChange, onError }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [preview, setPreview] = useState("");

  // make a preview link for image files
  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const accept = (f) => {
    if (!f) return;
    if (!(f.type.startsWith("image/") || f.type === "application/pdf")) {
      onError("Upload a JPG, PNG, or PDF file.");
      onChange(null);
      if (input.current) input.current.value = "";
      return;
    }
    if (f.size > 5 * 1048576) {
      onError("The file is larger than 5 MB. Choose a smaller photo or PDF.");
      onChange(null);
      if (input.current) input.current.value = "";
      return;
    }
    onError("");
    onChange(f);
  };

  return (
    <>
      <input type="file" id="idf" className="sr" accept="image/*,application/pdf" ref={input} onChange={(e) => accept(e.target.files[0])} />
      <label
        className={"drop" + (over ? " over" : "")}
        htmlFor="idf"
        onDragEnter={(e) => { e.preventDefault(); setOver(true); }}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={(e) => { e.preventDefault(); setOver(false); }}
        onDrop={(e) => { e.preventDefault(); setOver(false); accept(e.dataTransfer.files[0]); }}
      >
        <span className="dic">🪪</span>
        <b>Click to upload your National ID</b>
        <small>JPG, PNG or PDF · max 5 MB · your address must be in Barangay Navotas</small>
      </label>
      <div className="idprev">
        {file && (<>
          {preview && <img src={preview} alt="National ID preview" />}
          <span>{file.name + " · " + fmtSize(file.size)}</span>
        </>)}
      </div>
    </>
  );
}
