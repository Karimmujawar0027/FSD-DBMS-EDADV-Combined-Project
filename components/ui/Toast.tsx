"use client";

import { useEffect } from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import type { ToastMessage } from "@/types";
import { cn } from "@/lib/utils";

const VARIANT_CONFIG = {
  info: {
    container: "border-[var(--color-primary-border)] bg-[var(--color-surface)]",
    iconColor: "text-[var(--color-primary)]",
    Icon: Info,
  },
  success: {
    container: "border-[var(--color-success-border)] bg-[var(--color-surface)]",
    iconColor: "text-[var(--color-success)]",
    Icon: CheckCircle2,
  },
  warning: {
    container: "border-[var(--color-warning-border)] bg-[var(--color-surface)]",
    iconColor: "text-[var(--color-warning)]",
    Icon: TriangleAlert,
  },
  danger: {
    container: "border-[var(--color-danger-border)] bg-[var(--color-surface)]",
    iconColor: "text-[var(--color-danger)]",
    Icon: AlertCircle,
  },
} as const;

export interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
  durationMs?: number;
}

export function Toast({ toast, onDismiss, durationMs = 4500 }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(onDismiss, durationMs);
    return () => window.clearTimeout(timer);
  }, [toast, durationMs, onDismiss]);

  if (!toast) return null;

  const variant = toast.variant ?? "info";
  const { container, iconColor, Icon } = VARIANT_CONFIG[variant];

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 w-[min(calc(100vw-2rem),24rem)]"
    >
      <div
        className={cn(
          "flex items-start gap-3 rounded-[var(--radius-lg)] border p-4 shadow-[var(--shadow-lg)] animate-civic-fade",
          container
        )}
      >
        <Icon className={cn("mt-0.5 h-5 w-5 shrink-0", iconColor)} aria-hidden="true" />
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">{toast.title}</p>
          {toast.description ? (
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
              {toast.description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
