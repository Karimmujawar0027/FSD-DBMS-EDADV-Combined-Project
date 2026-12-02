import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ComplaintRecord } from "@/types";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
      <div className="hidden md:block">
        <Table className="border-collapse text-left">
          <TableCaption className="sr-only mt-0">{caption}</TableCaption>
          <TableHeader>
            <TableRow className="border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)]/70 hover:bg-[var(--color-bg-secondary)]/70 text-[12px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                Complaint Reference
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                Issue
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                Ward
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                Date
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]">
                Status
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-right text-xs font-semibold text-[var(--color-text-secondary)]">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-[var(--color-border)] text-sm">
            {complaints.map((item) => (
              <TableRow
                key={item.id}
                className="border-[var(--color-border)] transition-colors hover:bg-[var(--color-primary-soft)]/30"
              >
                <TableCell className="px-5 py-4 font-mono text-xs font-semibold text-[var(--color-navy)] whitespace-nowrap">
                  {item.referenceId}
                </TableCell>
                <TableCell className="px-5 py-4 whitespace-normal">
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
                </TableCell>
                <TableCell className="px-5 py-4 text-xs sm:text-sm text-[var(--color-text-tertiary)] whitespace-nowrap">
                  {item.wardName}
                </TableCell>
                <TableCell className="px-5 py-4 text-xs sm:text-sm text-[var(--color-text-secondary)] whitespace-nowrap tabular-nums">
                  {formatCivicDate(item.submittedAt)}
                </TableCell>
                <TableCell className="px-5 py-4 whitespace-nowrap">
                  <StatusBadge status={item.status} />
                </TableCell>
                <TableCell className="px-5 py-4 text-right whitespace-nowrap">
                  <Link
                    href={`/track?ref=${encodeURIComponent(item.referenceId)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
                  >
                    <span>Track</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile stacked view (zero horizontal overflow) */}
      <ul className="divide-y divide-[var(--color-border)] md:hidden">
        {complaints.map((item) => (
          <li key={item.id} className="p-4 space-y-2.5 transition-colors hover:bg-[var(--color-bg-main)]/70">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded border border-[var(--color-border)] bg-[var(--color-bg-main)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--color-navy)]">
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
