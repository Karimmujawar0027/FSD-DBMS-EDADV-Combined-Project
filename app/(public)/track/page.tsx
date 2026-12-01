import { Suspense } from "react";
import type { Metadata } from "next";
import { LoadingState } from "@/components/common/LoadingState";
import { PageHeader } from "@/components/common/PageHeader";
import { TrackComplaintClient } from "@/components/public/TrackComplaintClient";

export const metadata: Metadata = {
  title: "Track Complaint Status",
  description:
    "Look up a CivicCare complaint reference ID to inspect its 4-stage resolution timeline, ward location, and SLA target.",
};

export default function TrackPage() {
  return (
    <>
      <PageHeader
        eyebrow="Citizen Transparency Lookup"
        title="Track Your Complaint"
        description="Enter a CivicCare reference ID to inspect milestone progress, assigned department, SLA window, and ward context."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Track Complaint" }]}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Suspense fallback={<LoadingState rows={3} label="Loading complaint tracker…" />}>
          <TrackComplaintClient />
        </Suspense>
      </div>
    </>
  );
}
