"use client";

import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { ISSUE_CATEGORIES, SOLAPUR_WARDS } from "@/lib/constants";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/badge";

export interface MapFilterValues {
  searchQuery: string;
  category: string;
  status: string;
  severity: string;
  wardId: string;
}

export const DEFAULT_MAP_FILTERS: MapFilterValues = {
  searchQuery: "",
  category: "all",
  status: "all",
  severity: "all",
  wardId: "all",
};

interface MapFiltersProps {
  draftFilters: MapFilterValues;
  appliedFilters: MapFilterValues;
  onDraftChange: (next: MapFilterValues) => void;
  onApply: () => void;
  onClear: () => void;
}

export function MapFilters({
  draftFilters,
  appliedFilters,
  onDraftChange,
  onApply,
  onClear,
}: MapFiltersProps) {
  const activeCount = [
    appliedFilters.searchQuery.trim() !== "",
    appliedFilters.category !== "all",
    appliedFilters.status !== "all",
    appliedFilters.severity !== "all",
    appliedFilters.wardId !== "all",
  ].filter(Boolean).length;

  const hasPendingChanges =
    draftFilters.searchQuery !== appliedFilters.searchQuery ||
    draftFilters.category !== appliedFilters.category ||
    draftFilters.status !== appliedFilters.status ||
    draftFilters.severity !== appliedFilters.severity ||
    draftFilters.wardId !== appliedFilters.wardId;

  return (
    <Card className="space-y-4 p-5">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-[var(--color-navy)]"
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-[var(--color-navy)]">
            Map Filters
          </h2>
        </div>
        {activeCount > 0 ? (
          <Badge variant="secondary" className="text-[11px] font-semibold">
            {activeCount} active
          </Badge>
        ) : (
          <span className="text-[11px] text-[var(--color-text-muted)]">
            All Solapur
          </span>
        )}
      </div>

      <form
        className="space-y-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          onApply();
        }}
      >
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-[34px] left-3 z-10 h-4 w-4 text-[var(--color-text-muted)]"
            aria-hidden="true"
          />
          <Input
            id="map-search-location"
            label="Search Location or ID"
            placeholder="e.g. Saat Rasta, Vijapur, CC-SOL..."
            value={draftFilters.searchQuery}
            onChange={(event) =>
              onDraftChange({
                ...draftFilters,
                searchQuery: event.target.value,
              })
            }
            className="pl-9"
          />
        </div>

        <Select
          id="map-filter-category"
          label="Category"
          value={draftFilters.category}
          onChange={(event) =>
            onDraftChange({ ...draftFilters, category: event.target.value })
          }
          options={[
            { value: "all", label: "All Categories" },
            ...ISSUE_CATEGORIES.map((category) => ({
              value: category.slug,
              label: category.name,
            })),
          ]}
        />

        <Select
          id="map-filter-status"
          label="Status"
          value={draftFilters.status}
          onChange={(event) =>
            onDraftChange({ ...draftFilters, status: event.target.value })
          }
          options={[
            { value: "all", label: "All Statuses" },
            { value: "submitted", label: "Submitted" },
            { value: "under_review", label: "Under Review" },
            { value: "in_progress", label: "In Progress" },
            { value: "resolved", label: "Resolved" },
          ]}
        />

        <Select
          id="map-filter-severity"
          label="Priority"
          value={draftFilters.severity}
          onChange={(event) =>
            onDraftChange({ ...draftFilters, severity: event.target.value })
          }
          options={[
            { value: "all", label: "All Priorities" },
            { value: "low", label: "Low" },
            { value: "medium", label: "Medium" },
            { value: "high", label: "High" },
            { value: "critical", label: "Critical" },
          ]}
        />

        <Select
          id="map-filter-ward"
          label="Solapur Ward"
          value={draftFilters.wardId}
          onChange={(event) =>
            onDraftChange({ ...draftFilters, wardId: event.target.value })
          }
          options={[
            { value: "all", label: "All Solapur Wards" },
            ...SOLAPUR_WARDS.map((ward) => ({
              value: ward.id,
              label: ward.name,
            })),
          ]}
        />

        <div className="flex flex-col gap-2 pt-2">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            className="w-full"
          >
            {hasPendingChanges ? "Apply Filters" : "Apply Filters"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onClear}
            className="w-full"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Filters</span>
          </Button>
        </div>
      </form>
    </Card>
  );
}
