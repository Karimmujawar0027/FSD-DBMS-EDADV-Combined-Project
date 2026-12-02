"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { CivicIssueGalleryItem } from "@/lib/data/civic-issues";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export interface CivicIssueCardProps {
  issue: CivicIssueGalleryItem;
  onSelect: (issue: CivicIssueGalleryItem) => void;
  className?: string;
}

export function CivicIssueCard({
  issue,
  onSelect,
  className,
}: CivicIssueCardProps) {
  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] dark:border-[#26382C] bg-[#FFFFFF] dark:bg-[#16231B]",
        "shadow-[0_1px_3px_rgba(10,10,10,0.04)] dark:shadow-[var(--shadow-sm)] transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-[#15803D]/40 dark:hover:border-[#228B22] hover:shadow-[0_12px_28px_-10px_rgba(20,83,45,0.14)]",
        className
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(issue)}
        className="relative block aspect-[3/2] w-full overflow-hidden bg-[#F5F5F5] dark:bg-[#111C16] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#228B22] cursor-pointer"
        aria-label={`View details for ${issue.title}`}
      >
        <Image
          src={issue.imagePath}
          alt={issue.imageAlt}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/20 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
          aria-hidden="true"
        />
      </button>

      <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Badge
              variant="outline"
              className="rounded-full border-[#DCFCE7] dark:border-[#26382C] bg-[#F0FDF4] dark:bg-[#111C16] px-3 py-0.5 text-[11px] font-semibold text-[#15803D] dark:text-[#4ADE80]"
            >
              {issue.category}
            </Badge>
            <span className="font-mono text-[11px] text-[#737373] dark:text-[#A7B5AA] uppercase">
              {issue.id}
            </span>
          </div>

          <h2 className="text-lg font-semibold tracking-tight text-[#171717] dark:text-[#F1F5F2] transition-colors group-hover:text-[#14532D] dark:group-hover:text-[#4ADE80]">
            <button
              type="button"
              onClick={() => onSelect(issue)}
              className="text-left focus-visible:underline cursor-pointer"
            >
              {issue.title}
            </button>
          </h2>

          <p className="text-sm leading-relaxed text-[#525252] dark:text-[#A7B5AA]">
            {issue.description}
          </p>
        </div>

        <div className="border-t border-[#F0F0F0] dark:border-[#26382C] pt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onSelect(issue)}
            className="w-full justify-between border-[#E5E5E5] dark:border-[#26382C] bg-[#FFFFFF] dark:bg-[#111C16] text-[#171717] dark:text-[#F1F5F2] hover:border-[#228B22] hover:bg-[#F0FDF4] dark:hover:bg-[#1B2C21] hover:text-[#14532D] dark:hover:text-[#4ADE80]"
          >
            <span>View Details</span>
            <ArrowUpRight className="h-4 w-4 text-[#15803D] dark:text-[#4ADE80]" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </article>
  );
}
