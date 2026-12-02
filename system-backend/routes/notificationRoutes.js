import { Router } from "express";
import { list, read, readAll } from "../controllers/notificationController.js";

const router = Router();

router.get("/", list);
router.patch("/read-all", readAll);
router.patch("/:id/read", read);

export default router;
