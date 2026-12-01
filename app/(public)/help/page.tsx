import type { Metadata } from "next";
import Link from "next/link";
import { FilePlus2, HelpCircle, SearchCheck, ShieldAlert } from "lucide-react";
import { DEMO_FAQ_ITEMS } from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { HelpFaqAccordion } from "@/components/public/HelpFaqAccordion";

export const metadata: Metadata = {
  title: "Help & Citizen Guide",
  description:
    "Guidance on reporting civic issues, tracking complaint reference IDs, understanding SLA targets, and exploring CivicCare FAQs.",
};

export default function HelpPage() {
  return (
    <>
      <PageHeader
        eyebrow="Citizen Support & Guidance"
        title="Help & Frequently Asked Questions"
        description="Everything you need to know about reporting neighborhood issues, tracking status milestones, and using the Phase 1 CivicCare portal."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Help" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
        {/* Reporting & Tracking Instructions */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card className="flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <FilePlus2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-[var(--color-navy)]">
                Reporting Guidance
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                Select the closest category, specify the Solapur ward and landmark,
                and choose an honest severity rating so routing rules prioritize
                active hazards accurately.
              </p>
            </div>
            <Link
              href="/report"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Open Report Form
            </Link>
          </Card>

          <Card className="flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <SearchCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-[var(--color-navy)]">
                Complaint Tracking
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                Use your reference ID (such as{" "}
                <code className="font-mono text-xs">CC-SOL-2026-0142</code>) to
                view all four lifecycle stages, target SLA windows, and assigned
                municipal division.
              </p>
            </div>
            <Link
              href="/track"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Open Tracker
            </Link>
          </Card>

          <Card className="flex flex-col justify-between gap-4">
            <div className="space-y-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-lg font-semibold text-[var(--color-navy)]">
                Support Information
              </h2>
              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                Official municipal helpline and automated email/SMS notifications
                are reserved for Phase 2+. For emergencies, contact local civic
                emergency services directly.
              </p>
            </div>
            <Link
              href="/about"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              View Platform Scope
            </Link>
          </Card>
        </div>

        {/* FAQ Accordion */}
        <HelpFaqAccordion items={DEMO_FAQ_ITEMS} />

        {/* Support Placeholder Notice */}
        <Card className="flex items-start gap-3.5 bg-[var(--color-surface)]">
          <ShieldAlert
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[var(--color-navy)]">
              Phase 1 Support Desk Placeholder
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[var(--color-text-secondary)]">
              CivicCare is currently an academic Phase 1 UI/UX build by Team
              RedField. No live helpdesk tickets, SMS alerts, or municipal email
              dispatches are active in this build.
            </p>
          </div>
        </Card>
      </div>
    </>
  );
}
