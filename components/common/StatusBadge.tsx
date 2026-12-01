import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  Flame,
  ShieldAlert,
} from "lucide-react";
import type { ComplaintSeverity, ComplaintStatus } from "@/types";
import { cn, getSeverityLabel, getStatusLabel } from "@/lib/utils";

const STATUS_STYLES: Record<
  ComplaintStatus,
  { classes: string; Icon: typeof Clock }
> = {
  submitted: {
    classes:
      "bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)] border-[var(--color-border)]",
    Icon: FileCheck2,
  },
  under_review: {
    classes:
      "bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]",
    Icon: Eye,
  },
  in_progress: {
    classes:
      "bg-[var(--color-primary-soft)] text-[var(--color-primary)] border-[var(--color-primary-border)]",
    Icon: Clock,
  },
  resolved: {
    classes:
      "bg-[var(--color-success-bg)] text-[var(--color-success)] border-[var(--color-success-border)]",
    Icon: CheckCircle2,
  },
};

export function StatusBadge({
  status,
  className,
}: {
  status: ComplaintStatus;
  className?: string;
}) {
  const { classes, Icon } = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        classes,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{getStatusLabel(status)}</span>
    </span>
  );
}

const SEVERITY_STYLES: Record<
  ComplaintSeverity,
  { classes: string; Icon: typeof AlertTriangle | null }
> = {
  low: {
    classes: "bg-slate-100 text-slate-600 border-slate-200",
    Icon: null,
  },
  medium: {
    classes: "bg-sky-50 text-sky-700 border-sky-200",
    Icon: null,
  },
  high: {
    classes:
      "bg-[var(--color-warning-bg)] text-[var(--color-warning)] border-[var(--color-warning-border)]",
    Icon: AlertTriangle,
  },
  critical: {
    classes:
      "bg-[var(--color-danger-bg)] text-[var(--color-danger)] border-[var(--color-danger-border)]",
    Icon: Flame,
  },
};

export function SeverityBadge({
  severity,
  className,
}: {
  severity: ComplaintSeverity;
  className?: string;
}) {
  const { classes, Icon } = SEVERITY_STYLES[severity];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[var(--radius-sm)] border px-2 py-0.5 text-[12px] font-medium whitespace-nowrap",
        classes,
        className
      )}
    >
      {Icon ? (
        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <ShieldAlert className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
      )}
      <span>{getSeverityLabel(severity)} Priority</span>
    </span>
  );
}
