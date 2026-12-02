import { Router } from "express";
import * as c from "../controllers/adminController.js";

const router = Router();

router.get("/summary", c.summary);
router.get("/analytics", c.analytics);
router.get("/tanods", c.tanods);

router.get("/accounts", c.listAccounts); // ?status=Pending|Approved|Rejected
router.patch("/accounts/:id/approve", c.approveAccount);
router.patch("/accounts/:id/reject", c.rejectAccount); // { reason }
router.get("/accounts/:id/id-file", c.accountIdFile);




router.get("/notices", c.listNotices);
router.post("/notices", c.createNotice); // { audience, type, title, message }

export default router;
