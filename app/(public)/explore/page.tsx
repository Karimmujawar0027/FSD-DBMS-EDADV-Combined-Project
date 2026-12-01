import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { DEMO_COMPLAINTS } from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/Button";
import { PageHeader } from "@/components/common/PageHeader";
import { ExploreComplaintsClient } from "@/components/public/ExploreComplaintsClient";

export const metadata: Metadata = {
  title: "Explore Public Issues",
  description:
    "Browse, search, and filter demonstration civic complaints across Solapur wards by category and resolution status.",
};

export default function ExplorePage() {
  return (
    <>
      <PageHeader
        eyebrow="Public Grievance Directory"
        title="Explore Civic Issues"
        description="Search and filter demonstration public complaints reported across Solapur Municipal Corporation wards."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Explore Issues" }]}
        actions={
          <Link
            href="/report"
            className={buttonVariants({ variant: "primary", size: "md" })}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Report an Issue</span>
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <ExploreComplaintsClient initialComplaints={DEMO_COMPLAINTS} />
      </div>
    </>
  );
}
