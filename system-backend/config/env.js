import dotenv from "dotenv";
dotenv.config({ quiet: true });

const e = process.env;

export const env = {
  port: Number(e.PORT) || 5000,
  clientUrl: (e.CLIENT_URL || "http://localhost:5173").split(",").map((s) => s.trim()),
  db: {
    host: e.DB_HOST || "localhost",
    port: Number(e.DB_PORT) || 3306,
    user: e.DB_USER || "root",
    password: e.DB_PASSWORD ?? "",
    database: e.DB_NAME || "baranggay_db",
  },
  jwtSecret: e.JWT_SECRET || "dev-only-secret-please-set-JWT_SECRET-in-the-env-file",
  isProd: e.NODE_ENV === "production",
};

if (!e.JWT_SECRET) {
  if (env.isProd) throw new Error("JWT_SECRET is required in production.");
  console.warn("[warning] JWT_SECRET is not set. Using a development secret. Create a .env file (see .env.example).");
}
