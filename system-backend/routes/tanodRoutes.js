import { Router } from "express";
import * as c from "../controllers/tanodController.js";

const router = Router();

router.get("/dispatches", c.dispatches);
router.patch("/dispatches/:id/accept", c.accept);
router.post("/dispatches/:id/report", c.report); // { arrivalTime, outcome, findings, action }
router.post("/incidents", c.newIncident); // { type, house, time, description, action }
router.get("/history", c.history);
router.patch("/duty", c.duty); // { onDuty: true | false }

export default router;
