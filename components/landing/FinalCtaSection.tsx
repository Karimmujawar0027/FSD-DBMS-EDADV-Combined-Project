import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";

export function FinalCtaSection() {
  return (
    <section className="py-16 sm:py-20 bg-[var(--color-navy)] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center space-y-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
            Solapur Civic Participation
          </p>
          <h2 className="text-[28px] sm:text-[38px] font-bold tracking-tight leading-tight text-white">
            Your City. Your Voice. Your Civic Responsibility.
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-slate-300">
            Small reports can create meaningful changes across our communities.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link
              href="/report"
              className={buttonVariants({
                variant: "primary",
                size: "lg",
                className: "w-full sm:w-auto",
              })}
            >
              <span>Report an Issue</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/explore"
              className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-[var(--radius-lg)] border border-slate-600 bg-slate-800/70 px-6 py-3 text-base font-medium text-white transition-colors hover:bg-slate-700"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Explore Complaints</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
