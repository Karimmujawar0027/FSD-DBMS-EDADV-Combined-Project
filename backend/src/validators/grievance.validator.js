import { AppError } from "../middleware/errorHandler.js";

export const ALLOWED_STATUSES = new Set([
  "Closed",
  "In Progress",
  "Long Term Solution",
  "Non Relevant",
  "ReOpen",
  "Registered",
  "Rejected",
  "Resolved",
]);

const SORT_COLUMN_MAP = {
  complaintId: "g.complaint_id",
  date: "g.grievance_date",
  grievanceDate: "g.grievance_date",
  year: "g.grievance_year",
  category: "c.category_name",
  subCategory: "sc.sub_category_name",
  ward: "w.ward_name",
  status: "gs.status_name",
  staff: "st.staff_name",
  createdAt: "g.created_at",
};

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 20;

export function parseComplaintId(rawId) {
  const str = String(rawId ?? "").trim();
  if (!/^[1-9]\d{0,17}$/.test(str)) {
    throw new AppError(
      400,
      "Invalid Complaint ID. Expected a positive integer.",
      "INVALID_COMPLAINT_ID"
    );
  }
  const num = Number(str);
  if (!Number.isSafeInteger(num) || num <= 0) {
    throw new AppError(
      400,
      "Complaint ID exceeds safe integer bounds.",
      "INVALID_COMPLAINT_ID"
    );
  }
  return num;
}

function parseOptionalInt(value, fieldName, min, max) {
  if (value === undefined || value === null || String(value).trim() === "") {
    return null;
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

function cleanOptionalFilter(value, maxLen = 120) {
  if (value === undefined || value === null) return null;
  const trimmed = String(value).trim();
  if (!trimmed) return null;
  if (trimmed.length > maxLen) {
    throw new AppError(
      400,
      `Filter value exceeds maximum length of ${maxLen} characters.`,
      "VALIDATION_ERROR"
    );
  }
  return trimmed;
}

export function formatToMysqlDatetime(rawValue) {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === "") {
    return new Date().toISOString().slice(0, 19).replace("T", " ");
  }

  const str = String(rawValue).trim();
  let formatted = null;

  const fullMatch = str.match(
    /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(?:\.\d+)?(?:Z)?$/
  );
  if (fullMatch) {
    formatted = `${fullMatch[1]} ${fullMatch[2]}`;
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    formatted = `${str} 00:00:00`;
  } else {
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
      formatted = parsed.toISOString().slice(0, 19).replace("T", " ");
    }
  }

  if (!formatted) {
    throw new AppError(
      400,
      "Invalid 'grievanceDate'. Use ISO 8601 or 'YYYY-MM-DD HH:MM:SS'.",
      "VALIDATION_ERROR"
    );
  }

  const year = Number.parseInt(formatted.slice(0, 4), 10);
  if (year < 2020 || year > 2026) {
    throw new AppError(
      400,
      "'grievanceDate' year must be between 2020 and 2026.",
      "VALIDATION_ERROR"
    );
  }

  return formatted;
}

export function validateListQuery(query) {
  const page = parseOptionalInt(query.page, "page", 1, 100000) ?? 1;
  const rawLimit = parseOptionalInt(query.limit, "limit", 1, MAX_LIMIT);
  const limit = rawLimit ?? DEFAULT_LIMIT;

  const year = parseOptionalInt(query.year, "year", 2020, 2026);
  const category = cleanOptionalFilter(query.category, 100);
  const subCategory = cleanOptionalFilter(query.subCategory, 120);
  const ward = cleanOptionalFilter(query.ward, 100);
  const status = cleanOptionalFilter(query.status, 40);
  const staff = cleanOptionalFilter(query.staff, 100);
  const search = cleanOptionalFilter(query.search, 120);

  if (
    status &&
    status.toLowerCase() !== "unassigned" &&
    !ALLOWED_STATUSES.has(status)
  ) {
    throw new AppError(
      400,
      `Invalid 'status' filter. Allowed values: ${[...ALLOWED_STATUSES].join(", ")}, unassigned.`,
      "VALIDATION_ERROR"
    );
  }

  const sortKey = cleanOptionalFilter(query.sortBy, 40) ?? "grievanceDate";
  const sortColumn = SORT_COLUMN_MAP[sortKey];
  if (!sortColumn) {
    throw new AppError(
      400,
      `Invalid 'sortBy'. Allowed values: ${Object.keys(SORT_COLUMN_MAP).join(", ")}.`,
      "VALIDATION_ERROR"
    );
  }

  const rawOrder = (cleanOptionalFilter(query.order, 10) ?? "desc").toLowerCase();
  if (rawOrder !== "asc" && rawOrder !== "desc") {
    throw new AppError(
      400,
      "Invalid 'order'. Allowed values: asc, desc.",
      "VALIDATION_ERROR"
    );
  }

  return {
    page,
    limit,
    offset: (page - 1) * limit,
    filters: { year, category, subCategory, ward, status, staff, search },
    sortColumn,
    sortOrder: rawOrder.toUpperCase(),
  };
}

export function validateCreateGrievance(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Request body must be a JSON object.", "VALIDATION_ERROR");
  }

  const errors = [];

  let complaintId = null;
  if (body.complaintId !== undefined && body.complaintId !== null && body.complaintId !== "") {
    try {
      complaintId = parseComplaintId(body.complaintId);
    } catch (err) {
      errors.push(err.message);
    }
  }

  const category = cleanOptionalFilter(body.category, 100);
  if (!category) errors.push("'category' is required (1–100 characters).");

  const subCategory = cleanOptionalFilter(body.subCategory, 120);
  if (!subCategory) errors.push("'subCategory' is required (1–120 characters).");

  const ward = cleanOptionalFilter(body.ward, 100);
  if (!ward) errors.push("'ward' is required (1–100 characters).");

  let status = "Registered";
  if (body.status === null) {
    status = null;
  } else if (body.status !== undefined && String(body.status).trim() !== "") {
    const trimmedStatus = String(body.status).trim();
    if (!ALLOWED_STATUSES.has(trimmedStatus)) {
      errors.push(
        `'status' must be one of: ${[...ALLOWED_STATUSES].join(", ")} (or null).`
      );
    } else {
      status = trimmedStatus;
    }
  }

  const staffName = cleanOptionalFilter(body.staffName, 100);

  let staffRemarks = null;
  if (body.staffRemarks !== undefined && body.staffRemarks !== null) {
    const trimmedRemarks = String(body.staffRemarks).trim();
    if (trimmedRemarks.length > 20000) {
      errors.push("'staffRemarks' must be 20,000 characters or fewer.");
    } else if (trimmedRemarks.length > 0) {
      staffRemarks = trimmedRemarks;
    }
  }

  let grievanceDate;
  try {
    grievanceDate = formatToMysqlDatetime(body.grievanceDate);
  } catch (err) {
    errors.push(err.message);
  }

  const sourceFile =
    cleanOptionalFilter(body.sourceFile, 100) ??
    `API Submissions ${grievanceDate ? grievanceDate.slice(0, 4) : "2025"}.csv`;

  if (errors.length > 0) {
    throw new AppError(400, "Validation failed.", "VALIDATION_ERROR", errors);
  }

  return {
    complaintId,
    category,
    subCategory,
    ward,
    status,
    staffName,
    staffRemarks,
    grievanceDate,
    sourceFile,
  };
}

export function validateUpdateGrievance(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new AppError(400, "Request body must be a JSON object.", "VALIDATION_ERROR");
  }

  const hasStatus = Object.hasOwn(body, "status");
  const hasStaffRemarks = Object.hasOwn(body, "staffRemarks");
  const hasStaffName = Object.hasOwn(body, "staffName");

  if (!hasStatus && !hasStaffRemarks && !hasStaffName) {
    throw new AppError(
      400,
      "Provide at least one updatable field: 'status', 'staffRemarks', or 'staffName'.",
      "VALIDATION_ERROR"
    );
  }

  const updates = {};

  if (hasStatus) {
    if (body.status === null || String(body.status).trim() === "") {
      updates.status = null;
    } else {
      const trimmed = String(body.status).trim();
      if (!ALLOWED_STATUSES.has(trimmed)) {
        throw new AppError(
          400,
          `Invalid 'status'. Allowed values: ${[...ALLOWED_STATUSES].join(", ")} (or null).`,
          "VALIDATION_ERROR"
        );
      }
      updates.status = trimmed;
    }
  }

  if (hasStaffName) {
    updates.staffName = cleanOptionalFilter(body.staffName, 100);
  }

  if (hasStaffRemarks) {
    if (body.staffRemarks === null) {
      updates.staffRemarks = null;
    } else {
      const trimmedRemarks = String(body.staffRemarks).trim();
      if (trimmedRemarks.length > 20000) {
        throw new AppError(
          400,
          "'staffRemarks' must be 20,000 characters or fewer.",
          "VALIDATION_ERROR"
        );
      }
      updates.staffRemarks = trimmedRemarks.length > 0 ? trimmedRemarks : null;
    }
  }

  return updates;
}
