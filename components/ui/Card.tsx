import type { ComponentProps } from "react";
import {
  Card as ShadcnCard,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/shadcn/card";
import { cn } from "@/lib/utils";

export type CardPadding = "none" | "sm" | "md" | "lg";

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: "py-0",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export interface CardProps extends ComponentProps<typeof ShadcnCard> {
  padding?: CardPadding;
  interactive?: boolean;
}

export function Card({
  padding = "md",
  interactive = false,
  className,
  children,
  ...props
}: CardProps) {
  return (
    <ShadcnCard
      className={cn(
        "gap-0 bg-[var(--color-surface)] border border-[var(--color-border)] ring-0 rounded-[var(--radius-lg)] shadow-[var(--shadow-xs)] text-inherit",
        interactive &&
          "transition-all duration-150 hover:border-[var(--color-border-strong)] hover:shadow-[var(--shadow-md)]",
        PADDING_CLASSES[padding],
        className
      )}
      {...props}
    >
      {children}
    </ShadcnCard>
  );
}

export {
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
};
