import { AppError } from "../middleware/errorHandler.js";
import * as grievanceService from "../services/grievance.service.js";
import {
  parseComplaintId,
  validateCreateGrievance,
  validateListQuery,
  validateUpdateGrievance,
} from "../validators/grievance.validator.js";

export async function listGrievances(req, res, next) {
  try {
    const queryOptions = validateListQuery(req.query);
    const result = await grievanceService.listGrievances(queryOptions);

    return res.status(200).json({
      success: true,
      data: result.items,
      pagination: result.pagination,
    });
  } catch (err) {
    return next(err);
  }
}

export async function getGrievanceById(req, res, next) {
  try {
    const complaintId = parseComplaintId(req.params.id);
    const grievance = await grievanceService.getGrievanceById(complaintId);

    if (!grievance) {
      throw new AppError(
        404,
        `Grievance ${complaintId} not found.`,
        "GRIEVANCE_NOT_FOUND"
      );
    }

    return res.status(200).json({
      success: true,
      data: grievance,
    });
  } catch (err) {
    return next(err);
  }
}

export async function createGrievance(req, res, next) {
  try {
    const payload = validateCreateGrievance(req.body);
    const created = await grievanceService.createGrievance(payload);

    return res.status(201).json({
      success: true,
      message: "Grievance created successfully.",
      data: created,
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateGrievance(req, res, next) {
  try {
    const complaintId = parseComplaintId(req.params.id);
    const updates = validateUpdateGrievance(req.body);
    const updated = await grievanceService.updateGrievance(complaintId, updates);

    return res.status(200).json({
      success: true,
      message: "Grievance updated successfully.",
      data: updated,
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteGrievance(req, res, next) {
  try {
    const complaintId = parseComplaintId(req.params.id);
    const deleted = await grievanceService.deleteGrievance(complaintId);

    return res.status(200).json({
      success: true,
      message: "Grievance deleted successfully.",
      data: deleted,
    });
  } catch (err) {
    return next(err);
  }
}
