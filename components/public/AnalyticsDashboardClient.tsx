"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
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
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
} from "lucide-react";
import type { AnalyticsTimeRange } from "@/types";
import {
  DEMO_ANALYTICS_TRENDS,
  DEMO_CATEGORY_DISTRIBUTION,
  DEMO_WARD_DISTRIBUTION,
} from "@/lib/demo-data";
import { Card } from "@/components/ui/Card";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { StatCard } from "@/components/common/StatCard";
import { cn } from "@/lib/utils";

const TIME_RANGES: Array<{ value: AnalyticsTimeRange; label: string }> = [
  { value: "3m", label: "Last 3 Months" },
  { value: "6m", label: "Last 6 Months" },
  { value: "12m", label: "Last 12 Months" },
];

const EMPTY_SUBSCRIBE = () => () => {};

export function AnalyticsDashboardClient() {
  const [timeRange, setTimeRange] = useState<AnalyticsTimeRange>("6m");
  const mounted = useSyncExternalStore(
    EMPTY_SUBSCRIBE,
    () => true,
    () => false
  );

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
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12, fill: "#737373" }}
                    axisLine={{ stroke: "#D4D4D4" }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 12, fill: "#737373" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E5E5E5",
                      color: "#171717",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="submitted"
                    name="Submitted"
                    stroke="#262626"
                    fill="#E5E5E5"
                    fillOpacity={0.75}
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#737373"
                    fill="#F5F5F5"
                    fillOpacity={0.9}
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
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 12, fill: "#737373" }}
                    axisLine={{ stroke: "#D4D4D4" }}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={118}
                    tick={{ fontSize: 11, fill: "#171717" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#E5E5E5",
                      color: "#171717",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="count"
                    name="Total"
                    fill="#262626"
                    radius={[0, 4, 4, 0]}
                  />
                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    fill="#A3A3A3"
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
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" />
                <XAxis
                  dataKey="ward"
                  tick={{ fontSize: 11, fill: "#404040" }}
                  angle={-18}
                  textAnchor="end"
                  height={56}
                  axisLine={{ stroke: "#D4D4D4" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#737373" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5E5E5",
                    color: "#171717",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="resolved"
                  name="Resolved"
                  stackId="ward"
                  fill="#262626"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  dataKey="pending"
                  name="Active / Pending"
                  stackId="ward"
                  fill="#D4D4D4"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full w-full rounded-[var(--radius-md)] bg-[var(--color-bg-main)] animate-pulse" />
          )}
        </div>
      </Card>
    </div>
  );
}
