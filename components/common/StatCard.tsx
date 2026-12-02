import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export type StatCardAccent = "primary" | "success" | "warning";

const ACCENT_ICON_STYLES: Record<StatCardAccent, string> = {
  primary:
    "border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
  success:
    "border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success)]",
  warning:
    "border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
};

const ACCENT_TOP_BAR: Record<StatCardAccent, string> = {
  primary: "border-t-[var(--color-primary)]/80",
  success: "border-t-[var(--color-success)]/80",
  warning: "border-t-[var(--color-warning)]/80",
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
        "group flex flex-col justify-between overflow-hidden border-t-2 border-[var(--color-border)] bg-[var(--color-surface)]",
        "shadow-[0_1px_2px_rgba(16,24,40,0.04),0_4px_12px_-4px_rgba(16,24,40,0.05)]",
        "transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[var(--color-border-strong)] hover:shadow-[0_12px_24px_-8px_rgba(16,24,40,0.10),0_4px_8px_-4px_rgba(29,78,216,0.08)]",
        ACCENT_TOP_BAR[accent],
        className
      )}
    >
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-secondary)]">
              {label}
            </p>
            <p className="text-3xl sm:text-[34px] font-bold tracking-tight leading-none text-[var(--color-navy)] tabular-nums">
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
                  "border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success)]",
                trendPositive === false &&
                  "border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] text-amber-800",
                trendPositive === undefined &&
                  "border-[var(--color-border)] bg-[var(--color-bg-secondary)] text-[var(--color-text-tertiary)]"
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
        <div className="border-t border-[var(--color-border)]/80 bg-[var(--color-bg-main)]/75 px-5 sm:px-6 py-3 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          {helperText}
        </div>
      ) : null}
    </Card>
  );
}
