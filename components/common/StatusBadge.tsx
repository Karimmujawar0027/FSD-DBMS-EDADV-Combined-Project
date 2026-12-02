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
    classes: "bg-[#F5F5F5] text-[#404040] border-[#E5E5E5]",
    Icon: FileCheck2,
  },
  under_review: {
    classes: "bg-[#EDEDED] text-[#171717] border-[#D4D4D4]",
    Icon: Eye,
  },
  in_progress: {
    classes: "bg-[#262626] text-[#FAFAFA] border-[#262626]",
    Icon: Clock,
  },
  resolved: {
    classes: "bg-[#FFFFFF] text-[#171717] border-[#A3A3A3]",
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
    classes: "bg-[#F5F5F5] text-[#737373] border-[#E5E5E5]",
    Icon: null,
  },
  medium: {
    classes: "bg-[#EDEDED] text-[#404040] border-[#D4D4D4]",
    Icon: null,
  },
  high: {
    classes: "bg-[#E5E5E5] text-[#171717] border-[#A3A3A3]",
    Icon: AlertTriangle,
  },
  critical: {
    classes: "bg-[#171717] text-[#FAFAFA] border-[#171717]",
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
