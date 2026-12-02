import multer from "multer";
import { HttpError } from "../utils/errors.js";

export const notFound = (_req, res) => res.status(404).json({ message: "Not found." });

// Every error in the app ends up here, so the frontend always gets the same JSON shape.
export function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message, errors: err.errors, code: err.code });
  }
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "The file is larger than 5 MB." : "Upload failed. Please try again.";
    return res.status(400).json({ message, errors: {} });
  }
  if (err.type === "entity.parse.failed") return res.status(400).json({ message: "Invalid request." });
  if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ message: "That record already exists." });

  console.error(err); // details stay in the server console, never sent to the browser
  res.status(500).json({ message: "Server error. Please try again." });
}
