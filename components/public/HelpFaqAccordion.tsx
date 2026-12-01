"use client";

import { useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/types";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

const CATEGORY_LABELS: Record<FaqItem["category"] | "all", string> = {
  all: "All Topics",
  reporting: "Reporting",
  tracking: "Tracking & SLA",
  platform: "Phase 1 & Demo Data",
  privacy: "Privacy & Team",
};

export function HelpFaqAccordion({ items }: { items: FaqItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<
    FaqItem["category"] | "all"
  >("all");
  const [allExpanded, setAllExpanded] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const visibleItems =
    selectedCategory === "all"
      ? items
      : items.filter((item) => item.category === selectedCategory);

  const handleToggleAll = () => {
    const nextState = !allExpanded;
    setAllExpanded(nextState);
    const container = sectionRef.current;
    if (!container) return;
    container.querySelectorAll("details").forEach((el) => {
      el.open = nextState;
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="faq-heading"
      className="civic-accordion space-y-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="faq-heading"
            className="text-xl sm:text-2xl font-bold text-[var(--color-navy)]"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Filter by topic or expand answers for reporting and tracking workflows.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          aria-expanded={allExpanded}
          onClick={handleToggleAll}
        >
          {allExpanded ? "Collapse All" : "Expand All"}
        </Button>
      </div>

      {/* Topic Filter Pills */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="FAQ categories">
        {(Object.keys(CATEGORY_LABELS) as Array<keyof typeof CATEGORY_LABELS>).map(
          (key) => {
            const active = selectedCategory === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(key)}
                className={cn(
                  "min-h-[36px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-white"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)]"
                )}
              >
                {CATEGORY_LABELS[key]}
              </button>
            );
          }
        )}
      </div>

      {/* Native <details>/<summary> Accordion */}
      <div className="divide-y divide-[var(--color-border)] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-xs)]">
        {visibleItems.map((item) => (
          <details key={item.id} className="group">
            <summary className="flex min-h-[56px] cursor-pointer items-center gap-3 px-5 py-4 text-left text-sm sm:text-base font-semibold text-[var(--color-navy)] hover:bg-[var(--color-bg-main)] transition-colors">
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[var(--color-primary)] -rotate-90 transition-transform duration-200 group-open:rotate-0"
                aria-hidden="true"
              />
              <span>{item.question}</span>
            </summary>
            <div className="px-5 pb-5 pl-12 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {item.answer}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
