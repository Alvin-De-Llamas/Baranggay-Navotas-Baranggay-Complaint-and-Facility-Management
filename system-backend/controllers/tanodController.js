import * as users from "../services/userService.js";

import { idParam as id } from "../utils/format.js";

export const duty = async (req, res) => res.json(await users.setDuty(req.user.id, !!(req.body || {}).onDuty));
