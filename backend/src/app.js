import express from "express";
import { corsMiddleware } from "./middleware/cors.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestLogger } from "./middleware/logger.js";
import { apiRouter } from "./routes/index.js";

export const app = express();

app.disable("x-powered-by");

// Core middleware
app.use(corsMiddleware);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

// Root info route (useful when inspecting the backend URL directly)
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    service: "civiccare-backend",
    message: "CivicCare Express API is running.",
    endpoints: {
      health: "/api/health",
      grievances: "/api/grievances",
      analytics: "/api/analytics",
    },
  });
});

// API routes
app.use("/api", apiRouter);

// 404 & centralized error handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
