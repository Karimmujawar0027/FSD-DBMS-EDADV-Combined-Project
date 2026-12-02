export type ComplaintStatus =
  | "submitted"
  | "under_review"
  | "in_progress"
  | "resolved";

export type ComplaintSeverity = "low" | "medium" | "high" | "critical";

export type CategorySlug =
  | "roads"
  | "garbage"
  | "water"
  | "streetlights"
  | "drainage"
  | "infrastructure";

export interface IssueCategory {
  slug: CategorySlug;
  name: string;
  shortName: string;
  description: string;
  department: string;
  slaHours: number;
  iconName:
    | "Construction"
    | "Trash2"
    | "Droplets"
    | "Lightbulb"
    | "Waves"
    | "Building2";
  illustrationPath: string;
}

export interface MapCoordinate {
  lat: number;
  lng: number;
}

export interface Ward {
  id: string;
  number: number;
  name: string;
  zone: string;
  center?: MapCoordinate;
}

export interface ComplaintTimelineStep {
  step: number;
  status: ComplaintStatus;
  label: string;
  description: string;
  timestamp: string | null;
  completed: boolean;
  active: boolean;
}

export interface ComplaintRecord {
  id: string;
  referenceId: string;
  title: string;
  description: string;
  category: CategorySlug;
  categoryLabel: string;
  wardId: string;
  wardName: string;
  wardNumber: number;
  address: string;
  landmark: string;
  latitude?: number;
  longitude?: number;
  isDemoCoordinates?: boolean;
  status: ComplaintStatus;
  severity: ComplaintSeverity;
  submittedAt: string;
  updatedAt: string;
  slaTargetDate: string;
  slaHours: number;
  assignedDepartment: string;
  upvotes: number;
  isPublic: boolean;
  isAnonymous: boolean;
  reporterLabel: string;
  evidenceSummary: string;
  timeline: ComplaintTimelineStep[];
}

export interface PlatformStat {
  id: string;
  label: string;
  value: string;
  helperText: string;
  trend?: string;
  trendPositive?: boolean;
}

export interface MonthlyTrendPoint {
  month: string;
  submitted: number;
  resolved: number;
  active: number;
}

export interface CategoryDistributionPoint {
  category: string;
  slug: CategorySlug;
  count: number;
  resolved: number;
  resolutionRate: number;
}

export interface WardDistributionPoint {
  ward: string;
  wardNumber: number;
  total: number;
  resolved: number;
  pending: number;
}

export type AnalyticsTimeRange = "3m" | "6m" | "12m";

export interface FaqItem {
  id: string;
  category: "reporting" | "tracking" | "privacy" | "platform";
  question: string;
  answer: string;
}

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  focusArea: string;
  bio: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "info" | "success" | "warning" | "danger";
}
