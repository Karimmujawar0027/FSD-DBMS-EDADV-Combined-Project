"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, List, Map as MapIcon, MapPin, PlusCircle } from "lucide-react";
import { SOLAPUR_DEFAULT_ZOOM, SOLAPUR_MAP_CENTER, SOLAPUR_WARDS } from "@/lib/constants";
import { DEMO_COMPLAINTS } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import type { ComplaintRecord, MapCoordinate } from "@/types";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ComplaintCard } from "@/components/common/ComplaintCard";
import { EmptyState } from "@/components/common/EmptyState";
import { CivicMap } from "@/components/maps/CivicMap";
import {
  DEFAULT_MAP_FILTERS,
  MapFilters,
  type MapFilterValues,
} from "@/components/maps/MapFilters";
import { MapSummary } from "@/components/maps/MapSummary";

export function LiveMapClient() {
  const searchParams = useSearchParams();
  const wardParam = searchParams.get("ward");
  const validInitialWard = SOLAPUR_WARDS.find((ward) => ward.id === wardParam);
  const initialFilters: MapFilterValues = validInitialWard
    ? { ...DEFAULT_MAP_FILTERS, wardId: validInitialWard.id }
    : DEFAULT_MAP_FILTERS;

  return (
    <LiveMapClientInner
      key={validInitialWard?.id ?? "all"}
      initialFilters={initialFilters}
      initialCenter={validInitialWard?.center ?? SOLAPUR_MAP_CENTER}
      initialZoom={validInitialWard?.center ? 14 : SOLAPUR_DEFAULT_ZOOM}
    />
  );
}

function LiveMapClientInner({
  initialFilters,
  initialCenter,
  initialZoom,
}: {
  initialFilters: MapFilterValues;
  initialCenter: MapCoordinate;
  initialZoom: number;
}) {
  const [draftFilters, setDraftFilters] =
    useState<MapFilterValues>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<MapFilterValues>(initialFilters);
  const [viewMode, setViewMode] = useState<"map" | "list">("map");
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(
    null
  );
  const [mapViewport, setMapViewport] = useState<{
    center: MapCoordinate;
    zoom: number;
  }>({
    center: initialCenter,
    zoom: initialZoom,
  });

  const filteredComplaints = useMemo<ComplaintRecord[]>(() => {
    const query = appliedFilters.searchQuery.trim().toLowerCase();
    return DEMO_COMPLAINTS.filter((complaint) => {
      if (
        appliedFilters.category !== "all" &&
        complaint.category !== appliedFilters.category
      ) {
        return false;
      }
      if (
        appliedFilters.status !== "all" &&
        complaint.status !== appliedFilters.status
      ) {
        return false;
      }
      if (
        appliedFilters.severity !== "all" &&
        complaint.severity !== appliedFilters.severity
      ) {
        return false;
      }
      if (
        appliedFilters.wardId !== "all" &&
        complaint.wardId !== appliedFilters.wardId
      ) {
        return false;
      }
      if (query) {
        const haystack = [
          complaint.referenceId,
          complaint.title,
          complaint.address,
          complaint.landmark,
          complaint.wardName,
          complaint.categoryLabel,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [appliedFilters]);

  const handleApplyFilters = () => {
    setAppliedFilters(draftFilters);
    if (draftFilters.wardId !== "all") {
      const ward = SOLAPUR_WARDS.find((item) => item.id === draftFilters.wardId);
      if (ward?.center) {
        setMapViewport({ center: ward.center, zoom: 14 });
        return;
      }
    }
    setMapViewport({
      center: SOLAPUR_MAP_CENTER,
      zoom: SOLAPUR_DEFAULT_ZOOM,
    });
  };

  const handleClearFilters = () => {
    setDraftFilters(DEFAULT_MAP_FILTERS);
    setAppliedFilters(DEFAULT_MAP_FILTERS);
    setSelectedComplaintId(null);
    setMapViewport({
      center: SOLAPUR_MAP_CENTER,
      zoom: SOLAPUR_DEFAULT_ZOOM,
    });
  };

  return (
    <div className="space-y-6">
      <MapSummary
        filteredComplaints={filteredComplaints}
        totalDatasetCount={DEMO_COMPLAINTS.length}
      />

      {/* Toolbar */}
      <Card padding="sm" className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-main)] px-3 py-1 text-xs font-semibold text-[var(--color-navy)]">
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--color-primary)] opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--color-primary)]" />
            </span>
            Live Map View
          </span>

          <p className="text-sm text-[var(--color-text-secondary)]">
            Showing{" "}
            <span className="font-semibold text-[var(--color-navy)] tabular-nums">
              {filteredComplaints.length}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-[var(--color-navy)] tabular-nums">
              {DEMO_COMPLAINTS.length}
            </span>{" "}
            demonstration complaints in Solapur
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Map view mode toggle"
            className="inline-flex rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode("map")}
              aria-pressed={viewMode === "map"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[calc(var(--radius-md)-2px)] px-3 py-1.5 text-xs font-semibold transition-colors",
                viewMode === "map"
                  ? "bg-[var(--color-primary)] text-[#FFFFFF] shadow-xs"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
              )}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Map View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[calc(var(--radius-md)-2px)] px-3 py-1.5 text-xs font-semibold transition-colors",
                viewMode === "list"
                  ? "bg-[var(--color-primary)] text-[#FFFFFF] shadow-xs"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List View</span>
            </button>
          </div>

          <Link
            href="/report"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pin New Issue</span>
          </Link>
        </div>
      </Card>

      {/* Main Split Workspace: ~25% Filters + ~75% Map */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 xl:items-start">
        <aside className="xl:col-span-3 space-y-4">
          <MapFilters
            draftFilters={draftFilters}
            appliedFilters={appliedFilters}
            onDraftChange={setDraftFilters}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
          />

          <Card className="space-y-3 p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              Pin Contrast Legend
            </h3>
            <div className="space-y-2 text-xs text-[var(--color-text-secondary)]">
              <div className="flex items-center gap-2.5">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-white bg-[#171717] ring-2 ring-[#171717]/20" />
                <span>High / Critical Priority</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-white bg-[#262626] shadow-xs" />
                <span>In Progress</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-white bg-[#404040] shadow-xs" />
                <span>Submitted / Under Review</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-[#525252] bg-[#FFFFFF] shadow-xs" />
                <span>Resolved</span>
              </div>
            </div>
          </Card>
        </aside>

        <section className="xl:col-span-9 space-y-4">
          {filteredComplaints.length === 0 ? (
            <EmptyState
              title="No Solapur complaints match these map filters"
              description="Adjust or clear your active category, priority, ward, or location search filters to inspect reported civic issues."
              action={
                <Button variant="primary" size="sm" onClick={handleClearFilters}>
                  Reset Map Filters
                </Button>
              }
            />
          ) : viewMode === "map" ? (
            <>
              <CivicMap
                complaints={filteredComplaints}
                center={mapViewport.center}
                zoom={mapViewport.zoom}
                selectedComplaintId={selectedComplaintId}
                onSelectComplaint={(complaint) =>
                  setSelectedComplaintId(complaint.id)
                }
                enableClustering
                heightClassName="h-[520px] sm:h-[600px] lg:h-[680px]"
              />
              <div className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-xs text-[var(--color-text-secondary)] sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[var(--color-navy)]" aria-hidden="true" />
                  <span>
                    Click any Solapur marker to inspect complaint metadata, status, and direct tracking link.
                  </span>
                </div>
                <Link
                  href="/explore"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--color-navy)] hover:underline"
                >
                  <span>Open Full Issue Directory</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {filteredComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
