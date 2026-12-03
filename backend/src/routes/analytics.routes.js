import { Router } from "express";
import {
  getByCategory,
  getByWard,
  getStaffPerformance,
  getSummary,
  getTrends,
} from "../controllers/analytics.controller.js";

export const analyticsRouter = Router();

analyticsRouter.get("/summary", getSummary);
analyticsRouter.get("/by-category", getByCategory);
analyticsRouter.get("/by-ward", getByWard);
analyticsRouter.get("/trends", getTrends);
analyticsRouter.get("/staff-performance", getStaffPerformance);
