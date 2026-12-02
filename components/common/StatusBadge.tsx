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
import { Badge } from "@/components/ui/badge";
import { cn, getSeverityLabel, getStatusLabel } from "@/lib/utils";

const STATUS_STYLES: Record<
  ComplaintStatus,
  { classes: string; Icon: typeof Clock }
> = {
  submitted: {
    classes:
      "bg-slate-100/90 text-slate-700 border-slate-200/90",
    Icon: FileCheck2,
  },
  under_review: {
    classes:
      "bg-[var(--color-warning-bg)] text-amber-800 border-[var(--color-warning-border)]",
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
    <Badge
      variant="outline"
      className={cn(
        "h-auto gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap shadow-[0_1px_1px_rgba(16,24,40,0.03)]",
        classes,
        className
      )}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{getStatusLabel(status)}</span>
    </Badge>
  );
}

const SEVERITY_STYLES: Record<
  ComplaintSeverity,
  { classes: string; Icon: typeof AlertTriangle | null }
> = {
  low: {
    classes: "bg-slate-100/90 text-slate-600 border-slate-200/90",
    Icon: null,
  },
  medium: {
    classes: "bg-sky-50 text-sky-700 border-sky-200/90",
    Icon: null,
  },
  high: {
    classes:
      "bg-[var(--color-warning-bg)] text-amber-800 border-[var(--color-warning-border)]",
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
    <Badge
      variant="outline"
      className={cn(
        "h-auto gap-1 rounded-[var(--radius-sm)] border px-2.5 py-1 text-[11px] font-semibold leading-none whitespace-nowrap shadow-[0_1px_1px_rgba(16,24,40,0.03)]",
        classes,
        className
      )}
    >
      {Icon ? (
        <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      ) : (
        <ShieldAlert className="h-3 w-3 shrink-0 opacity-75" aria-hidden="true" />
      )}
      <span>{getSeverityLabel(severity)} Priority</span>
    </Badge>
  );
}
