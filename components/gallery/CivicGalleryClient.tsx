git push - u origin backend"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  ShieldCheck,
} from "lucide-react";
import {
  CIVIC_GALLERY_CATEGORIES,
  CIVIC_ISSUES_GALLERY,
  type CivicIssueGalleryItem,
} from "@/lib/data/civic-issues";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/common/EmptyState";
import { CivicIssueCard } from "@/components/gallery/CivicIssueCard";
import {
  GalleryFilters,
  type GalleryFilterOption,
} from "@/components/gallery/GalleryFilters";
import { cn } from "@/lib/utils";

export function CivicGalleryClient() {
  const [selectedCategory, setSelectedCategory] =
    useState<GalleryFilterOption>("All Issues");
  const [activeIssue, setActiveIssue] = useState<CivicIssueGalleryItem | null>(
    null
  );

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {
      "All Issues": CIVIC_ISSUES_GALLERY.length,
    };
    for (const item of CIVIC_ISSUES_GALLERY) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredIssues = useMemo(() => {
    if (selectedCategory === "All Issues") {
      return CIVIC_ISSUES_GALLERY;
    }
    return CIVIC_ISSUES_GALLERY.filter(
      (issue) => issue.category === selectedCategory
    );
  }, [selectedCategory]);

  return (
    <div className="space-y-8">
      <GalleryFilters
        categories={CIVIC_GALLERY_CATEGORIES}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        countsByCategory={countsByCategory}
        totalFiltered={filteredIssues.length}
      />

      {filteredIssues.length === 0 ? (
        <EmptyState
          title="No civic issue examples in this category"
          description="Select another category or reset to All Issues to inspect all 14 visual civic issue examples."
          action={
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedCategory("All Issues")}
            >
              Show All Issues
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredIssues.map((issue) => (
            <CivicIssueCard
              key={issue.id}
              issue={issue}
              onSelect={(selected) => setActiveIssue(selected)}
            />
          ))}
        </div>
      )}

      {/* Civic Issue Details Dialog */}
      <Dialog
        open={Boolean(activeIssue)}
        onOpenChange={(open) => {
          if (!open) {
            setActiveIssue(null);
          }
        }}
      >
        <DialogContent className="p-0 overflow-hidden">
          {activeIssue ? (
            <div>
              <div className="relative aspect-[3/2] w-full bg-[#F5F5F5] dark:bg-[#111C16]">
                <Image
                  src={activeIssue.imagePath}
                  alt={activeIssue.imageAlt}
                  fill
                  sizes="(max-width: 768px) 94vw, 736px"
                  className="object-cover"
                  priority
                />
              </div>

              <div className="space-y-5 p-6">
                <DialogHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge
                      variant="outline"
                      className="rounded-full border-[#DCFCE7] dark:border-[#26382C] bg-[#F0FDF4] dark:bg-[#111C16] px-3 py-0.5 text-xs font-semibold text-[#15803D] dark:text-[#4ADE80]"
                    >
                      {activeIssue.category}
                    </Badge>
                    <span className="font-mono text-xs text-[#737373] dark:text-[#A7B5AA] uppercase">
                      {activeIssue.id}
                    </span>
                  </div>
                  <DialogTitle className="mt-1 text-2xl font-bold text-[#171717] dark:text-[#F1F5F2]">
                    {activeIssue.title}
                  </DialogTitle>
                  <DialogDescription className="text-sm text-[#525252] dark:text-[#A7B5AA]">
                    {activeIssue.description}
                  </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E5E5E5] dark:border-[#26382C] bg-[#FAFAFA] dark:bg-[#111C16] p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#171717] dark:text-[#F1F5F2]">
                      <AlertTriangle
                        className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]"
                        aria-hidden="true"
                      />
                      <span>Common Impact</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#404040] dark:text-[#A7B5AA]">
                      {activeIssue.impact}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#DCFCE7] dark:border-[#228B22]/40 bg-[#F0FDF4]/70 dark:bg-[#111C16] p-4 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#14532D] dark:text-[#4ADE80]">
                      <ClipboardCheck
                        className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]"
                        aria-hidden="true"
                      />
                      <span>Suggested Municipal Action</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#14532D] dark:text-[#F1F5F2]">
                      {activeIssue.suggestedAction}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] dark:border-[#26382C] bg-[#F5F5F5]/70 dark:bg-[#111C16] px-3.5 py-2.5 text-xs text-[#525252] dark:text-[#A7B5AA]">
                  <ShieldCheck
                    className="h-4 w-4 shrink-0 text-[#15803D] dark:text-[#4ADE80]"
                    aria-hidden="true"
                  />
                  <span>
                    Illustrative civic issue example for citizen reference. Viewing this card does not submit a live complaint.
                  </span>
                </div>

                <DialogFooter className="border-t border-[#E5E5E5] dark:border-[#26382C] pt-4 sm:items-center sm:justify-between">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveIssue(null)}
                  >
                    Close Preview
                  </Button>
                  <Link
                    href={`/report?category=${encodeURIComponent(activeIssue.reportSlug)}`}
                    className={cn(
                      buttonVariants({ size: "sm" }),
                      "bg-[#228B22] text-[#FFFFFF] hover:bg-[#14532D]"
                    )}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Report Similar Issue</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </DialogFooter>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
