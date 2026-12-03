"use client";

import { useEffect, useMemo, useState } from "react";
import {
  List,
  Map as MapIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import type { CategorySlug, ComplaintRecord, ComplaintStatus } from "@/types";
import { ISSUE_CATEGORIES, SOLAPUR_WARDS } from "@/lib/constants";
import {
  mapGrievanceRowToComplaintRecord,
  type GrievanceViewRow,
} from "@/lib/supabase/grievances";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Toast } from "@/components/ui/Toast";
import { ComplaintCard } from "@/components/common/ComplaintCard";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { EmptyState } from "@/components/common/EmptyState";
import { CivicMap } from "@/components/maps/CivicMap";
import { cn } from "@/lib/utils";
import type { ToastMessage } from "@/types";

interface ExploreComplaintsClientProps {
  initialComplaints: ComplaintRecord[];
}

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "submitted", label: "Submitted" },
  { value: "under_review", label: "Under Review" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
];

export function ExploreComplaintsClient({
  initialComplaints,
}: ExploreComplaintsClientProps) {
  const [liveComplaints, setLiveComplaints] = useState<ComplaintRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | "all">("all");
  const [selectedWard, setSelectedWard] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<ComplaintStatus | "all">("all");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [upvotedIds, setUpvotedIds] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    supabase
      .from("vw_grievance_details")
      .select("*")
      .eq("is_public", true)
      .not("title", "is", null)
      .order("grievance_date", { ascending: false })
      .limit(30)
      .then(({ data, error }) => {
        if (!active || error || !data) return;
        setLiveComplaints(
          (data as GrievanceViewRow[]).map(mapGrievanceRowToComplaintRecord)
        );
      });

    return () => {
      active = false;
    };
  }, []);

  const allComplaints = useMemo(() => {
    const seen = new Set<string>();
    const combined: ComplaintRecord[] = [];
    for (const item of [...liveComplaints, ...initialComplaints]) {
      const key = item.referenceId.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    }
    return combined;
  }, [liveComplaints, initialComplaints]);

  const categoryOptions = useMemo(
    () => [
      { value: "all", label: "All Categories" },
      ...ISSUE_CATEGORIES.map((c) => ({ value: c.slug, label: c.name })),
    ],
    []
  );

  const wardOptions = useMemo(
    () => [
      { value: "all", label: "All Solapur Wards" },
      ...SOLAPUR_WARDS.map((w) => ({ value: w.id, label: w.name })),
    ],
    []
  );

  const filteredComplaints = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return allComplaints.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (selectedWard !== "all" && item.wardId !== selectedWard) {
        return false;
      }
      if (selectedStatus !== "all" && item.status !== selectedStatus) {
        return false;
      }
      if (!query) return true;
      return (
        item.referenceId.toLowerCase().includes(query) ||
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.wardName.toLowerCase().includes(query) ||
        item.address.toLowerCase().includes(query)
      );
    });
  }, [
    allComplaints,
    searchQuery,
    selectedCategory,
    selectedWard,
    selectedStatus,
  ]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedWard !== "all" ||
    selectedStatus !== "all";

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedWard("all");
    setSelectedStatus("all");
  };

  const handleToggleUpvote = (id: string) => {
    const currentlyUpvoted = Boolean(upvotedIds[id]);
    setUpvotedIds((prev) => ({
      ...prev,
      [id]: !currentlyUpvoted,
    }));
    const target = allComplaints.find((c) => c.id === id);
    setToast({
      id: `${id}-${Date.now()}`,
      variant: currentlyUpvoted ? "info" : "success",
      title: currentlyUpvoted
        ? "Support vote removed (demo)"
        : "Citizen support recorded (demo)",
      description: target
        ? `${target.referenceId} — Upvote persistence connects to PostgreSQL in Phase 2.`
        : undefined,
    });
  };

  return (
    <div className="space-y-6">
      <DemoNoticeBanner
        title="Live Supabase & Demo Records"
        message="Showing newly submitted public issues from Supabase alongside demonstration complaint records across 10 Solapur wards."
      />

      {/* Search & Filter Controls */}
      <Card padding="md">
        <search>
          <form
            onSubmit={(e) => e.preventDefault()}
            className="space-y-4"
            aria-label="Filter public civic complaints"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-navy)]">
                <SlidersHorizontal
                  className="h-4 w-4 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>Search &amp; Filter Issues</span>
              </div>
              {hasActiveFilters ? (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                >
                  Clear Filters
                </Button>
              ) : null}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <Input
                  id="explore-search"
                  type="search"
                  label="Keyword or Reference ID"
                  placeholder="Search by CC-SOL-2026-0142, road, Saat Rasta..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leadingIcon={<Search className="h-4 w-4" />}
                  autoCorrect="off"
                  spellCheck={false}
                />
              </div>

              <div className="lg:col-span-3">
                <Select
                  id="explore-category"
                  label="Category"
                  value={selectedCategory}
                  onChange={(e) =>
                    setSelectedCategory(e.target.value as CategorySlug | "all")
                  }
                  options={categoryOptions}
                />
              </div>

              <div className="lg:col-span-2">
                <Select
                  id="explore-ward"
                  label="Ward"
                  value={selectedWard}
                  onChange={(e) => setSelectedWard(e.target.value)}
                  options={wardOptions}
                />
              </div>

              <div className="lg:col-span-2">
                <Select
                  id="explore-status"
                  label="Status"
                  value={selectedStatus}
                  onChange={(e) =>
                    setSelectedStatus(e.target.value as ComplaintStatus | "all")
                  }
                  options={STATUS_OPTIONS}
                />
              </div>
            </div>
          </form>
        </search>
      </Card>

      {/* Results Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[var(--color-text-secondary)]">
        <p>
          Showing{" "}
          <span className="font-semibold text-[var(--color-navy)] tabular-nums">
            {filteredComplaints.length}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-[var(--color-navy)] tabular-nums">
            {allComplaints.length}
          </span>{" "}
          public complaints
        </p>

        <div className="flex flex-wrap items-center gap-3">
          {viewMode === "list" ? (
            <p className="hidden text-xs sm:block">
              Click <span className="font-medium text-[var(--color-navy)]">Support</span> to
              test interactive upvote state
            </p>
          ) : (
            <p className="hidden text-xs sm:block">
              Click any Solapur marker to view complaint summary
            </p>
          )}

          <div
            role="group"
            aria-label="Issue display layout toggle"
            className="inline-flex rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[calc(var(--radius-md)-2px)] px-3 py-1.5 text-xs font-semibold transition-colors",
                viewMode === "list"
                  ? "bg-[var(--color-primary)] text-[#FFFFFF]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>List View</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("map")}
              aria-pressed={viewMode === "map"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[calc(var(--radius-md)-2px)] px-3 py-1.5 text-xs font-semibold transition-colors",
                viewMode === "map"
                  ? "bg-[var(--color-primary)] text-[#FFFFFF]"
                  : "text-[var(--color-text-secondary)] hover:text-[var(--color-navy)]"
              )}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Map View</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Grid, Map View, or Empty State */}
      {filteredComplaints.length === 0 ? (
        <EmptyState
          title="No complaints match your current filters"
          description="Try broadening your keyword search or resetting the category, ward, and status filters to view all demonstration records."
          action={
            <Button variant="outline" onClick={handleResetFilters}>
              Reset All Filters
            </Button>
          }
        />
      ) : viewMode === "map" ? (
        <CivicMap
          complaints={filteredComplaints}
          enableClustering
          heightClassName="h-[520px] sm:h-[600px]"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {filteredComplaints.map((complaint) => {
            const isUpvoted = Boolean(upvotedIds[complaint.id]);
            const displayCount = complaint.upvotes + (isUpvoted ? 1 : 0);
            return (
              <ComplaintCard
                key={complaint.id}
                complaint={complaint}
                upvoted={isUpvoted}
                upvoteCount={displayCount}
                onUpvote={handleToggleUpvote}
              />
            );
          })}
        </div>
      )}

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
