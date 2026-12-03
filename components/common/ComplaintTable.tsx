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
        "overflow-hidden rounded-[var(--radius-lg)] border border-[#E5E5E5] dark:border-[#26382C] bg-[#FFFFFF] dark:bg-[#16231B] shadow-[var(--shadow-xs)]",
        className
      )}
    >
      {/* Desktop / Tablet structured table */}
      <div className="hidden md:block">
        <Table className="border-collapse text-left">
          <TableCaption className="sr-only mt-0">{caption}</TableCaption>
          <TableHeader>
            <TableRow className="border-b border-[#E5E5E5] dark:border-[#26382C] bg-[#F5F5F5] dark:bg-[#111C16] hover:bg-[#F5F5F5] dark:hover:bg-[#111C16] text-[12px] font-semibold uppercase tracking-wider text-[#737373] dark:text-[#A7B5AA]">
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[#737373] dark:text-[#A7B5AA]">
                Complaint Reference
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[#737373] dark:text-[#A7B5AA]">
                Issue
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[#737373] dark:text-[#A7B5AA]">
                Ward
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[#737373] dark:text-[#A7B5AA]">
                Date
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-xs font-semibold text-[#737373] dark:text-[#A7B5AA]">
                Status
              </TableHead>
              <TableHead scope="col" className="h-auto px-5 py-3.5 text-right text-xs font-semibold text-[#737373] dark:text-[#A7B5AA]">
                Action
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-[#E5E5E5] dark:divide-[#26382C] text-sm">
            {complaints.map((item) => (
              <TableRow
                key={item.id}
                className="border-[#E5E5E5] dark:border-[#26382C] transition-colors hover:bg-[#F5F5F5] dark:hover:bg-[#111C16]"
              >
                <TableCell className="px-5 py-4 font-mono text-xs font-semibold text-[var(--color-navy)] whitespace-nowrap">
                  {item.referenceId}
                </TableCell>
                <TableCell className="px-5 py-4 whitespace-normal">
                  <div className="max-w-2xl space-y-0.5">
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
