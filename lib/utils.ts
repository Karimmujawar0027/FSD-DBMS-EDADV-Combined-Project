import type { ComplaintSeverity, ComplaintStatus } from "@/types";

export { cn } from "cn";

const CIVIC_LOCALE = "en-IN";
const CIVIC_TIME_ZONE = "Asia/Kolkata";
const INVALID_DATE_FALLBACK = "—";

const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: CIVIC_TIME_ZONE,
};

const DATE_TIME_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  ...DATE_FORMAT_OPTIONS,
  hour: "2-digit",
  minute: "2-digit",
};

/**
 * Parses and formats a civic timestamp using Asia/Kolkata time,
 * returning a safe placeholder for empty or invalid date values.
 */
function formatCivicTimestamp(
  value: string | Date | null | undefined,
  options: Intl.DateTimeFormatOptions
): string {
  if (value === null || value === undefined) {
    return INVALID_DATE_FALLBACK;
  }

  if (typeof value === "string" && value.trim() === "") {
    return INVALID_DATE_FALLBACK;
  }

  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return INVALID_DATE_FALLBACK;
  }

  return new Intl.DateTimeFormat(CIVIC_LOCALE, options).format(parsed);
}

/**
 * Formats an ISO date string or Date for display in complaint tables and cards.
 */
export function formatCivicDate(
  value: string | Date | null | undefined
): string {
  return formatCivicTimestamp(value, DATE_FORMAT_OPTIONS);
}

/**
 * Formats an ISO timestamp or Date with time for complaint lifecycle timelines.
 */
export function formatCivicDateTime(
  value: string | Date | null | undefined
): string {
  return formatCivicTimestamp(value, DATE_TIME_FORMAT_OPTIONS);
}

const SEVERITY_LABELS: Record<ComplaintSeverity, string> = {
  low: "Low",
  medium: "Medium",
  high: "High",
  critical: "Critical",
};

const STATUS_LABELS: Record<ComplaintStatus, string> = {
  submitted: "Submitted",
  under_review: "Under Review",
  in_progress: "In Progress",
  resolved: "Resolved",
};

/**
 * Returns the human-readable label for a complaint severity level.
 */
export function getSeverityLabel(severity: ComplaintSeverity): string {
  return SEVERITY_LABELS[severity];
}

/**
 * Returns the human-readable label for a complaint lifecycle status.
 */
export function getStatusLabel(status: ComplaintStatus): string {
  return STATUS_LABELS[status];
}
