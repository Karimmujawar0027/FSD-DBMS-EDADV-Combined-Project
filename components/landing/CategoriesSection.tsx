import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { ISSUE_CATEGORIES } from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { ScrollReveal } from "@/components/common/ScrollReveal";
import { SectionHeading } from "@/components/common/SectionHeading";

export function CategoriesSection() {
  return (
    <section
      id="categories"
      className="py-16 sm:py-20 border-b border-[var(--color-border)] bg-[var(--color-bg-main)]"
    >
      <ScrollReveal>
        <div className="civic-container space-y-10">
        <SectionHeading
          eyebrow="Department Taxonomy"
          title="Civic Issue Categories"
          description="Select an issue category to jump straight to the complaint reporting form with the municipal division pre-selected."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {ISSUE_CATEGORIES.map((category) => (
            <Card
              key={category.slug}
              interactive
              className="flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <Image
                    src={category.illustrationPath}
                    alt={`${category.name} illustration`}
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-[var(--radius-lg)]"
                  />
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-main)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
                    <Clock className="h-3 w-3 text-[#A3A3A3]" aria-hidden="true" />
                    <span>Target SLA: {category.slaHours}h</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-semibold text-[var(--color-navy)]">
                    {category.name}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {category.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[var(--color-border)] pt-4">
                <span className="text-xs font-medium text-[var(--color-text-secondary)] truncate">
                  {category.department}
                </span>
                <Link
                  href={`/report?category=${category.slug}`}
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)] transition-colors"
                >
                  <span>Report Issue</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
