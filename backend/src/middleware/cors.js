import cors from "cors";
import { env } from "../config/env.js";
import { AppError } from "./errorHandler.js";

export const corsMiddleware = cors({
  origin(origin, callback) {
    // Allow non-browser clients (curl, Postman, server-side requests)
    if (!origin) {
      return callback(null, true);
    }

    if (
      env.corsOrigins.includes("*") ||
      env.corsOrigins.includes(origin)
    ) {
      return callback(null, true);
    }

    return callback(
      new AppError(403, `Origin '${origin}' is not allowed by CORS policy.`, "CORS_FORBIDDEN")
    );
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
});
