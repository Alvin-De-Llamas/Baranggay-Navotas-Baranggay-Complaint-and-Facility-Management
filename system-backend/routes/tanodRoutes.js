import { Router } from "express";
import * as c from "../controllers/tanodController.js";

const router = Router();

router.patch("/duty", c.duty); // { onDuty: true | false }

export default router;
