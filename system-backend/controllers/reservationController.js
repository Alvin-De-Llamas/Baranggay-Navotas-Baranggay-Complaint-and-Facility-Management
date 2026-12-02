import * as reservationService from "../services/reservationService.js";
import { idParam } from "../utils/format.js";

export const createReservation = async (req, res) => res.status(201).json(await reservationService.create(req.user, req.body || {}));
export const myReservations = async (req, res) => res.json(await reservationService.listMine(req.user.id));
export const getReservation = async (req, res) => res.json(await reservationService.getById(idParam(req), req.user));
