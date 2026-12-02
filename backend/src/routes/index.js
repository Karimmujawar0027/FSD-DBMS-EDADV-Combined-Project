import { Router } from "express";
import { healthRouter } from "./health.routes.js";

export const apiRouter = Router();

// Phase 1 routes
apiRouter.use("/health", healthRouter);

// Phase 2+ routes will be mounted here (e.g., /complaints, /analytics, /wards)
