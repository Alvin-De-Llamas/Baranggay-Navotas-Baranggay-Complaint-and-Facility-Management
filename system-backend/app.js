import fs from "node:fs";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { UPLOAD_DIRS } from "./middleware/upload.js";
import { notFound, errorHandler } from "./middleware/errors.js";

UPLOAD_DIRS.forEach((dir) => fs.mkdirSync(dir, { recursive: true }));

const app = express();
app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: env.clientUrl }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

// slows down password guessing
app.use("/api/auth/login", rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.LOGIN_LIMIT) || 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again in a few minutes." },
}));

app.use("/api", routes);
app.use(notFound);
app.use(errorHandler);

if (!process.env.NO_LISTEN) {
  app.listen(env.port, () => console.log(`Barangay API running on http://localhost:${env.port}`));
}

export default app;
