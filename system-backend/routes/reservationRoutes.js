import { Router } from "express";
import { createReservation, myReservations, getReservation } from "../controllers/reservationController.js";
import { requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/", requireRole("resident"), createReservation);
router.get("/mine", requireRole("resident"), myReservations);
router.get("/:id", getReservation); // owner or admin

export default router;
