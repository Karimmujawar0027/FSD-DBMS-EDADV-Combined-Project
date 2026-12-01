import type { Metadata } from "next";
import { PageHeader } from "@/components/common/PageHeader";
import { AnalyticsDashboardClient } from "@/components/public/AnalyticsDashboardClient";

export const metadata: Metadata = {
  title: "Public Civic Analytics",
  description:
    "Explore monthly complaint trends, category breakdowns, and Solapur ward-level distribution using demonstration datasets.",
};

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Civic Intelligence"
        title="Public Civic Analytics"
        description="Interactive visualization of monthly complaint trends, department distribution, and Solapur ward metrics."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Analytics" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <AnalyticsDashboardClient />
      </div>
    </>
  );
}
