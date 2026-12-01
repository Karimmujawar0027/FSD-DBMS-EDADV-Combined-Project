import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function DemoNoticeBanner({
  title = "Phase 1 Demonstration Preview",
  message,
  className,
}: {
  title?: string;
  message: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-[var(--radius-lg)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/70 px-4 py-3 text-sm text-[var(--color-navy)]",
        className
      )}
    >
      <Info
        className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
        aria-hidden="true"
      />
      <p className="leading-relaxed text-xs sm:text-sm">
        <span className="font-semibold">{title}: </span>
        <span className="text-[var(--color-text-tertiary)]">{message}</span>
      </p>
    </div>
  );
}
