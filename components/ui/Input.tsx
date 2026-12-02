import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Input as ShadcnInput } from "@/components/ui/shadcn/input";
import { cn } from "@/lib/utils";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leadingIcon?: ReactNode;
  trailingElement?: ReactNode;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    hint,
    error,
    required,
    leadingIcon,
    trailingElement,
    className,
    wrapperClassName,
    ...props
  },
  ref
) {
  const hintId = id && hint ? `${id}-hint` : undefined;
  const errorId = id && error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", wrapperClassName)}>
      {label && id ? (
        <Label
          htmlFor={id}
          className="text-sm font-medium text-[var(--color-text-primary)] gap-0"
        >
          {label}
          {required ? (
            <span className="ml-1 text-[var(--color-danger)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </Label>
      ) : null}
      {hint ? (
        <span id={hintId} className="text-xs text-[var(--color-text-secondary)]">
          {hint}
        </span>
      ) : null}
      <div className="relative flex items-center">
        {leadingIcon ? (
          <span
            className="pointer-events-none absolute left-3.5 text-[var(--color-text-secondary)]"
            aria-hidden="true"
          >
            {leadingIcon}
          </span>
        ) : null}
        <ShadcnInput
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
          className={cn(
            "h-auto w-full min-h-[44px] rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors",
            "border-[var(--color-border-strong)] focus-visible:border-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/15",
            error &&
              "border-[var(--color-danger)] bg-[var(--color-danger-bg)] focus-visible:border-[var(--color-danger)] focus-visible:ring-[var(--color-danger)]/20",
            Boolean(leadingIcon) && "pl-10",
            Boolean(trailingElement) && "pr-11",
            className
          )}
          {...props}
        />
        {trailingElement ? (
          <span className="absolute right-2 flex items-center">
            {trailingElement}
          </span>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} className="text-xs font-medium text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
});
