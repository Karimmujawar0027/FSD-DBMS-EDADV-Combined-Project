import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Cpu,
  Eye,
  Layers,
  ShieldCheck,
  Target,
} from "lucide-react";
import { PLATFORM_META, WORKFLOW_STEPS } from "@/lib/constants";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/common/PageHeader";
import { SectionHeading } from "@/components/common/SectionHeading";

export const metadata: Metadata = {
  title: "About CivicCare",
  description:
    "Learn about CivicCare's mission, objectives, transparent workflow, and modern Next.js technology architecture for Solapur.",
};

const OBJECTIVES = [
  {
    title: "Structured Grievance Intake",
    description:
      "Standardize civic reports by issue category, severity, and Solapur ward so complaints reach the right municipal division without manual sorting delays.",
    Icon: Layers,
  },
  {
    title: "End-to-End Lifecycle Visibility",
    description:
      "Give residents a clear four-stage timeline from submission to resolution confirmation using a single reference ID.",
    Icon: Eye,
  },
  {
    title: "Ward-Level Civic Intelligence",
    description:
      "Aggregate issue trends by category and ward to surface recurring infrastructure bottlenecks and support data-driven municipal planning.",
    Icon: BarChart3,
  },
  {
    title: "Privacy & Accountability Balance",
    description:
      "Support anonymous reporting and public/private visibility controls while maintaining auditable SLA targets across municipal departments.",
    Icon: ShieldCheck,
  },
];

const TECH_STACK = [
  {
    layer: "Frontend & Routing",
    stack: "Next.js 16 App Router, React 19, TypeScript (Strict Mode)",
    status: "Active in Phase 1",
  },
  {
    layer: "Design System & UI",
    stack: "Tailwind CSS v4, Civic Precision Design Tokens, Lucide Icons, Inter",
    status: "Active in Phase 1",
  },
  {
    layer: "Visualization & Validation",
    stack: "Recharts Responsive Charts & Zod Schema Definitions",
    status: "Active in Phase 1",
  },
  {
    layer: "Database & Authentication",
    stack: "PostgreSQL, Prisma ORM, Auth.js, Cloudinary Media Storage",
    status: "Scheduled Phase 2+",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Platform Overview"
        title="About CivicCare"
        description={`A structured Smart Public Complaint Management & Analytics Platform built by Team ${PLATFORM_META.teamName} for ${PLATFORM_META.municipality}, ${PLATFORM_META.region}.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        actions={
          <Link
            href="/team"
            className={buttonVariants({ variant: "outline", size: "md" })}
          >
            <span>Meet Team {PLATFORM_META.teamName}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-14">
        {/* Introduction & Mission */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card padding="lg" className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              CivicCare Introduction
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-navy)]">
              Bridging Citizens and Municipal Execution with Clarity
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--color-text-secondary)]">
              Urban service delivery depends on timely reporting and clear
              accountability. CivicCare transforms fragmented neighborhood
              complaints—ranging from road potholes and water leakages to street
              lighting and sanitation—into structured, trackable municipal records.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-[var(--color-text-secondary)]">
              Rebuilt from the ground up using the Next.js App Router, Phase 1
              establishes a scalable, accessible, and responsive Civic Precision
              interface engineered for future database, authentication, and GIS
              integrations.
            </p>
          </Card>

          <Card
            padding="lg"
            className="lg:col-span-5 bg-[#171717] text-[#FAFAFA] border-[#262626] space-y-4 flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[#404040] bg-[#262626] text-[#FAFAFA]">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="text-xl font-bold text-[#FAFAFA]">Project Mission</h2>
              <p className="text-sm leading-relaxed text-[#D4D4D4]">
                To empower every resident of Solapur with a transparent, effortless
                way to report civic issues, monitor municipal turnaround times, and
                participate in measurable neighborhood improvement.
              </p>
            </div>
            <div className="border-t border-[#262626] pt-4 text-xs text-[#A3A3A3]">
              Target Organization: {PLATFORM_META.municipality} • Academic Prototype
            </div>
          </Card>
        </section>

        {/* Core Objectives */}
        <section className="space-y-8">
          <SectionHeading
            eyebrow="Strategic Goals"
            title="Core Platform Objectives"
            description="Designed around municipal engineering workflows, citizen usability, and public data clarity."
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {OBJECTIVES.map(({ title, description, Icon }) => (
              <Card key={title} className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-[var(--color-navy)]">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {description}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* Platform Workflow & Transparency */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card padding="lg" className="lg:col-span-7 space-y-5">
            <h2 className="text-xl font-bold text-[var(--color-navy)]">
              Standardized Platform Workflow
            </h2>
            <ol className="space-y-4">
              {WORKFLOW_STEPS.map((step) => (
                <li
                  key={step.step}
                  className="flex items-start gap-3.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-4"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] font-mono text-xs font-bold text-white">
                    {step.step}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-[var(--color-navy)]">
                      {step.title}
                    </p>
                    <p className="text-xs sm:text-sm text-[var(--color-text-secondary)]">
                      {step.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card padding="lg" className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className="h-5 w-5 text-[var(--color-success)]"
                aria-hidden="true"
              />
              <h2 className="text-xl font-bold text-[var(--color-navy)]">
                Transparency &amp; Accountability
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
              CivicCare separates citizen-facing clarity from administrative
              execution while keeping every public milestone verifiable:
            </p>
            <ul className="space-y-3 text-sm text-[var(--color-text-tertiary)]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>
                  Deterministic reference IDs (`CC-SOL-YYYY-XXXX`) for tracking
                  without requiring account login.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>
                  Category-specific SLA targets (24h–96h) surfaced directly on
                  every complaint timeline.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>
                  Public analytics dashboard highlighting ward completion rates and
                  recurring hotspots.
                </span>
              </li>
            </ul>
          </Card>
        </section>

        {/* Technology Overview */}
        <section className="space-y-6">
          <SectionHeading
            eyebrow="Engineering Architecture"
            title="Technology Overview"
            description="Built with Server Components by default and clean domain boundaries ready for Phase 2 backend integration."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TECH_STACK.map((item) => (
              <Card key={item.layer} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)]">
                    <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.layer}</span>
                  </div>
                  <p className="text-sm font-semibold text-[var(--color-navy)] leading-snug">
                    {item.stack}
                  </p>
                </div>
                <span className="inline-flex w-fit rounded-full border border-[var(--color-border)] bg-[var(--color-bg-main)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
                  {item.status}
                </span>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
