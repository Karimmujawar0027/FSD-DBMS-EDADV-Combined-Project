import type { Metadata } from "next";
import { AnalyticsDashboardClient } from "@/components/public/AnalyticsDashboardClient";

export const metadata: Metadata = {
  title: "Admin SLA Analytics",
  description:
    "Phase 1 administrative analytics view backed by centralized demonstration datasets.",
};

export default function AdminAnalyticsPage() {
  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
          Departmental Insights
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-navy)]">
          Municipal SLA &amp; Ward Analytics
        </h1>
      </div>

      <AnalyticsDashboardClient />
    </div>
  );
}
