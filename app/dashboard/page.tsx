import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  SearchCheck,
  TrendingUp,
} from "lucide-react";
import { DEMO_COMPLAINTS, DEMO_PLATFORM_STATS } from "@/lib/demo-data";
import { PLATFORM_META } from "@/lib/constants";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { ComplaintTable } from "@/components/common/ComplaintTable";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { StatCard, type StatCardAccent } from "@/components/common/StatCard";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Progress } from "@/components/ui/progress";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "CivicCare municipal complaint operations dashboard with collapsible Sidebar-07 navigation.",
};

const STAT_META: Record<
  string,
  { icon: React.ReactNode; accent: StatCardAccent }
> = {
  "total-complaints": {
    icon: <ClipboardList className="h-5 w-5" />,
    accent: "primary",
  },
  "resolved-complaints": {
    icon: <CheckCircle2 className="h-5 w-5" />,
    accent: "success",
  },
  "active-complaints": {
    icon: <Activity className="h-5 w-5" />,
    accent: "warning",
  },
  "resolution-rate": {
    icon: <TrendingUp className="h-5 w-5" />,
    accent: "primary",
  },
};

export default function DashboardPage() {
  const recentComplaints = DEMO_COMPLAINTS.slice(0, 6);
  const resolvedCount = DEMO_COMPLAINTS.filter(
    (item) => item.status === "resolved"
  ).length;
  const resolutionPercent = Math.round(
    (resolvedCount / DEMO_COMPLAINTS.length) * 100
  );

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-[var(--color-bg-main)]">
        <SiteHeader />
        <div className="flex flex-1 flex-col gap-6 p-5 sm:p-8">
          {/* Page Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                {PLATFORM_META.municipality}
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-navy)]">
                CivicCare Operations Dashboard
              </h1>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Monitor Solapur ward activity, track active complaints, and jump directly to triage or analytics.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Link
                href="/track"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <SearchCheck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>Track Complaints</span>
              </Link>
              <Link
                href="/report"
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Report an Issue</span>
              </Link>
            </div>
          </div>

          <DemoNoticeBanner
            title="CivicCare Dashboard Workspace"
            message="Using Sidebar-07 responsive navigation with Phase 1 demonstration complaint data. Collapse the sidebar on desktop or use the top-left trigger on mobile."
          />

          {/* 4 KPI Statistic Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 sm:gap-5">
            {DEMO_PLATFORM_STATS.map((stat) => {
              const meta = STAT_META[stat.id] ?? {
                icon: <ClipboardList className="h-5 w-5" />,
                accent: "primary" as const,
              };
              return (
                <StatCard
                  key={stat.id}
                  label={stat.label}
                  value={stat.value}
                  helperText={stat.helperText}
                  trend={stat.trend}
                  trendPositive={stat.trendPositive}
                  icon={meta.icon}
                  accent={meta.accent}
                />
              );
            })}
          </div>

          {/* Resolution Progress & Quick Navigation Panel */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-[var(--color-navy)]">
                    Active Queue Resolution Progress
                  </h2>
                  <p className="text-xs text-[var(--color-text-secondary)]">
                    Sample closure ratio across featured Solapur ward reports
                  </p>
                </div>
                <Badge
                  variant="outline"
                  className="h-auto rounded-full border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-primary)] tabular-nums"
                >
                  {resolvedCount} of {DEMO_COMPLAINTS.length} Resolved ({resolutionPercent}%)
                </Badge>
              </div>

              <Progress
                value={resolutionPercent}
                aria-label={`Resolved ${resolvedCount} of ${DEMO_COMPLAINTS.length} sample complaints`}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[var(--color-text-secondary)]">
                <span>Target City SLA: 24h–96h by civic category</span>
                <Link
                  href="/analytics"
                  className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
                >
                  <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open Full Analytics</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>

            <Card className="lg:col-span-5 flex flex-col justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-[var(--color-navy)]">
                  Quick Actions
                </h2>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Navigate directly to key CivicCare workflows
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <Link
                  href="/explore"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "justify-between",
                  })}
                >
                  <span>Explore Issues</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/admin/complaints"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "justify-between",
                  })}
                >
                  <span>Admin Triage</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/admin/analytics"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "justify-between",
                  })}
                >
                  <span>SLA Analytics</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  href="/citizen/profile"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "justify-between",
                  })}
                >
                  <span>Settings</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </Card>
          </div>

          {/* Recent Complaint Records Table */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold text-[var(--color-navy)]">
                Recent Complaint Records
              </h2>
              <Link
                href="/explore"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
              >
                <span>View All Records</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <ComplaintTable complaints={recentComplaints} />
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
