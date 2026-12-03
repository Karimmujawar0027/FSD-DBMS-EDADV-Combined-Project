import { Router } from "express";
import { testConnection } from "../config/db.js";
import { env } from "../config/env.js";

export const healthRouter = Router();

/**
 * GET /api/health
 * Verifies Express server responsiveness and MySQL pool connectivity.
 */
healthRouter.get("/", async (_req, res, next) => {
  try {
    const dbStatus = await testConnection();
    const httpStatus = dbStatus.connected ? 200 : 503;

    return res.status(httpStatus).json({
      success: dbStatus.connected,
      status: dbStatus.connected ? "ok" : "degraded",
      service: "civiccare-backend",
      environment: env.nodeEnv,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Number(process.uptime().toFixed(2)),
      database: {
        dialect: "mysql",
        host: env.db.host,
        port: env.db.port,
        name: env.db.database,
        status: dbStatus.connected ? "connected" : "disconnected",
        latencyMs: dbStatus.latencyMs,
        ...(dbStatus.error ? { error: dbStatus.error } : {}),
      },
    });
  } catch (err) {
    return next(err);
  }
});
