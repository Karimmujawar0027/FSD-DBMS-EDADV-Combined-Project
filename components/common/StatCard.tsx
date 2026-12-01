import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export interface StatCardProps {
  label: string;
  value: string;
  helperText?: string;
  trend?: string;
  trendPositive?: boolean;
  icon?: ReactNode;
  className?: string;
}

export function StatCard({
  label,
  value,
  helperText,
  trend,
  trendPositive,
  icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("flex flex-col justify-between gap-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
            {label}
          </p>
          <p className="text-3xl font-bold tracking-tight text-[var(--color-navy)] tabular-nums">
            {value}
          </p>
        </div>
        {icon ? (
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
            aria-hidden="true"
          >
            {icon}
          </div>
        ) : null}
      </div>
      {(helperText || trend) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3 text-xs">
          {helperText ? (
            <span className="text-[var(--color-text-secondary)]">{helperText}</span>
          ) : null}
          {trend ? (
            <span
              className={cn(
                "font-medium whitespace-nowrap",
                trendPositive === true && "text-[var(--color-success)]",
                trendPositive === false && "text-[var(--color-warning)]",
                trendPositive === undefined && "text-[var(--color-text-tertiary)]"
              )}
            >
              {trend}
            </span>
          ) : null}
        </div>
      )}
    </Card>
  );
}
