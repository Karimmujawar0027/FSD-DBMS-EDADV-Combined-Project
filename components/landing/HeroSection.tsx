import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  MapPin,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { SeverityBadge, StatusBadge } from "@/components/common/StatusBadge";
import { DEMO_COMPLAINTS } from "@/lib/demo-data";
import { formatCivicDate } from "@/lib/utils";

export function HeroSection() {
  const previewComplaint = DEMO_COMPLAINTS[0];

  return (
    <section className="relative border-b border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 bg-civic-grid opacity-45"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left column: Value proposition & CTAs */}
          <div className="lg:col-span-6 space-y-6 animate-civic-fade">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Powered by Civic Participation</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-[36px] sm:text-[48px] lg:text-[54px] xl:text-[58px] font-bold tracking-tight leading-[1.08] text-[var(--color-navy)]">
                Building a Better Solapur, One Report at a Time.
              </h1>
              <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[var(--color-text-secondary)]">
                Report civic issues, track municipal action and help create a
                cleaner, safer and better-connected city through transparent
                civic participation.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
              <Link
                href="/report"
                className={buttonVariants({ variant: "primary", size: "lg" })}
              >
                <span>Report an Issue</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/track"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                <SearchCheck className="h-4 w-4" aria-hidden="true" />
                <span>Track Your Complaint</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-[var(--color-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>Structured 4-stage tracking</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-4 w-4 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span>Ward-indexed analytics for Solapur</span>
              </span>
            </div>
          </div>

          {/* Right column: Realistic Civic Incident Preview Panel */}
          <div className="lg:col-span-6">
            <Card
              padding="none"
              className="overflow-hidden border-[var(--color-border-strong)] shadow-[var(--shadow-lg)]"
            >
              {/* Panel Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)]/70 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Civic Incident Preview (Demo)
                  </span>
                </div>
                <span className="rounded bg-[var(--color-surface)] border border-[var(--color-border)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--color-navy)]">
                  {previewComplaint.referenceId}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Category, Severity & Status */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                      <CategoryIcon
                        category={previewComplaint.category}
                        className="h-5 w-5"
                      />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-[var(--color-primary)]">
                        {previewComplaint.categoryLabel}
                      </p>
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {previewComplaint.assignedDepartment}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={previewComplaint.severity} />
                    <StatusBadge status={previewComplaint.status} />
                  </div>
                </div>

                {/* Title */}
                <div className="space-y-1.5">
                  <h2 className="text-base sm:text-lg font-semibold text-[var(--color-navy)] leading-snug">
                    {previewComplaint.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-text-secondary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>{previewComplaint.wardName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>Submitted {formatCivicDate(previewComplaint.submittedAt)}</span>
                    </span>
                  </div>
                </div>

                {/* 4-Step Progress Indicator */}
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--color-navy)]">
                      Resolution Progress
                    </span>
                    <span className="font-medium text-[var(--color-primary)] tabular-nums">
                      Stage 3 of 4 • Target SLA {previewComplaint.slaHours}h
                    </span>
                  </div>
                  <div
                    className="grid grid-cols-4 gap-2"
                    aria-label="Complaint lifecycle progress: Stage 3 of 4 In Progress"
                  >
                    {previewComplaint.timeline.map((stage) => (
                      <div key={stage.step} className="space-y-1.5">
                        <div
                          className={
                            stage.completed
                              ? "h-2 rounded-full bg-[var(--color-success)]"
                              : stage.active
                                ? "h-2 rounded-full bg-[var(--color-primary)]"
                                : "h-2 rounded-full bg-slate-200"
                          }
                        />
                        <p
                          className={
                            stage.active || stage.completed
                              ? "text-[11px] font-semibold text-[var(--color-navy)] truncate"
                              : "text-[11px] text-[var(--color-text-secondary)] truncate"
                          }
                        >
                          {stage.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Stylized Location / Map Preview Placeholder */}
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-secondary)]/60 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)]"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 80 56"
                        className="h-full w-full"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M0 18H80M0 38H80M24 0V56M56 0V56"
                          stroke="#CBD5E1"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M0 28L80 22"
                          stroke="#94A3B8"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx="40"
                          cy="25"
                          r="8"
                          fill="#1D4ED8"
                          fillOpacity="0.18"
                        />
                        <circle cx="40" cy="25" r="4" fill="#1D4ED8" />
                      </svg>
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-semibold text-[var(--color-navy)] truncate">
                        {previewComplaint.address}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                        Landmark: {previewComplaint.landmark} • Location Preview
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/track?ref=${encodeURIComponent(previewComplaint.referenceId)}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "shrink-0",
                    })}
                  >
                    <span>Inspect Record</span>
                  </Link>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
