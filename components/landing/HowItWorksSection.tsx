import {
  BadgeCheck,
  ClipboardCheck,
  FilePlus2,
  Wrench,
} from "lucide-react";
import { WORKFLOW_STEPS } from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { ScrollReveal } from "@/components/common/ScrollReveal";
import { SectionHeading } from "@/components/common/SectionHeading";

const WORKFLOW_ICONS = {
  FilePlus2: FilePlus2,
  ClipboardCheck: ClipboardCheck,
  Wrench: Wrench,
  BadgeCheck: BadgeCheck,
} as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="py-16 sm:py-20 border-b border-[var(--color-border)] bg-[var(--color-surface)]"
    >
      <ScrollReveal>
        <div className="civic-container space-y-10">
        <SectionHeading
          eyebrow="Transparent Workflow"
          title="How CivicCare Works"
          description="Every civic report follows a four-stage lifecycle designed for ward-level accountability from submission to citizen confirmation."
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = WORKFLOW_ICONS[item.iconName];
            return (
              <Card
                key={item.step}
                className="relative flex flex-col gap-4 bg-[var(--color-bg-main)]/50"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span className="font-mono text-xs font-bold tracking-wider text-[#A3A3A3]">
                    STEP {item.step}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-semibold text-[var(--color-navy)]">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {item.description}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
