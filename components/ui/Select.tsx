"use client";

import type { ChangeEvent } from "react";
import { Label } from "@/components/ui/label";
import {
  Select as ShadcnSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/shadcn/select";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  id?: string;
  name?: string;
  label?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  options: SelectOption[];
  placeholder?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLSelectElement>) => void;
  className?: string;
  wrapperClassName?: string;
}

export function Select({
  id,
  name,
  label,
  hint,
  error,
  required,
  disabled,
  options,
  placeholder,
  value = "",
  onChange,
  className,
  wrapperClassName,
}: SelectProps) {
  const hintId = id && hint ? `${id}-hint` : undefined;
  const errorId = id && error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const selectedOption = options.find((option) => option.value === value);

  const handleValueChange = (nextValue: string | null) => {
    if (!onChange) return;
    const resolvedValue = nextValue ?? "";
    const syntheticEvent = {
      target: { value: resolvedValue, name: name ?? "" },
      currentTarget: { value: resolvedValue, name: name ?? "" },
    } as ChangeEvent<HTMLSelectElement>;
    onChange(syntheticEvent);
  };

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
      <ShadcnSelect
        name={name}
        required={required}
        disabled={disabled}
        value={value === "" ? null : value}
        onValueChange={handleValueChange}
      >
        <SelectTrigger
          id={id}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
          className={cn(
            "h-auto w-full min-h-[44px] rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-3.5 py-2.5 text-base sm:text-sm text-[var(--color-text-primary)] transition-colors",
            "border-[var(--color-border-strong)] focus-visible:border-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]/15",
            "data-placeholder:text-[var(--color-text-muted)]",
            error &&
              "border-[var(--color-danger)] bg-[var(--color-danger-bg)] focus-visible:border-[var(--color-danger)] focus-visible:ring-[var(--color-danger)]/20",
            className
          )}
        >
          <SelectValue placeholder={placeholder}>
            {selectedOption ? selectedOption.label : placeholder}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-[var(--shadow-md)]">
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </ShadcnSelect>
      {error ? (
        <p id={errorId} className="text-xs font-medium text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
