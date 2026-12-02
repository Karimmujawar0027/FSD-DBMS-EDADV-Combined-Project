import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export type StatCardAccent = "primary" | "success" | "warning";

const ACCENT_ICON_STYLES: Record<StatCardAccent, string> = {
  primary: "border-[#D4D4D4] bg-[#F5F5F5] text-[#171717]",
  success: "border-[#262626] bg-[#262626] text-[#FAFAFA]",
  warning: "border-[#D4D4D4] bg-[#EDEDED] text-[#262626]",
};

const ACCENT_TOP_BAR: Record<StatCardAccent, string> = {
  primary: "border-t-[#262626]",
  success: "border-t-[#171717]",
  warning: "border-t-[#525252]",
};

export interface StatCardProps {
  label: string;
  value: string;
  helperText?: string;
  trend?: string;
  trendPositive?: boolean;
  icon?: ReactNode;
  accent?: StatCardAccent;
  className?: string;
}

export function StatCard({
  label,
  value,
  helperText,
  trend,
  trendPositive,
  icon,
  accent = "primary",
  className,
}: StatCardProps) {
  return (
    <Card
      padding="none"
      className={cn(
        "group flex flex-col justify-between overflow-hidden border border-[#E5E5E5] border-t-2 bg-[#FFFFFF]",
        "shadow-[0_1px_2px_rgba(10,10,10,0.04),0_4px_12px_-4px_rgba(10,10,10,0.04)]",
        "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#D4D4D4] hover:shadow-[0_12px_24px_-8px_rgba(10,10,10,0.09),0_4px_8px_-4px_rgba(10,10,10,0.04)]",
        ACCENT_TOP_BAR[accent],
        className
      )}
    >
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
              {label}
            </p>
            <p className="text-3xl sm:text-[34px] font-bold tracking-tight leading-none text-[#171717] tabular-nums">
              {value}
            </p>
          </div>
          {icon ? (
            <div
              className={cn(
                "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border shadow-[var(--shadow-xs)] transition-transform duration-200 group-hover:scale-105",
                ACCENT_ICON_STYLES[accent]
              )}
              aria-hidden="true"
            >
              {icon}
            </div>
          ) : null}
        </div>

        {trend ? (
          <div>
            <Badge
              variant="outline"
              className={cn(
                "h-auto gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none whitespace-nowrap",
                trendPositive === true &&
                  "border-[#D4D4D4] bg-[#F5F5F5] text-[#171717]",
                trendPositive === false &&
                  "border-[#D4D4D4] bg-[#EDEDED] text-[#404040]",
                trendPositive === undefined &&
                  "border-[#E5E5E5] bg-[#F5F5F5] text-[#737373]"
              )}
            >
              {trendPositive === true ? (
                <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              ) : trendPositive === false ? (
                <ArrowDownRight className="h-3 w-3 shrink-0" aria-hidden="true" />
              ) : null}
              <span>{trend}</span>
            </Badge>
          </div>
        ) : null}
      </div>

      {helperText ? (
        <div className="border-t border-[#E5E5E5] bg-[#F5F5F5]/80 px-5 sm:px-6 py-3 text-xs leading-relaxed text-[#737373]">
          {helperText}
        </div>
      ) : null}
    </Card>
  );
}
