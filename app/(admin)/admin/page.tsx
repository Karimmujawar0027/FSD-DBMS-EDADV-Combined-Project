import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, ClipboardList } from "lucide-react";
import { DEMO_PLATFORM_STATS } from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { StatCard } from "@/components/common/StatCard";

export const metadata: Metadata = {
  title: "Admin Console Overview",
  description:
    "Phase 1 architectural placeholder for the CivicCare Municipal Administrator console.",
};

export default function AdminOverviewPage() {
  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            Municipal Operations Shell
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-navy)]">
            Administrator Overview
          </h1>
        </div>
        <Link
          href="/admin/complaints"
          className={buttonVariants({ variant: "primary", size: "sm" })}
        >
          <span>Open Triage Queue</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <DemoNoticeBanner
        title="Admin Console Foundation (Phase 1)"
        message="This layout establishes the dedicated /(admin) route group. Role-based Auth.js guards, status mutation endpoints, and department assignment actions will be implemented in Phase 2."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label={DEMO_PLATFORM_STATS[0].label}
          value={DEMO_PLATFORM_STATS[0].value}
          helperText="Demo queue volume"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label={DEMO_PLATFORM_STATS[2].label}
          value={DEMO_PLATFORM_STATS[2].value}
          helperText="Pending municipal action"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label={DEMO_PLATFORM_STATS[3].label}
          value={DEMO_PLATFORM_STATS[3].value}
          helperText="Sample SLA compliance"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      <Card padding="lg" className="space-y-2">
        <h2 className="text-base font-semibold text-[var(--color-navy)]">
          Phase 2 Readiness Checklist
        </h2>
        <p className="text-sm text-[var(--color-text-secondary)]">
          Dedicated routes for complaint triage (`/admin/complaints`) and
          departmental SLA analytics (`/admin/analytics`) are pre-wired under the
          isolated admin layout.
        </p>
      </Card>
    </div>
  );
}
