import * as complaints from "../services/complaintService.js";
import * as incidents from "../services/incidentService.js";
import * as users from "../services/userService.js";

import { idParam as id } from "../utils/format.js";

export const dispatches = async (req, res) => res.json(await complaints.listDispatches(req.user.id));
export const accept = async (req, res) => res.json(await complaints.accept(id(req), req.user.id));
export const report = async (req, res) => res.status(201).json(await complaints.submitReport(id(req), req.user.id, req.body || {}));
export const newIncident = async (req, res) => res.status(201).json(await incidents.createSelf(req.user, req.body || {}));
export const history = async (req, res) => res.json(await incidents.history(req.user.id));
export const duty = async (req, res) => res.json(await users.setDuty(req.user.id, !!(req.body || {}).onDuty));
