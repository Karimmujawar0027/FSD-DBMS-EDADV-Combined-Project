import { AppError } from "../middleware/errorHandler.js";

function parseOptionalInt(value, fieldName, min, max, fallback = null) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return fallback;
  }
  const str = String(value).trim();
  if (!/^\d+$/.test(str)) {
    throw new AppError(400, `'${fieldName}' must be an integer.`, "VALIDATION_ERROR");
  }
  const num = Number.parseInt(str, 10);
  if (num < min || num > max) {
    throw new AppError(
      400,
      `'${fieldName}' must be between ${min} and ${max}.`,
      "VALIDATION_ERROR"
    );
  }
  return num;
}

export function validateYearQuery(query) {
  return {
    year: parseOptionalInt(query.year, "year", 2020, 2026, null),
  };
}

export function validateWardAnalyticsQuery(query) {
  return {
    year: parseOptionalInt(query.year, "year", 2020, 2026, null),
    limit: parseOptionalInt(query.limit, "limit", 1, 200, 10),
  };
}

export function validateStaffAnalyticsQuery(query) {
  return {
    year: parseOptionalInt(query.year, "year", 2020, 2026, null),
    limit: parseOptionalInt(query.limit, "limit", 1, 100, 15),
    minComplaints: parseOptionalInt(
      query.minComplaints,
      "minComplaints",
      1,
      10000,
      1
    ),
  };
}

export function validateTrendsQuery(query) {
  const year = parseOptionalInt(query.year, "year", 2020, 2026, null);
  const rawGranularity = String(query.granularity ?? "both").trim().toLowerCase();
  if (!["both", "monthly", "yearly"].includes(rawGranularity)) {
    throw new AppError(
      400,
      "Invalid 'granularity'. Allowed values: both, monthly, yearly.",
      "VALIDATION_ERROR"
    );
  }
  return { year, granularity: rawGranularity };
}
