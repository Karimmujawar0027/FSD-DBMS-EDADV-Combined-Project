import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageHeaderProps {
  title: string;
  description: string;
  eyebrow?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: ReactNode;
  badge?: ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  eyebrow,
  breadcrumbs,
  actions,
  badge,
  className,
}: PageHeaderProps) {
  return (
    <section
      className={cn(
        "border-b border-[var(--color-border)] bg-[var(--color-surface)]",
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        {breadcrumbs && breadcrumbs.length > 0 ? (
          <nav aria-label="Breadcrumb" className="mb-4">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
              {breadcrumbs.map((crumb, index) => (
                <li key={crumb.label} className="inline-flex items-center gap-1.5">
                  {index > 0 ? (
                    <ChevronRight className="h-3.5 w-3.5 text-[#A3A3A3]" aria-hidden="true" />
                  ) : null}
                  {crumb.href ? (
                    <Link
                      href={crumb.href}
                      className="hover:text-[var(--color-primary)] transition-colors"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-[var(--color-text-primary)]">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              {eyebrow ? (
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                  {eyebrow}
                </span>
              ) : null}
              {badge}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[var(--color-navy)]">
              {title}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--color-text-secondary)]">
              {description}
            </p>
          </div>
          {actions ? (
            <div className="flex flex-wrap items-center gap-3 shrink-0">{actions}</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
