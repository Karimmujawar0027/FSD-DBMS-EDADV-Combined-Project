"use client";

import { SlidersHorizontal } from "lucide-react";
import type { CivicIssueGalleryCategory } from "@/lib/data/civic-issues";
import { cn } from "@/lib/utils";

export type GalleryFilterOption = "All Issues" | CivicIssueGalleryCategory;

export interface GalleryFiltersProps {
  categories: GalleryFilterOption[];
  selectedCategory: GalleryFilterOption;
  onSelectCategory: (category: GalleryFilterOption) => void;
  countsByCategory: Record<string, number>;
  totalFiltered: number;
}

export function GalleryFilters({
  categories,
  selectedCategory,
  onSelectCategory,
  countsByCategory,
  totalFiltered,
}: GalleryFiltersProps) {
  return (
    <section
      aria-label="Civic issue category filters"
      className="space-y-4 rounded-2xl border border-[#E5E5E5] bg-[#FFFFFF] p-4 sm:p-5 shadow-[0_1px_2px_rgba(10,10,10,0.03)]"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
          <SlidersHorizontal
            className="h-4 w-4 text-[#15803D]"
            aria-hidden="true"
          />
          <span>Filter by Issue Category</span>
        </div>

        <p className="text-sm text-[#525252]">
          Showing{" "}
          <span className="font-semibold text-[#171717] tabular-nums">
            {totalFiltered}
          </span>{" "}
          {totalFiltered === 1 ? "civic issue" : "civic issues"}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Issue categories"
        className="flex flex-wrap gap-2"
      >
        {categories.map((category) => {
          const isActive = selectedCategory === category;
          const count = countsByCategory[category] ?? 0;

          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectCategory(category)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-all cursor-pointer",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]",
                isActive
                  ? "border-[#15803D] bg-[#15803D] text-[#FFFFFF] shadow-[0_2px_8px_-2px_rgba(21,128,61,0.35)]"
                  : "border-[#E5E5E5] bg-[#FAFAFA] text-[#404040] hover:border-[#15803D]/40 hover:bg-[#F0FDF4] hover:text-[#14532D]"
              )}
            >
              <span>{category}</span>
              <span
                className={cn(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
                  isActive
                    ? "bg-[#14532D] text-[#DCFCE7]"
                    : "bg-[#EDEDED] text-[#525252]"
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
