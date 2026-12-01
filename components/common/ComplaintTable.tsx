import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ComplaintRecord } from "@/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import { cn, formatCivicDate } from "@/lib/utils";

export interface ComplaintTableProps {
  complaints: ComplaintRecord[];
  caption?: string;
  className?: string;
}

export function ComplaintTable({
  complaints,
  caption = "Demonstration public complaint records",
  className,
}: ComplaintTableProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]",
        className
      )}
    >
      {/* Desktop / Tablet structured table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)]/70 text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              <th scope="col" className="px-5 py-3.5">
                Complaint Reference
              </th>
              <th scope="col" className="px-5 py-3.5">
                Issue
              </th>
              <th scope="col" className="px-5 py-3.5">
                Ward
              </th>
              <th scope="col" className="px-5 py-3.5">
                Date
              </th>
              <th scope="col" className="px-5 py-3.5">
                Status
              </th>
              <th scope="col" className="px-5 py-3.5 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)] text-sm">
            {complaints.map((item) => (
              <tr
                key={item.id}
                className="transition-colors hover:bg-[var(--color-bg-main)]"
              >
                <td className="px-5 py-4 font-mono text-xs font-semibold text-[var(--color-navy)] whitespace-nowrap">
                  {item.referenceId}
                </td>
                <td className="px-5 py-4">
                  <div className="max-w-md space-y-0.5">
                    <Link
                      href={`/track?ref=${encodeURIComponent(item.referenceId)}`}
                      className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-primary)] transition-colors"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {item.categoryLabel}
                    </p>
                  </div>
                </td>
                <td className="px-5 py-4 text-xs sm:text-sm text-[var(--color-text-tertiary)] whitespace-nowrap">
                  {item.wardName}
                </td>
                <td className="px-5 py-4 text-xs sm:text-sm text-[var(--color-text-secondary)] whitespace-nowrap tabular-nums">
                  {formatCivicDate(item.submittedAt)}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-5 py-4 text-right whitespace-nowrap">
                  <Link
                    href={`/track?ref=${encodeURIComponent(item.referenceId)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
                  >
                    <span>Track</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked view (zero horizontal overflow) */}
      <ul className="divide-y divide-[var(--color-border)] md:hidden">
        {complaints.map((item) => (
          <li key={item.id} className="p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--color-navy)]">
                {item.referenceId}
              </span>
              <StatusBadge status={item.status} />
            </div>
            <div className="space-y-1">
              <Link
                href={`/track?ref=${encodeURIComponent(item.referenceId)}`}
                className="block text-sm font-semibold text-[var(--color-text-primary)] hover:text-[var(--color-primary)]"
              >
                {item.title}
              </Link>
              <p className="text-xs text-[var(--color-primary)] font-medium">
                {item.categoryLabel}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-[var(--color-text-secondary)]">
              <span>{item.wardName}</span>
              <span className="tabular-nums">{formatCivicDate(item.submittedAt)}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
