import {
  Activity,
  CheckCircle2,
  ClipboardList,
  TrendingUp,
} from "lucide-react";
import { DEMO_PLATFORM_STATS } from "@/lib/demo-data";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { SectionHeading } from "@/components/common/SectionHeading";
import { StatCard } from "@/components/common/StatCard";

const STAT_ICONS = {
  "total-complaints": <ClipboardList className="h-5 w-5" />,
  "resolved-complaints": <CheckCircle2 className="h-5 w-5" />,
  "active-complaints": <Activity className="h-5 w-5" />,
  "resolution-rate": <TrendingUp className="h-5 w-5" />,
} as const;

export function StatsSection() {
  return (
    <section className="py-14 sm:py-16 border-b border-[var(--color-border)] bg-[var(--color-bg-main)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <SectionHeading
          eyebrow="Platform Snapshot (Demo Preview)"
          title="Civic Activity Overview"
          description="Structured municipal performance indicators powered by centralized demonstration data. Live PostgreSQL queries will replace these sample figures in Phase 2."
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-6">
          {DEMO_PLATFORM_STATS.map((stat) => (
            <StatCard
              key={stat.id}
              label={stat.label}
              value={stat.value}
              helperText={stat.helperText}
              trend={stat.trend}
              trendPositive={stat.trendPositive}
              icon={STAT_ICONS[stat.id as keyof typeof STAT_ICONS]}
            />
          ))}
        </div>

        <DemoNoticeBanner message="Statistics above are demonstration preview values designed to validate KPI presentation and layout density. They do not represent official verified Solapur Municipal Corporation counts." />
      </div>
    </section>
  );
}
