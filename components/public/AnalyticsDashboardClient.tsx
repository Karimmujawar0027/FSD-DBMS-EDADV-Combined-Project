"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  MapPin,
} from "lucide-react";
import type { AnalyticsTimeRange } from "@/types";
import { SOLAPUR_WARDS } from "@/lib/constants";
import {
  DEMO_ANALYTICS_TRENDS,
  DEMO_CATEGORY_DISTRIBUTION,
  DEMO_COMPLAINTS,
  DEMO_WARD_DISTRIBUTION,
} from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/Button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/Card";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { StatCard } from "@/components/common/StatCard";
import { CivicMap } from "@/components/maps/CivicMap";
import type { WardMapSummary } from "@/components/maps/map-utils";
import { cn } from "@/lib/utils";

const TIME_RANGES: Array<{ value: AnalyticsTimeRange; label: string }> = [
  { value: "3m", label: "Last 3 Months" },
  { value: "6m", label: "Last 6 Months" },
  { value: "12m", label: "Last 12 Months" },
];

const EMPTY_SUBSCRIBE = () => () => {};

export function AnalyticsDashboardClient() {
  const { resolvedTheme } = useTheme();
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>("6m");
  const mounted = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

  const isDark = mounted && resolvedTheme === "dark";
  const chartColors = {
    grid: isDark ? "#26382C" : "#E5E5E5",
    tick: isDark ? "#A7B5AA" : "#737373",
    categoryLabel: isDark ? "#F1F5F2" : "#171717",
    axisLine: isDark ? "#26382C" : "#D4D4D4",
    tooltipBg: isDark ? "#16231B" : "#FFFFFF",
    tooltipBorder: isDark ? "#26382C" : "#E5E5E5",
    tooltipText: isDark ? "#F1F5F2" : "#171717",
    submittedStroke: isDark ? "#4ADE80" : "#262626",
    submittedFill: isDark ? "#228B22" : "#E5E5E5",
    resolvedStroke: isDark ? "#A7B5AA" : "#737373",
    resolvedFill: isDark ? "#16231B" : "#F5F5F5",
    barPrimary: isDark ? "#228B22" : "#262626",
    barSecondary: isDark ? "#4ADE80" : "#A3A3A3",
    barPending: isDark ? "#26382C" : "#D4D4D4",
  };

  const trendData = DEMO_ANALYTICS_TRENDS[timeRange];

  const rangeMetrics = useMemo(() => {
    const totalSubmitted = trendData.reduce((acc, item) => acc + item.submitted, 0);
    const totalResolved = trendData.reduce((acc, item) => acc + item.resolved, 0);
    const totalActive = totalSubmitted - totalResolved;
    const rate =
      totalSubmitted > 0
        ? ((totalResolved / totalSubmitted) * 100).toFixed(1)
        : "0.0";

    return {
      totalSubmitted: totalSubmitted.toLocaleString("en-IN"),
      totalResolved: totalResolved.toLocaleString("en-IN"),
      totalActive: totalActive.toLocaleString("en-IN"),
      resolutionRate: `${rate}%`,
    };
  }, [trendData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <DemoNoticeBanner
          className="flex-1"
          message="All KPI figures, trends, category counts, and ward distributions below are demonstration datasets prepared for Phase 1 visualization validation."
        />

        {/* Time Range Selector */}
        <div
          role="group"
          aria-label="Analytics time range"
          className="inline-flex shrink-0 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1 shadow-[var(--shadow-xs)]"
        >
          {TIME_RANGES.map((option) => {
            const active = timeRange === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTimeRange(option.value)}
                aria-pressed={active}
                className={cn(
                  "min-h-[36px] rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap",
                  active
                    ? "bg-[var(--color-primary)] text-white"
                    : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-navy)]"
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
        <StatCard
          label="Reports in Period"
          value={rangeMetrics.totalSubmitted}
          helperText={`Selected window (${timeRange.toUpperCase()} demo)`}
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Resolved in Period"
          value={rangeMetrics.totalResolved}
          helperText="Completed demonstration tickets"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Open / Pending"
          value={rangeMetrics.totalActive}
          helperText="Submitted, review, or field action"
          icon={<Activity className="h-5 w-5" />}
        />
        <StatCard
          label="Resolution Rate"
          value={rangeMetrics.resolutionRate}
          helperText="Sample SLA target: 48h avg"
          icon={<Clock className="h-5 w-5" />}
        />
      </div>

      {/* Charts Row 1: Monthly Trend & Category Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card padding="lg" className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[var(--color-navy)]">
                Monthly Complaint Trend (Demo)
              </h2>
              <p className="text-xs text-[var(--color-text-secondary)]">
                Submitted vs. resolved public complaints over selected months
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-bg-main)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
              <BarChart3 className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              <span>Recharts Area</span>
            </span>
          </div>

          <div className="h-[300px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={trendData}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: chartColors.tick }}
                    axisLine={{ stroke: chartColors.axisLine }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: chartColors.tick }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      color: chartColors.tooltipText,
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="submitted"
                    name="Submitted"
                    stroke={chartColors.submittedStroke}
                    fill={chartColors.submittedFill}
                    fillOpacity={isDark ? 0.28 : 0.75}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke={chartColors.resolvedStroke}
                    fill={chartColors.resolvedFill}
                    fillOpacity={isDark ? 0.45 : 0.9}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-[var(--radius-md)] bg-[var(--color-bg-main)] animate-pulse" />
            )}
          </div>
        </Card>

        <Card padding="lg" className="lg:col-span-5 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-navy)]">
              Category Distribution (Demo)
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Total vs. resolved reports across the six core civic departments
            </p>
          </div>

          <div className="h-[300px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={DEMO_CATEGORY_DISTRIBUTION}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 12, fill: chartColors.tick }}
                    axisLine={{ stroke: chartColors.axisLine }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={118}
                    tick={{ fontSize: 11, fill: chartColors.categoryLabel }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: chartColors.tooltipBg,
                      borderColor: chartColors.tooltipBorder,
                      color: chartColors.tooltipText,
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="count"
                    name="Total"
                    fill={chartColors.barPrimary}
                    radius={[0, 4, 4, 0]}
                  />
                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    fill={chartColors.barSecondary}
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-[var(--radius-md)] bg-[var(--color-bg-main)] animate-pulse" />
            )}
          </div>
        </Card>
      </div>

      {/* Charts Row 2: Ward-Level Distribution */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-navy)]">
              Ward-Level Complaint Distribution (Solapur Sample Wards)
            </h2>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Comparison of resolved and pending demonstration records across 10 wards
            </p>
          </div>
        </div>

        <div className="h-[320px] w-full">
          {mounted ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DEMO_WARD_DISTRIBUTION}
                margin={{ top: 10, right: 12, left: -12, bottom: 24 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} />
                <XAxis
                  dataKey="ward"
                  tick={{ fontSize: 11, fill: chartColors.categoryLabel }}
                  angle={-18}
                  textAnchor="end"
                  height={56}
                  axisLine={{ stroke: chartColors.axisLine }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: chartColors.tick }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: chartColors.tooltipBg,
                    borderColor: chartColors.tooltipBorder,
                    color: chartColors.tooltipText,
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="resolved"
                  name="Resolved"
                  stackId="ward"
                  fill={chartColors.barPrimary}
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="pending"
                  name="Active / Pending"
                  stackId="ward"
                  fill={chartColors.barPending}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-[var(--radius-md)] bg-[var(--color-bg-main)] animate-pulse" />
          )}
        </div>
      </Card>

      {/* Geographic Overview across Solapur Locations */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-[var(--color-navy)]">
                Geographic Distribution Across Solapur
              </h2>
              <Badge variant="outline" className="text-[11px] font-medium">
                Demo Location Centroids
              </Badge>
            </div>
            <p className="text-xs text-[var(--color-text-secondary)]">
              Spatial grouping of demonstration complaints by Solapur municipal ward center. Click any badge to inspect active vs. resolved counts.
            </p>
          </div>
          <Link
            href="/map"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <span>Open Full Live Map</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {(() => {
          const wardMapSummaries: WardMapSummary[] = SOLAPUR_WARDS.map((ward) => {
            const matching = DEMO_COMPLAINTS.filter((c) => c.wardId === ward.id);
            const resolvedCount = matching.filter(
              (c) => c.status === "resolved"
            ).length;
            const activeCount = matching.length - resolvedCount;
            const distMatch = DEMO_WARD_DISTRIBUTION.find((d) =>
              d.ward.includes(`Ward ${ward.number}`)
            );

            return {
              wardId: ward.id,
              wardNumber: ward.number,
              wardName: ward.name,
              zone: ward.zone,
              lat: ward.center?.lat ?? 17.6599,
              lng: ward.center?.lng ?? 75.9064,
              totalCount: distMatch
                ? distMatch.resolved + distMatch.pending
                : matching.length,
              activeCount: distMatch ? distMatch.pending : activeCount,
              resolvedCount: distMatch ? distMatch.resolved : resolvedCount,
            };
          });

          const topActiveLocations = [...wardMapSummaries]
            .sort((a, b) => b.activeCount - a.activeCount)
            .slice(0, 5);

          return (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <CivicMap
                  wardSummaries={wardMapSummaries}
                  heightClassName="h-[380px]"
                  zoom={12}
                />
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-[var(--color-border)] pb-2.5">
                    <MapPin
                      className="h-4 w-4 text-[var(--color-navy)]"
                      aria-hidden="true"
                    />
                    <h3 className="text-sm font-semibold text-[var(--color-navy)]">
                      Top Active Solapur Areas
                    </h3>
                  </div>
                  <ul className="space-y-2.5">
                    {topActiveLocations.map((loc) => (
                      <li
                        key={loc.wardId}
                        className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[var(--color-navy)]">
                            {loc.wardName}
                          </p>
                          <p className="text-[11px] text-[var(--color-text-secondary)]">
                            {loc.zone} • {loc.resolvedCount} resolved
                          </p>
                        </div>
                        <Link
                          href={`/map?ward=${encodeURIComponent(loc.wardId)}`}
                          className="shrink-0 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-bg-main)] px-2.5 py-0.5 font-semibold text-[var(--color-navy)] tabular-nums hover:bg-[var(--color-bg-secondary)]"
                        >
                          {loc.activeCount} active
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-[11px] leading-relaxed text-[var(--color-text-muted)]">
                  Spatial centroids represent approximate demonstration ward locations; official boundary polygons are excluded until GIS integration.
                </p>
              </div>
            </div>
          );
        })()}
      </Card>
    </div>
  );
}
