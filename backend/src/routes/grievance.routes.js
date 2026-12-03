import { Router } from "express";
import {
  createGrievance,
  deleteGrievance,
  getGrievanceById,
  listGrievances,
  updateGrievance,
} from "../controllers/grievance.controller.js";

export const grievanceRouter = Router();

grievanceRouter.get("/", listGrievances);
grievanceRouter.get("/:id", getGrievanceById);
grievanceRouter.post("/", createGrievance);
grievanceRouter.patch("/:id", updateGrievance);
grievanceRouter.delete("/:id", deleteGrievance);
