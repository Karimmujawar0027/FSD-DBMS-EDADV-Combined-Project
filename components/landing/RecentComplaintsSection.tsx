import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEMO_COMPLAINTS } from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/Button";
import { ComplaintTable } from "@/components/common/ComplaintTable";
import { SectionHeading } from "@/components/common/SectionHeading";

export function RecentComplaintsSection() {
  const recentRecords = DEMO_COMPLAINTS.slice(0, 5);

  return (
    <section className="py-16 sm:py-20 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeading
          eyebrow="Public Log (Demo Records)"
          title="Recent Public Complaints"
          description="Sample Solapur ward reports demonstrating reference indexing, department categorization, and live status visibility."
          action={
            <Link
              href="/explore"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <span>Explore All Complaints</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <ComplaintTable complaints={recentRecords} />
      </div>
    </section>
  );
}
