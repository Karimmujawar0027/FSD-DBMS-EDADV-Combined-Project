import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Resolve `backend/.env` regardless of whether node is invoked from `/` or `/backend`
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

function parsePort(value, fallback) {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const rawOrigins = process.env.CORS_ORIGIN ?? "http://localhost:3000";
const corsOrigins = rawOrigins
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: parsePort(process.env.PORT, 5000),
  corsOrigins,
  db: {
    host: process.env.DB_HOST ?? "127.0.0.1",
    port: parsePort(process.env.DB_PORT, 3306),
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "civiccare_db",
    connectionLimit: parsePort(process.env.DB_CONNECTION_LIMIT, 10),
  },
};
