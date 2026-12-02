import { Router } from "express";
import { register, login, me } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { uploadId, withFile } from "../middleware/upload.js";

const router = Router();

router.post("/register", uploadId, withFile(register)); // multipart/form-data with the National ID file in "idFile"
router.post("/login", login);
router.get("/me", requireAuth, me);

export default router;
