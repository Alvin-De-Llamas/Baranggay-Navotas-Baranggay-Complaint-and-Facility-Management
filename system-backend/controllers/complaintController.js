import * as complaints from "../services/complaintService.js";
import { idParam } from "../utils/format.js";

export const createComplaint = async (req, res) => res.status(201).json(await complaints.create(req.user, req.body || {}, req.file));
export const myComplaints = async (req, res) => res.json(await complaints.listMine(req.user.id));
export const complaintPhoto = async (req, res) => res.sendFile(await complaints.photoPath(idParam(req), req.user));
