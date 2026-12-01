import { forwardRef, type SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: SelectOption[];
  placeholder?: string;
  wrapperClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    id,
    label,
    hint,
    error,
    required,
    options,
    placeholder,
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
        <label
          htmlFor={id}
          className="text-sm font-medium text-[var(--color-text-primary)]"
        >
          {label}
          {required ? (
            <span className="ml-1 text-[var(--color-danger)]" aria-hidden="true">
              *
            </span>
          ) : null}
        </label>
      ) : null}
      {hint ? (
        <span id={hintId} className="text-xs text-[var(--color-text-secondary)]">
          {hint}
        </span>
      ) : null}
      <div className="relative">
        <select
          ref={ref}
          id={id}
          required={required}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
          className={cn(
            "w-full min-h-[44px] appearance-none rounded-[var(--radius-md)] border bg-[var(--color-surface)] pl-3.5 pr-10 py-2.5 text-base sm:text-sm text-[var(--color-text-primary)] transition-colors",
            "border-[var(--color-border-strong)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/15",
            error &&
              "border-[var(--color-danger)] bg-[var(--color-danger-bg)]/40 focus:border-[var(--color-danger)] focus:ring-[var(--color-danger)]/15",
            className
          )}
          {...props}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-secondary)]"
          aria-hidden="true"
        />
      </div>
      {error ? (
        <p id={errorId} className="text-xs font-medium text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
});
