import { Router } from "express";
import * as c from "../controllers/tanodController.js";

const router = Router();

router.get("/dispatches", c.dispatches);
router.patch("/dispatches/:id/accept", c.accept);
router.patch("/duty", c.duty); // { onDuty: true | false }

export default router;
