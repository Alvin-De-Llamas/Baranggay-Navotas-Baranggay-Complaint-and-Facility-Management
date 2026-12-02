import { Router } from "express";
import authRoutes from "./authRoutes.js";
import reservationRoutes from "./reservationRoutes.js";
import complaintRoutes from "./complaintRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import adminRoutes from "./adminRoutes.js";
import tanodRoutes from "./tanodRoutes.js";
import { listFacilities, listAnnouncements } from "../controllers/publicController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// open to everyone (the public website)
router.get("/facilities", listFacilities);
router.get("/announcements", listAnnouncements);
router.use("/auth", authRoutes);

// need a login
router.use("/reservations", requireAuth, reservationRoutes);
router.use("/complaints", requireAuth, complaintRoutes);
router.use("/notifications", requireAuth, notificationRoutes);

// need a login AND the right role
router.use("/admin", requireAuth, requireRole("admin"), adminRoutes);
router.use("/tanod", requireAuth, requireRole("tanod"), tanodRoutes);

export default router;
