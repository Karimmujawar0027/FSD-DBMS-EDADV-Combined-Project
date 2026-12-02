import Link from "next/link";
import {
  Activity,
  BarChart3,
  CheckCircle2,
  ClipboardList,
  TrendingUp,
} from "lucide-react";
import { DEMO_PLATFORM_STATS } from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/Button";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { SectionHeading } from "@/components/common/SectionHeading";
import { ScrollReveal } from "@/components/common/ScrollReveal";
import { StatCard, type StatCardAccent } from "@/components/common/StatCard";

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

export function StatsSection() {
  return (
    <section
      id="stats"
      className="py-16 sm:py-20 border-b border-[var(--color-border)] bg-gradient-to-b from-[var(--color-bg-main)] to-[var(--color-bg-secondary)]/40"
    >
      <ScrollReveal>
        <div className="civic-container space-y-8 sm:space-y-10">
        <SectionHeading
          eyebrow="Platform Snapshot (Demo Preview)"
          title="Civic Activity Overview"
          description="Structured municipal performance indicators powered by centralized demonstration data. Live PostgreSQL queries will replace these sample figures in Phase 2."
          action={
            <Link
              href="/analytics"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <BarChart3 className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              <span>View Analytics</span>
            </Link>
          }
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5 lg:gap-6">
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

        <DemoNoticeBanner message="Statistics above are demonstration preview values designed to validate KPI presentation and layout density. They do not represent official verified Solapur Municipal Corporation counts." />
        </div>
      </ScrollReveal>
    </section>
  );
}
