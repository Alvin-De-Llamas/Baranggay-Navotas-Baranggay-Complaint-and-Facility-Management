import * as users from "../services/userService.js";

export const register = async (req, res) => res.status(201).json(await users.register(req.body || {}, req.file));
export const login = async (req, res) => res.json(await users.login(req.body || {}));
export const me = async (req, res) => res.json(await users.me(req.user.id));
