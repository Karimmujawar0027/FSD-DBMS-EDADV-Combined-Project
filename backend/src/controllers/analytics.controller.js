import * as analyticsService from "../services/analytics.service.js";
import {
  validateStaffAnalyticsQuery,
  validateTrendsQuery,
  validateWardAnalyticsQuery,
  validateYearQuery,
} from "../validators/analytics.validator.js";

export async function getSummary(req, res, next) {
  try {
    const query = validateYearQuery(req.query);
    const data = await analyticsService.getSummaryAnalytics(query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getByCategory(req, res, next) {
  try {
    const query = validateYearQuery(req.query);
    const data = await analyticsService.getByCategoryAnalytics(query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getByWard(req, res, next) {
  try {
    const query = validateWardAnalyticsQuery(req.query);
    const data = await analyticsService.getByWardAnalytics(query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getTrends(req, res, next) {
  try {
    const query = validateTrendsQuery(req.query);
    const data = await analyticsService.getTrendsAnalytics(query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

export async function getStaffPerformance(req, res, next) {
  try {
    const query = validateStaffAnalyticsQuery(req.query);
    const data = await analyticsService.getStaffPerformanceAnalytics(query);
    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}
