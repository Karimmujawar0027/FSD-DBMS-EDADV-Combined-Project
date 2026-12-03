import type { SupabaseClient } from "@supabase/supabase-js";
import { ISSUE_CATEGORIES, SOLAPUR_WARDS } from "@/lib/constants";
import type { ComplaintFormValues } from "@/lib/validators";
import type {
  CategorySlug,
  ComplaintRecord,
  ComplaintSeverity,
  ComplaintStatus,
  ComplaintTimelineStep,
} from "@/types";

export const CATEGORY_SUB_CATEGORY_ID_MAP: Record<CategorySlug, number> = {
  roads: 1,
  garbage: 4,
  water: 7,
  streetlights: 9,
  drainage: 11,
  infrastructure: 13,
};

export const WARD_DB_ID_MAP: Record<string, number> = {
  "ward-1": 1,
  "ward-4": 2,
  "ward-7": 3,
  "ward-9": 4,
  "ward-12": 5,
  "ward-15": 6,
  "ward-18": 7,
  "ward-21": 8,
  "ward-24": 9,
  "ward-26": 10,
};

export interface GrievanceViewRow {
  complaint_id: number;
  category: string | null;
  sub_category: string | null;
  grievance_date: string | null;
  ward_name: string | null;
  grievance_status: string | null;
  staff_remarks: string | null;
  staff_name: string | null;
  year: number | null;
  source_file: string | null;
  source_row_id: number | null;
  user_id: string | null;
  reference_id: string | null;
  title: string | null;
  description: string | null;
  severity: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  is_anonymous: boolean | null;
  is_public: boolean | null;
  attachment_names: string[] | null;
  created_at: string | null;
}

export function mapDbStatusToComplaintStatus(
  statusName: string | null | undefined
): ComplaintStatus {
  const normalized = (statusName ?? "").trim().toLowerCase();
  if (normalized === "resolved" || normalized === "closed") {
    return "resolved";
  }
  if (normalized === "in progress" || normalized === "in_progress") {
    return "in_progress";
  }
  if (
    normalized === "under review" ||
    normalized === "under_review" ||
    normalized === "long term solution"
  ) {
    return "under_review";
  }
  return "submitted";
}

export function mapDbCategoryToSlug(
  categoryName: string | null | undefined
): CategorySlug {
  const normalized = (categoryName ?? "").trim().toLowerCase();
  const matched = ISSUE_CATEGORIES.find(
    (item) =>
      item.name.toLowerCase() === normalized ||
      item.shortName.toLowerCase() === normalized ||
      item.slug === normalized
  );
  if (matched) return matched.slug;
  if (normalized.includes("road")) return "roads";
  if (normalized.includes("garbage") || normalized.includes("sanitation"))
    return "garbage";
  if (normalized.includes("water")) return "water";
  if (normalized.includes("light") || normalized.includes("electrical"))
    return "streetlights";
  if (normalized.includes("drain") || normalized.includes("sewage"))
    return "drainage";
  return "infrastructure";
}

function normalizeSeverity(severity: string | null | undefined): ComplaintSeverity {
  const val = (severity ?? "").trim().toLowerCase();
  if (val === "low" || val === "medium" || val === "high" || val === "critical") {
    return val;
  }
  return "medium";
}

export function buildComplaintTimeline(
  status: ComplaintStatus,
  submittedAt: string,
  updatedAt: string,
  staffRemarks?: string | null
): ComplaintTimelineStep[] {
  const stepOrder: ComplaintStatus[] = [
    "submitted",
    "under_review",
    "in_progress",
    "resolved",
  ];
  const currentIdx = stepOrder.indexOf(status);

  return [
    {
      step: 1,
      status: "submitted",
      label: "Complaint Submitted",
      description:
        "Citizen report recorded in CivicCare database and assigned an official reference ID.",
      timestamp: submittedAt,
      completed: currentIdx >= 0,
      active: currentIdx === 0,
    },
    {
      step: 2,
      status: "under_review",
      label: "Department Triage & Review",
      description:
        "Ward officer validates complaint details, severity, and SLA priority.",
      timestamp: currentIdx >= 1 ? updatedAt : null,
      completed: currentIdx >= 1,
      active: currentIdx === 1,
    },
    {
      step: 3,
      status: "in_progress",
      label: "Field Inspection & Action",
      description:
        staffRemarks ||
        "Municipal engineering or sanitation crew dispatched to address the issue on site.",
      timestamp: currentIdx >= 2 ? updatedAt : null,
      completed: currentIdx >= 2,
      active: currentIdx === 2,
    },
    {
      step: 4,
      status: "resolved",
      label: "Resolution & Closure",
      description:
        staffRemarks ||
        "Work verified complete and complaint marked resolved in municipal records.",
      timestamp: currentIdx >= 3 ? updatedAt : null,
      completed: currentIdx >= 3,
      active: currentIdx === 3,
    },
  ];
}

export function mapGrievanceRowToComplaintRecord(
  row: GrievanceViewRow
): ComplaintRecord {
  const categorySlug = mapDbCategoryToSlug(row.category);
  const categoryMeta =
    ISSUE_CATEGORIES.find((c) => c.slug === categorySlug) ?? ISSUE_CATEGORIES[0];

  const matchedWard =
    SOLAPUR_WARDS.find(
      (w) => w.name.toLowerCase() === (row.ward_name ?? "").toLowerCase()
    ) ?? SOLAPUR_WARDS[0];

  const submittedAt =
    row.grievance_date ?? row.created_at ?? new Date().toISOString();
  const updatedAt = row.created_at ?? submittedAt;
  const slaHours = categoryMeta.slaHours;
  const slaTargetDate = new Date(
    new Date(submittedAt).getTime() + slaHours * 60 * 60 * 1000
  ).toISOString();

  const status = mapDbStatusToComplaintStatus(row.grievance_status);
  const referenceId =
    row.reference_id ??
    `CC-SOL-${row.year ?? new Date(submittedAt).getFullYear()}-${String(
      row.complaint_id
    ).padStart(4, "0")}`;

  const attachmentText =
    row.attachment_names && row.attachment_names.length > 0
      ? `Attachments: ${row.attachment_names.join(", ")}`
      : row.staff_remarks
        ? `Remarks: ${row.staff_remarks}`
        : "Submitted via CivicCare Citizen Portal";

  const hasCoords =
    typeof row.latitude === "number" && typeof row.longitude === "number";

  return {
    id: `db-${row.complaint_id}`,
    referenceId,
    title:
      row.title ??
      `${row.sub_category ?? categoryMeta.name} — ${matchedWard.name}`,
    description:
      row.description ??
      row.staff_remarks ??
      `${row.sub_category ?? categoryMeta.name} reported in ${matchedWard.name}.`,
    category: categorySlug,
    categoryLabel: row.category ?? categoryMeta.name,
    wardId: matchedWard.id,
    wardName: row.ward_name ?? matchedWard.name,
    wardNumber: matchedWard.number,
    address: row.address ?? matchedWard.name,
    landmark: row.address ?? matchedWard.zone,
    latitude: hasCoords ? row.latitude ?? undefined : matchedWard.center?.lat,
    longitude: hasCoords ? row.longitude ?? undefined : matchedWard.center?.lng,
    isDemoCoordinates: !hasCoords,
    status,
    severity: normalizeSeverity(row.severity),
    submittedAt,
    updatedAt,
    slaTargetDate,
    slaHours,
    assignedDepartment: categoryMeta.department,
    upvotes: 1,
    isPublic: row.is_public ?? true,
    isAnonymous: row.is_anonymous ?? false,
    reporterLabel: row.is_anonymous
      ? "Anonymous Solapur Resident"
      : "Verified Citizen Reporter",
    evidenceSummary: attachmentText,
    timeline: buildComplaintTimeline(
      status,
      submittedAt,
      updatedAt,
      row.staff_remarks
    ),
  };
}

export interface SubmitGrievanceResult {
  complaintId: number;
  referenceId: string;
  grievanceDate: string;
}

export async function insertUserGrievance(
  supabase: SupabaseClient,
  params: {
    userId: string;
    values: ComplaintFormValues;
    attachmentNames: string[];
  }
): Promise<SubmitGrievanceResult> {
  const { userId, values, attachmentNames } = params;

  const subCategoryId = CATEGORY_SUB_CATEGORY_ID_MAP[values.category];
  const wardId = WARD_DB_ID_MAP[values.wardId];

  if (!subCategoryId) {
    throw new Error("Selected issue category could not be mapped.");
  }
  if (!wardId) {
    throw new Error("Selected Solapur ward could not be mapped.");
  }

  const { data, error } = await supabase
    .from("grievances")
    .insert({
      user_id: userId,
      sub_category_id: subCategoryId,
      ward_id: wardId,
      status_id: 1, // Registered
      title: values.title.trim(),
      description: values.description.trim(),
      severity: values.severity,
      address: values.address.trim(),
      latitude:
        typeof values.latitude === "number" ? values.latitude : null,
      longitude:
        typeof values.longitude === "number" ? values.longitude : null,
      is_anonymous: values.isAnonymous,
      is_public: values.isPublic,
      attachment_names: attachmentNames,
    })
    .select("complaint_id, reference_id, grievance_date")
    .single();

  if (error || !data) {
    throw new Error(
      error?.message || "Unable to save your issue report in Supabase."
    );
  }

  return {
    complaintId: data.complaint_id as number,
    referenceId:
      (data.reference_id as string | null) ??
      `CC-SOL-${new Date().getFullYear()}-${String(data.complaint_id).padStart(
        4,
        "0"
      )}`,
    grievanceDate:
      (data.grievance_date as string | null) ?? new Date().toISOString(),
  };
}
