import * as complaints from "../services/complaintService.js";
import * as users from "../services/userService.js";

import { idParam as id } from "../utils/format.js";

export const dispatches = async (req, res) => res.json(await complaints.listDispatches(req.user.id));
export const duty = async (req, res) => res.json(await users.setDuty(req.user.id, !!(req.body || {}).onDuty));
