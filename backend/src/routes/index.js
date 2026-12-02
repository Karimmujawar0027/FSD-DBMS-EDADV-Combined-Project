import { Router } from "express";
import { analyticsRouter } from "./analytics.routes.js";
import { grievanceRouter } from "./grievance.routes.js";
import { healthRouter } from "./health.routes.js";

export const apiRouter = Router();

// Phase 1 routes
apiRouter.use("/health", healthRouter);

// Phase 7 CRUD, filtering & search routes
apiRouter.use("/grievances", grievanceRouter);

// Phase 8 DBMS & EDADV analytics endpoints
apiRouter.use("/analytics", analyticsRouter);
