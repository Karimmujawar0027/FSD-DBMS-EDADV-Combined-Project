import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { ScrollReveal } from "@/components/common/ScrollReveal";

export function FinalCtaSection() {
  return (
    <section
      id="get-started"
      className="py-16 sm:py-20 bg-[#171717] dark:bg-[#111C16] dark:border-t dark:border-[#26382C] text-[#FAFAFA]"
    >
      <ScrollReveal>
        <div className="civic-container">
        <div className="mx-auto max-w-4xl text-center space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3] dark:text-[#4ADE80]">
            Solapur Civic Participation
          </p>
          <h2 className="text-[28px] sm:text-[38px] font-bold tracking-tight leading-tight text-[#FAFAFA]">
            Your City. Your Voice. Your Civic Responsibility.
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-[#D4D4D4] dark:text-[#A7B5AA]">
            Small reports can create meaningful changes across our communities.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link
              href="/report"
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-[var(--radius-lg)] bg-[#FAFAFA] dark:bg-[#228B22] px-6 py-3 text-base font-semibold text-[#171717] dark:text-[#FFFFFF] shadow-[var(--shadow-xs)] transition-colors hover:bg-[#E5E5E5] dark:hover:bg-[#166534]"
            >
              <span>Report an Issue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/explore"
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-[#404040] dark:border-[#26382C] bg-[#262626] dark:bg-[#16231B] px-6 py-3 text-base font-medium text-[#FAFAFA] transition-colors hover:bg-[#404040] dark:hover:bg-[#1D2E24]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Explore Complaints</span>
            </Link>
          </div>
        </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
