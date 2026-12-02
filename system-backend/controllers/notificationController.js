import * as notifications from "../services/notificationService.js";
import { idParam } from "../utils/format.js";

export const list = async (req, res) => res.json(await notifications.listFor(req.user.id));
export const read = async (req, res) => { await notifications.markRead(idParam(req), req.user.id); res.json({ ok: true }); };
export const readAll = async (req, res) => { await notifications.markAll(req.user.id); res.json({ ok: true }); };
