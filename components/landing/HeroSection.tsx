import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  MapPin,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/Card";
import { Progress } from "@/components/ui/progress";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { SeverityBadge, StatusBadge } from "@/components/common/StatusBadge";
import { DEMO_COMPLAINTS } from "@/lib/demo-data";
import { formatCivicDate } from "@/lib/utils";

export function HeroSection() {
  const previewComplaint = DEMO_COMPLAINTS[0];
  const currentStage =
    previewComplaint.timeline.find((stage) => stage.active)?.step ??
    previewComplaint.timeline.filter((stage) => stage.completed).length;
  const progressValue = Math.round(
    (currentStage / previewComplaint.timeline.length) * 100
  );

  return (
    <section
      id="hero"
      className="relative border-b border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-civic-grid opacity-45"
        aria-hidden="true"
      />
      <div className="civic-container relative py-14 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-12 xl:gap-16">
          {/* Left column: Value proposition & CTAs */}
          <div className="space-y-6 animate-civic-fade">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Powered by Civic Participation</span>
            </div>

            <div className="space-y-4">
              <h1 className="max-w-2xl text-[36px] sm:text-[48px] lg:text-[54px] xl:text-[60px] font-bold tracking-tight leading-[1.08] text-[var(--color-navy)]">
                Building a Better Solapur, One Report at a Time.
              </h1>
              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--color-text-secondary)]">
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
          <div className="relative">
            <div
              className="pointer-events-none absolute -inset-4 -z-10 hidden sm:block rounded-3xl bg-[radial-gradient(ellipse_at_top_right,rgba(23,23,23,0.06),transparent_65%)]"
              aria-hidden="true"
            />
            <Card
              padding="none"
              className="overflow-hidden border-[#D4D4D4] dark:border-[#26382C] border-t-2 border-t-[#171717] dark:border-t-[#228B22] bg-[#FFFFFF] dark:bg-[#16231B] shadow-[0_18px_40px_-14px_rgba(10,10,10,0.10),0_4px_12px_-4px_rgba(10,10,10,0.04)] dark:shadow-[var(--shadow-md)] transition-all duration-200 hover:shadow-[0_22px_48px_-14px_rgba(10,10,10,0.14),0_6px_16px_-4px_rgba(10,10,10,0.06)]"
            >
              {/* Panel Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)]/65 px-5 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2 w-2 rounded-full bg-[var(--color-primary)] ring-4 ring-[var(--color-primary-soft)]"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--color-text-secondary)]">
                    Civic Incident Preview (Demo)
                  </span>
                </div>
                <Badge
                  variant="outline"
                  className="h-auto rounded-md border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-navy)] shadow-[var(--shadow-xs)]"
                >
                  {previewComplaint.referenceId}
                </Badge>
              </div>

              <div className="p-5 sm:p-6 space-y-5">
                {/* Category, Severity & Status */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="inline-flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]">
                      <CategoryIcon
                        category={previewComplaint.category}
                        className="h-5 w-5"
                      />
                    </span>
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold text-[var(--color-primary)]">
                        {previewComplaint.categoryLabel}
                      </p>
                      <p className="text-xs text-[var(--color-text-secondary)]">
                        {previewComplaint.assignedDepartment}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <SeverityBadge severity={previewComplaint.severity} />
                    <StatusBadge status={previewComplaint.status} />
                  </div>
                </div>

                {/* Title */}
                <div className="space-y-2 border-t border-[var(--color-border)]/70 pt-4">
                  <h2 className="text-base sm:text-lg font-semibold text-[var(--color-navy)] leading-snug">
                    {previewComplaint.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--color-text-secondary)]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#A3A3A3]" aria-hidden="true" />
                      <span>{previewComplaint.wardName}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Calendar className="h-3.5 w-3.5 text-[#A3A3A3]" aria-hidden="true" />
                      <span>Submitted {formatCivicDate(previewComplaint.submittedAt)}</span>
                    </span>
                  </div>
                </div>

                {/* 4-Step Progress Indicator */}
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)]/90 p-4 space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[var(--color-navy)]">
                        Resolution Progress
                      </span>
                      <Badge
                        variant="outline"
                        className="h-auto rounded-full border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-primary)] tabular-nums"
                      >
                        {progressValue}%
                      </Badge>
                    </div>
                    <span className="font-medium text-[var(--color-text-tertiary)] tabular-nums">
                      Stage {currentStage} of {previewComplaint.timeline.length} • Target SLA {previewComplaint.slaHours}h
                    </span>
                  </div>
                  <Progress
                    value={progressValue}
                    aria-label={`Complaint lifecycle progress: Stage ${currentStage} of ${previewComplaint.timeline.length}`}
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
                    {previewComplaint.timeline.map((stage) => (
                      <div
                        key={stage.step}
                        className="flex items-center gap-1.5 min-w-0"
                      >
                        <span
                          className={
                            stage.completed
                              ? "h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]"
                              : stage.active
                                ? "h-2 w-2 shrink-0 rounded-full bg-[var(--color-navy)] ring-3 ring-[var(--color-border)]"
                                : "h-2 w-2 shrink-0 rounded-full bg-[var(--color-border-strong)]"
                          }
                          aria-hidden="true"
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
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-secondary)]/55 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors hover:border-[var(--color-border-strong)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="relative h-14 w-20 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 80 56"
                        className="h-full w-full"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <rect width="80" height="56" className="fill-[#F5F5F5] dark:fill-[#111C16]" />
                        <path
                          d="M0 18H80M0 38H80M24 0V56M56 0V56"
                          className="stroke-[#D4D4D4] dark:stroke-[#26382C]"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M0 28L80 22"
                          className="stroke-[#737373] dark:stroke-[#A7B5AA]"
                          strokeWidth="2.5"
                        />
                        <circle
                          cx="40"
                          cy="25"
                          r="8"
                          className="fill-[#171717] dark:fill-[#4ADE80]"
                          fillOpacity="0.18"
                        />
                        <circle cx="40" cy="25" r="4" className="fill-[#171717] dark:fill-[#4ADE80]" />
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
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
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
