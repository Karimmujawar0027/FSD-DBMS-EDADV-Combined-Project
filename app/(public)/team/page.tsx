import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Code2, Layers, Users } from "lucide-react";
import { PLATFORM_META } from "@/lib/constants";
import { TEAM_MEMBERS } from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/common/PageHeader";

export const metadata: Metadata = {
  title: "Team RedField",
  description:
    "Meet Team RedField — the engineers and designers building the CivicCare Smart Public Complaint Management & Analytics Platform.",
};

export default function TeamPage() {
  return (
    <>
      <PageHeader
        eyebrow="Engineering & Design Team"
        title={`Team ${PLATFORM_META.teamName}`}
        description="The collaborative engineering, data visualization, and UI/UX team behind CivicCare for Solapur."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Team" }]}
        actions={
          <Link
            href="/about"
            className={buttonVariants({ variant: "outline", size: "md" })}
          >
            <span>Platform Architecture</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
        {/* Team Summary Banner */}
        <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <Users className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[var(--color-navy)]">
                Team {PLATFORM_META.teamName} — CivicCare Project
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)] max-w-2xl">
                Rebuilding CivicCare from a React + Vite prototype into a scalable
                Next.js App Router platform tailored for Solapur civic workflows.
              </p>
            </div>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-main)] px-3 py-1 text-xs font-semibold text-[var(--color-navy)]">
            <Code2 className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
            <span>4 Core Contributors</span>
          </span>
        </Card>

        {/* Member Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {TEAM_MEMBERS.map((member) => (
            <Card
              key={member.id}
              interactive
              padding="lg"
              className="flex flex-col justify-between gap-5"
            >
              <div className="flex items-start gap-4">
                {/* Clean Monogram Avatar Placeholder */}
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--radius-lg)] border border-[var(--color-primary-border)] bg-[var(--color-navy)] text-base font-bold tracking-wider text-white"
                  aria-hidden="true"
                >
                  {member.initials}
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-bold text-[var(--color-navy)]">
                    {member.name}
                  </h3>
                  <p className="text-sm font-semibold text-[var(--color-primary)]">
                    {member.role}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
                    <Layers className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>{member.focusArea}</span>
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] border-t border-[var(--color-border)] pt-4">
                {member.bio}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
