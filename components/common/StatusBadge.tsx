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
      "bg-[#F5F5F5] dark:bg-[#111C16] text-[#404040] dark:text-[#A7B5AA] border-[#E5E5E5] dark:border-[#26382C]",
    Icon: FileCheck2,
  },
  under_review: {
    classes:
      "bg-[#EDEDED] dark:bg-[#16231B] text-[#171717] dark:text-[#F1F5F2] border-[#D4D4D4] dark:border-[#32493A]",
    Icon: Eye,
  },
  in_progress: {
    classes:
      "bg-[#262626] dark:bg-[#228B22] text-[#FAFAFA] dark:text-[#FFFFFF] border-[#262626] dark:border-[#228B22]",
    Icon: Clock,
  },
  resolved: {
    classes:
      "bg-[#FFFFFF] dark:bg-[#111C16] text-[#171717] dark:text-[#4ADE80] border-[#A3A3A3] dark:border-[#228B22]/60",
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
        "h-auto gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none whitespace-nowrap shadow-[0_1px_1px_rgba(10,10,10,0.03)]",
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
    classes:
      "bg-[#F5F5F5] dark:bg-[#111C16] text-[#737373] dark:text-[#A7B5AA] border-[#E5E5E5] dark:border-[#26382C]",
    Icon: null,
  },
  medium: {
    classes:
      "bg-[#EDEDED] dark:bg-[#16231B] text-[#404040] dark:text-[#D4E0D7] border-[#D4D4D4] dark:border-[#26382C]",
    Icon: null,
  },
  high: {
    classes:
      "bg-[#E5E5E5] dark:bg-[#1A2B21] text-[#171717] dark:text-[#4ADE80] border-[#A3A3A3] dark:border-[#228B22]/60",
    Icon: AlertTriangle,
  },
  critical: {
    classes:
      "bg-[#171717] dark:bg-[#228B22] text-[#FAFAFA] dark:text-[#FFFFFF] border-[#171717] dark:border-[#4ADE80]/40",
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
        "h-auto gap-1 rounded-[var(--radius-sm)] border px-2.5 py-1 text-[11px] font-semibold leading-none whitespace-nowrap shadow-[0_1px_1px_rgba(10,10,10,0.03)]",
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
