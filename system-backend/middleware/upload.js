import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import multer from "multer";
import { HttpError } from "../utils/errors.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "uploads");
export const ID_DIR = path.join(ROOT, "ids");
export const PHOTO_DIR = path.join(ROOT, "complaints");
export const UPLOAD_DIRS = [ID_DIR, PHOTO_DIR];

const JPG = "image/jpeg", PNG = "image/png", WEBP = "image/webp", PDF = "application/pdf";
const EXT = { [JPG]: ".jpg", [PNG]: ".png", [WEBP]: ".webp", [PDF]: ".pdf" };

// The first bytes of a real file. Checking them stops someone from renaming a .exe to .jpg.
const MAGIC = {
  [JPG]: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  [PNG]: (b) => b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])),
  [WEBP]: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
  [PDF]: (b) => b.subarray(0, 4).toString() === "%PDF",
};

function make(dir, types, field) {
  return multer({
    storage: multer.diskStorage({
      destination: dir,
      // random name: the name the user sent is never used
      filename: (_req, file, cb) => cb(null, crypto.randomBytes(16).toString("hex") + EXT[file.mimetype]),
    }),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, cb) =>
      types.includes(file.mimetype)
        ? cb(null, true)
        : cb(new HttpError(400, types.includes(PDF) ? "Upload a JPG, PNG or WEBP image, or a PDF." : "Upload a JPG, PNG or WEBP image.")),
  }).single(field);
}

export const uploadId = make(ID_DIR, [JPG, PNG, WEBP, PDF], "idFile");
export const uploadPhoto = make(PHOTO_DIR, [JPG, PNG, WEBP], "photo");

export const removeFile = (file) => file && fs.unlink(file.path, () => {});

function checkMagic(file) {
  if (!file) return;
  const buf = Buffer.alloc(12);
  const fd = fs.openSync(file.path, "r");
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  if (!MAGIC[file.mimetype]?.(buf)) throw new HttpError(400, "That file is not a valid image or PDF.");
}

// Wraps a controller that handles an upload: checks the file, and deletes it again if anything fails.
export const withFile = (fn) => async (req, res, next) => {
  try {
    checkMagic(req.file);
    await fn(req, res);
  } catch (e) {
    removeFile(req.file);
    next(e);
  }
};

// Safe path inside an upload folder (strips any folders from the saved name).
export const safePath = (dir, name) => path.join(dir, path.basename(String(name)));
