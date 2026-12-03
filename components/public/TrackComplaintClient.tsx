"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  FileSearch,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import type { ComplaintRecord } from "@/types";
import { SOLAPUR_MAP_CENTER } from "@/lib/constants";
import { DEMO_COMPLAINTS } from "@/lib/demo-data";
import {
  mapGrievanceRowToComplaintRecord,
  type GrievanceViewRow,
} from "@/lib/supabase/grievances";
import { createClient } from "@/utils/supabase/client";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Progress } from "@/components/ui/progress";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { EmptyState } from "@/components/common/EmptyState";
import { SeverityBadge, StatusBadge } from "@/components/common/StatusBadge";
import { CivicMap } from "@/components/maps/CivicMap";
import {
  formatCoordinates,
  hasExplicitCoordinates,
  resolveComplaintPosition,
} from "@/components/maps/map-utils";
import { cn, formatCivicDate, formatCivicDateTime } from "@/lib/utils";

const QUICK_SAMPLE_REFS = [
  "CC-SOL-2026-0142",
  "CC-SOL-2026-0139",
  "CC-SOL-2026-0148",
  "CC-SOL-2026-0151",
];

export function TrackComplaintClient() {
  const searchParams = useSearchParams();
  const refFromUrl = searchParams.get("ref") ?? "";
  const initialRef = refFromUrl || DEMO_COMPLAINTS[0].referenceId;

  return <TrackComplaintInner key={initialRef} initialRef={initialRef} />;
}

function TrackComplaintInner({ initialRef }: { initialRef: string }) {
  const [query, setQuery] = useState<string>(initialRef);
  const [activeRef, setActiveRef] = useState<string>(initialRef);
  const [remoteComplaint, setRemoteComplaint] =
    useState<ComplaintRecord | null>(null);
  const [isSearchingRemote, setIsSearchingRemote] = useState<boolean>(() => {
    const trimmed = initialRef.trim().toLowerCase();
    return Boolean(
      trimmed &&
        !DEMO_COMPLAINTS.some(
          (c) => c.referenceId.toLowerCase() === trimmed
        )
    );
  });

  const demoMatch: ComplaintRecord | undefined = DEMO_COMPLAINTS.find(
    (c) => c.referenceId.toLowerCase() === activeRef.trim().toLowerCase()
  );

  useEffect(() => {
    const trimmed = activeRef.trim();
    if (!trimmed || demoMatch) {
      return;
    }

    let active = true;
    const supabase = createClient();

    async function lookupGrievance() {
      try {
        const { data, error } = await supabase
          .from("vw_grievance_details")
          .select("*")
          .ilike("reference_id", trimmed)
          .maybeSingle();

        if (!active) return;
        if (!error && data) {
          setRemoteComplaint(
            mapGrievanceRowToComplaintRecord(data as GrievanceViewRow)
          );
        } else {
          setRemoteComplaint(null);
        }
      } catch {
        if (active) setRemoteComplaint(null);
      } finally {
        if (active) setIsSearchingRemote(false);
      }
    }

    void lookupGrievance();

    return () => {
      active = false;
    };
  }, [activeRef, demoMatch]);

  const matchedComplaint: ComplaintRecord | undefined =
    demoMatch ??
    (remoteComplaint &&
    remoteComplaint.referenceId.toLowerCase() === activeRef.trim().toLowerCase()
      ? remoteComplaint
      : undefined);

  const resolutionStage = matchedComplaint
    ? matchedComplaint.timeline.find((step) => step.active)?.step ??
      matchedComplaint.timeline.filter((step) => step.completed).length
    : 0;
  const resolutionProgress = matchedComplaint
    ? Math.round((resolutionStage / matchedComplaint.timeline.length) * 100)
    : 0;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextRef = query.trim();
    const matchesDemo = DEMO_COMPLAINTS.some(
      (c) => c.referenceId.toLowerCase() === nextRef.toLowerCase()
    );
    setRemoteComplaint(null);
    setIsSearchingRemote(Boolean(nextRef && !matchesDemo));
    setActiveRef(nextRef);
  };

  const handleQuickSelect = (refId: string) => {
    setQuery(refId);
    setRemoteComplaint(null);
    setIsSearchingRemote(false);
    setActiveRef(refId);
  };

  return (
    <div className="space-y-6">
      <DemoNoticeBanner
        title="Live Supabase & Demo Tracking"
        message="Enter any citizen-submitted Supabase reference ID (e.g., from My Complaints) or choose one of the demonstration sample IDs below to inspect complaint milestones."
      />

      {/* Reference ID Search */}
      <Card padding="md">
        <search>
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            aria-label="Track complaint by reference ID"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <Input
                  id="track-reference-id"
                  type="search"
                  label="Complaint Reference ID"
                  placeholder="Enter reference ID (e.g., CC-SOL-2026-0142)"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  leadingIcon={<Search className="h-4 w-4" />}
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                Track Status
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-medium text-[var(--color-text-secondary)]">
                Sample Demo IDs:
              </span>
              {QUICK_SAMPLE_REFS.map((refId) => {
                const isSelected =
                  activeRef.trim().toLowerCase() === refId.toLowerCase();
                return (
                  <button
                    key={refId}
                    type="button"
                    onClick={() => handleQuickSelect(refId)}
                    className={cn(
                      "rounded-full border px-3 py-1 font-mono text-xs transition-colors cursor-pointer",
                      isSelected
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)]"
                        : "border-[var(--color-border)] bg-[var(--color-bg-main)] text-[var(--color-text-tertiary)] hover:border-[var(--color-border-strong)]"
                    )}
                  >
                    {refId}
                  </button>
                );
              })}
            </div>
          </form>
        </search>
      </Card>

      {/* Matched Complaint View or Not Found State */}
      {isSearchingRemote && !matchedComplaint ? (
        <Card padding="lg" className="flex items-center justify-center gap-3 py-12">
          <Loader2
            className="h-5 w-5 animate-spin text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <p className="text-sm text-[var(--color-text-secondary)]">
            Looking up {activeRef} in CivicCare Supabase records...
          </p>
        </Card>
      ) : !matchedComplaint ? (
        <EmptyState
          icon={<FileSearch className="h-6 w-6" />}
          title={`No record found for "${activeRef || "empty query"}"`}
          description="Verify your complaint reference ID (e.g., CC-SOL-2026-...) or choose one of the sample demonstration reference IDs above."
          action={
            <Button
              variant="outline"
              onClick={() => handleQuickSelect(DEMO_COMPLAINTS[0].referenceId)}
            >
              Load Sample {DEMO_COMPLAINTS[0].referenceId}
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Summary + 4-Step Timeline */}
          <div className="lg:col-span-8 space-y-6">
            {/* Complaint Information Card */}
            <Card padding="lg" className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--color-border)] pb-5">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded bg-[var(--color-bg-secondary)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-navy)]">
                      {matchedComplaint.referenceId}
                    </span>
                    <StatusBadge status={matchedComplaint.status} />
                    <SeverityBadge severity={matchedComplaint.severity} />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-navy)]">
                    {matchedComplaint.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] px-3.5 py-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <CategoryIcon
                      category={matchedComplaint.category}
                      className="h-4 w-4"
                    />
                  </span>
                  <div className="text-xs">
                    <p className="font-semibold text-[var(--color-navy)]">
                      {matchedComplaint.categoryLabel}
                    </p>
                    <p className="text-[var(--color-text-secondary)]">
                      {matchedComplaint.reporterLabel}
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-sm sm:text-base leading-relaxed text-[var(--color-text-tertiary)]">
                {matchedComplaint.description}
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 pt-2">
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Submitted On
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-navy)] tabular-nums">
                    <Calendar className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>{formatCivicDate(matchedComplaint.submittedAt)}</span>
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Last Updated
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[var(--color-navy)] tabular-nums">
                    <Clock className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>{formatCivicDate(matchedComplaint.updatedAt)}</span>
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-text-secondary)]">
                    Citizen Support
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--color-navy)] tabular-nums">
                    {matchedComplaint.upvotes} upvotes (demo)
                  </p>
                </div>
              </div>
            </Card>

            {/* Four-Step Status Timeline */}
            <Card padding="lg" className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold text-[var(--color-navy)]">
                    Four-Step Action Timeline
                  </h3>
                  <span className="text-xs font-medium text-[var(--color-primary)] tabular-nums">
                    Stage {resolutionStage} of {matchedComplaint.timeline.length} • {resolutionProgress}%
                  </span>
                </div>
                <Progress
                  value={resolutionProgress}
                  aria-label={`Complaint resolution progress: Stage ${resolutionStage} of ${matchedComplaint.timeline.length}`}
                />
              </div>

              <ol className="relative space-y-5 pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--color-border)]">
                {matchedComplaint.timeline.map((step) => (
                  <li key={step.step} className="relative pl-4">
                    <span
                      className={cn(
                        "absolute -left-[24px] top-1 flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold",
                        step.completed
                          ? "border-[#262626] bg-[#262626] text-[#FAFAFA]"
                          : step.active
                            ? "border-[#171717] bg-[#171717] text-[#FAFAFA] ring-4 ring-[#E5E5E5]"
                            : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]"
                      )}
                      aria-hidden="true"
                    >
                      {step.completed ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        step.step
                      )}
                    </span>

                    <div
                      className={cn(
                        "rounded-[var(--radius-md)] border p-4",
                        step.active
                          ? "border-[var(--color-primary-border)] bg-[var(--color-primary-soft)]/50"
                          : "border-[var(--color-border)] bg-[var(--color-bg-main)]/40"
                      )}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--color-navy)]">
                          Step {step.step}: {step.label}
                        </p>
                        <span className="text-xs text-[var(--color-text-secondary)] tabular-nums">
                          {step.timestamp
                            ? formatCivicDateTime(step.timestamp)
                            : "Pending milestone"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[var(--color-text-secondary)]">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </div>

          {/* Right Column: Location, SLA & Evidence Preview */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Location Information */}
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-navy)]">
                  <MapPin className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  <h3>Location Information</h3>
                </div>
                <span className="text-[11px] font-medium text-[var(--color-text-muted)]">
                  Solapur OSM
                </span>
              </div>

              {(() => {
                const resolvedPos = resolveComplaintPosition(matchedComplaint);
                const explicit = hasExplicitCoordinates(matchedComplaint);

                return (
                  <>
                    <CivicMap
                      complaints={[matchedComplaint]}
                      center={
                        resolvedPos
                          ? { lat: resolvedPos.lat, lng: resolvedPos.lng }
                          : SOLAPUR_MAP_CENTER
                      }
                      zoom={explicit ? 15 : 13}
                      heightClassName="h-[220px]"
                      showResetControl={false}
                      missingCoordinatesMessage="Exact GPS pin unavailable; displaying Solapur ward context."
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] px-3 py-2 text-[11px]">
                      <span className="font-mono font-medium text-[var(--color-navy)] tabular-nums">
                        {resolvedPos
                          ? formatCoordinates({
                              lat: resolvedPos.lat,
                              lng: resolvedPos.lng,
                            })
                          : "Coordinates pending"}
                      </span>
                      <span className="text-[var(--color-text-muted)]">
                        {resolvedPos?.isEstimated ? "Approx. demo pin" : "Reported pin"}
                      </span>
                    </div>
                  </>
                );
              })()}

              <dl className="space-y-2.5 text-xs">
                <div>
                  <dt className="font-semibold text-[var(--color-text-secondary)]">
                    Municipal Ward
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-[var(--color-navy)]">
                    {matchedComplaint.wardName}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--color-text-secondary)]">
                    Street Address
                  </dt>
                  <dd className="mt-0.5 text-[var(--color-text-primary)]">
                    {matchedComplaint.address}
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-[var(--color-text-secondary)]">
                    Nearest Landmark
                  </dt>
                  <dd className="mt-0.5 text-[var(--color-text-primary)]">
                    {matchedComplaint.landmark}
                  </dd>
                </div>
              </dl>

              <Link
                href={`/map?ward=${encodeURIComponent(matchedComplaint.wardId)}`}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "w-full justify-between"
                )}
              >
                <span>Open Ward in Live Civic Map</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Card>

            {/* SLA Information */}
            <Card className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-navy)]">
                <ShieldCheck
                  className="h-4 w-4 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <h3>SLA &amp; Department Routing</h3>
              </div>
              <dl className="space-y-3 text-xs">
                <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] pb-2.5">
                  <dt className="inline-flex items-center gap-1.5 text-[var(--color-text-secondary)]">
                    <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Division</span>
                  </dt>
                  <dd className="text-right font-medium text-[var(--color-navy)]">
                    {matchedComplaint.assignedDepartment}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] pb-2.5">
                  <dt className="text-[var(--color-text-secondary)]">Target SLA</dt>
                  <dd className="font-semibold text-[var(--color-primary)] tabular-nums">
                    {matchedComplaint.slaHours} hours
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-[var(--color-text-secondary)]">SLA Target Date</dt>
                  <dd className="font-medium text-[var(--color-navy)] tabular-nums">
                    {formatCivicDate(matchedComplaint.slaTargetDate)}
                  </dd>
                </div>
              </dl>
            </Card>

            {/* Evidence Preview */}
            <Card className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-navy)]">
                <Camera className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <h3>Evidence Preview</h3>
              </div>
              <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--color-border-strong)] bg-[var(--color-bg-main)] p-4 text-center space-y-2">
                <p className="text-xs font-medium text-[var(--color-navy)]">
                  {matchedComplaint.evidenceSummary}
                </p>
                <p className="text-[11px] leading-relaxed text-[var(--color-text-secondary)]">
                  Verified citizen &amp; field-inspector media thumbnails will load
                  from Cloudinary in Phase 2.
                </p>
              </div>
            </Card>
          </aside>
        </div>
      )}
    </div>
  );
}
