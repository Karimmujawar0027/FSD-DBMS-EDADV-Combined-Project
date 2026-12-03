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
      className="space-y-4 rounded-2xl border border-[#E5E5E5] dark:border-[#26382C] bg-[#FFFFFF] dark:bg-[#16231B] p-4 sm:p-5 shadow-[0_1px_2px_rgba(10,10,10,0.03)]"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#171717] dark:text-[#F1F5F2]">
          <SlidersHorizontal
            className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]"
            aria-hidden="true"
          />
          <span>Filter by Issue Category</span>
        </div>

        <p className="text-sm text-[#525252] dark:text-[#A7B5AA]">
          Showing{" "}
          <span className="font-semibold text-[#171717] dark:text-[#F1F5F2] tabular-nums">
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
                  ? "border-[#228B22] bg-[#228B22] text-[#FFFFFF] shadow-[0_2px_8px_-2px_rgba(34,139,34,0.35)]"
                  : "border-[#E5E5E5] dark:border-[#26382C] bg-[#FAFAFA] dark:bg-[#111C16] text-[#404040] dark:text-[#A7B5AA] hover:border-[#228B22]/50 hover:bg-[#F0FDF4] dark:hover:bg-[#1B2C21] hover:text-[#14532D] dark:hover:text-[#F1F5F2]"
              )}
            >
              <span>{category}</span>
              <span
                className={cn(
                  "inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
                  isActive
                    ? "bg-[#14532D] text-[#DCFCE7]"
                    : "bg-[#EDEDED] dark:bg-[#16231B] text-[#525252] dark:text-[#A7B5AA]"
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
