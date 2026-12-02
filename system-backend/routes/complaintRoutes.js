import { Router } from "express";
import { createComplaint, myComplaints, complaintPhoto } from "../controllers/complaintController.js";
import { requireRole } from "../middleware/auth.js";
import { uploadPhoto, withFile } from "../middleware/upload.js";

const router = Router();

router.post("/", requireRole("resident"), uploadPhoto, withFile(createComplaint)); // multipart/form-data, photo in "photo"
router.get("/mine", requireRole("resident"), myComplaints);
router.get("/:id/photo", complaintPhoto); // owner, admin, or the dispatched tanod

export default router;
