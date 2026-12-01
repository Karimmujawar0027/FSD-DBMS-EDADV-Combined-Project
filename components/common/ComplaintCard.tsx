import Link from "next/link";
import { ArrowUpRight, Calendar, MapPin, ThumbsUp } from "lucide-react";
import type { ComplaintRecord } from "@/types";
import { Card } from "@/components/ui/Card";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { SeverityBadge, StatusBadge } from "@/components/common/StatusBadge";
import { cn, formatCivicDate } from "@/lib/utils";

export interface ComplaintCardProps {
  complaint: ComplaintRecord;
  upvoted?: boolean;
  upvoteCount?: number;
  onUpvote?: (id: string) => void;
  className?: string;
}

export function ComplaintCard({
  complaint,
  upvoted = false,
  upvoteCount,
  onUpvote,
  className,
}: ComplaintCardProps) {
  const displayUpvotes = upvoteCount ?? complaint.upvotes;

  return (
    <Card
      interactive
      className={cn("flex flex-col justify-between gap-4 h-full", className)}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-medium text-[var(--color-text-secondary)]">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <CategoryIcon category={complaint.category} className="h-4 w-4" />
            </span>
            <span>{complaint.referenceId}</span>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[var(--color-primary)]">
              {complaint.categoryLabel}
            </span>
            <span className="text-slate-300" aria-hidden="true">
              •
            </span>
            <SeverityBadge severity={complaint.severity} />
          </div>
          <h3 className="text-base sm:text-lg font-semibold leading-snug text-[var(--color-navy)]">
            <Link
              href={`/track?ref=${encodeURIComponent(complaint.referenceId)}`}
              className="hover:text-[var(--color-primary)] transition-colors"
            >
              {complaint.title}
            </Link>
          </h3>
          <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] line-clamp-2">
            {complaint.description}
          </p>
        </div>
      </div>

      <div className="space-y-3 pt-3 border-t border-[var(--color-border)]">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-[var(--color-text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{complaint.wardName}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
            <span>{formatCivicDate(complaint.submittedAt)}</span>
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          {onUpvote ? (
            <button
              type="button"
              onClick={() => onUpvote(complaint.id)}
              aria-pressed={upvoted}
              aria-label={`${upvoted ? "Remove support for" : "Upvote"} ${complaint.referenceId} (${displayUpvotes} supporters)`}
              className={cn(
                "inline-flex min-h-[36px] items-center gap-1.5 rounded-[var(--radius-md)] border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                upvoted
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                  : "border-[var(--color-border)] bg-[var(--color-bg-main)] text-[var(--color-text-tertiary)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-bg-secondary)]"
              )}
            >
              <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="tabular-nums">{displayUpvotes}</span>
              <span>{upvoted ? "Supported" : "Support"}</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)] tabular-nums">
              <ThumbsUp className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>{displayUpvotes} citizen supports</span>
            </span>
          )}

          <Link
            href={`/track?ref=${encodeURIComponent(complaint.referenceId)}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] transition-colors"
          >
            <span>Track Details</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </Card>
  );
}
