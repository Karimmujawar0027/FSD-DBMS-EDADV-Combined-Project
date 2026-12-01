import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/common/LoadingState";
import { PageHeader } from "@/components/common/PageHeader";
import { ReportComplaintForm } from "@/components/public/ReportComplaintForm";

export const metadata: Metadata = {
  title: "Report a Civic Issue",
  description:
    "Submit a structured civic complaint for Solapur wards with category, severity, ward routing, and privacy preferences.",
};

export default function ReportPage() {
  return (
    <>
      <PageHeader
        eyebrow="Citizen Grievance Intake"
        title="Report an Issue"
        description="Log a neighborhood infrastructure, sanitation, water, or electrical complaint with structured department metadata."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Report an Issue" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense fallback={<LoadingState rows={4} label="Loading complaint form…" />}>
          <ReportComplaintForm />
        </Suspense>
      </div>
    </>
  );
}
