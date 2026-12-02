import * as facilities from "../services/facilityService.js";
import * as notices from "../services/noticeService.js";

export const listFacilities = async (_req, res) => res.json(await facilities.list());
export const listAnnouncements = async (_req, res) => res.json(await notices.announcements());
