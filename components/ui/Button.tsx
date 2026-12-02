import type { ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary)] text-[#FAFAFA] border border-transparent hover:bg-[var(--color-primary-hover)] shadow-[var(--shadow-xs)]",
  secondary:
    "bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)] border border-[var(--color-border)] hover:bg-[var(--color-border)]",
  outline:
    "bg-[var(--color-surface)] text-[var(--color-text-primary)] border border-[var(--color-border-strong)] hover:bg-[var(--color-bg-secondary)] shadow-[var(--shadow-xs)]",
  ghost:
    "bg-transparent text-[var(--color-text-tertiary)] border border-transparent hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-text-primary)]",
  danger:
    "bg-[#171717] dark:bg-[#228B22] text-[#FAFAFA] border border-transparent hover:bg-[#0A0A0A] dark:hover:bg-[#166534] shadow-[var(--shadow-xs)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-[38px] px-3.5 py-1.5 text-sm rounded-[var(--radius-md)]",
  md: "min-h-[44px] px-4 py-2 text-sm rounded-[var(--radius-md)]",
  lg: "min-h-[48px] px-6 py-3 text-base rounded-[var(--radius-lg)]",
};

export interface ButtonVariantsOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export function buttonVariants({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonVariantsOptions = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 select-none cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth && "w-full",
    className
  );
}

export interface ButtonProps extends Omit<ButtonPrimitive.Props, "className"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  leftIcon,
  rightIcon,
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="button"
      type={type}
      className={buttonVariants({ variant, size, fullWidth, className })}
      {...props}
    >
      {leftIcon}
      <span>{children}</span>
      {rightIcon}
    </ButtonPrimitive>
  );
}
