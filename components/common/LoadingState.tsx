import { cn } from "@/lib/utils";

export interface LoadingStateProps {
  rows?: number;
  label?: string;
  className?: string;
}

export function LoadingState({
  rows = 3,
  label = "Loading civic records…",
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn("space-y-4", className)}
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: rows }).map((_, index) => (
        <div
          key={index}
          className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 animate-pulse"
        >
          <div className="flex items-center justify-between gap-4 mb-3">
            <div className="h-4 w-32 rounded bg-[var(--color-border)]" />
            <div className="h-5 w-24 rounded-full bg-[var(--color-border)]" />
          </div>
          <div className="h-5 w-3/4 rounded bg-[var(--color-border)] mb-2" />
          <div className="h-4 w-full rounded bg-[var(--color-bg-secondary)]" />
        </div>
      ))}
    </div>
  );
}
