import type { Metadata } from "next";
import Link from "next/link";
import { ClipboardList, Lock } from "lucide-react";
import { DEMO_COMPLAINTS } from "@/lib/demo-data";
import { buttonVariants } from "@/components/ui/Button";
import { ComplaintTable } from "@/components/common/ComplaintTable";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { PageHeader } from "@/components/common/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/navigation/Navbar";

export const metadata: Metadata = {
  title: "Citizen Complaints Portal",
  description:
    "Phase 1 architectural shell for the authenticated Citizen Complaints workspace.",
};

export default function CitizenComplaintsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[var(--color-bg-main)]">
        <PageHeader
          eyebrow="Citizen Workspace (Phase 2 Integration)"
          title="My Submitted Complaints"
          description="Architectural placeholder for personal complaint history, status alerts, and citizen closure confirmations."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Citizen Portal" },
            { label: "Complaints" },
          ]}
          actions={
            <Link
              href="/login"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Auth.js Pending Phase 2</span>
            </Link>
          }
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          <DemoNoticeBanner
            title="Citizen Portal Foundation"
            message="This route establishes the protected citizen route-group boundary. In Phase 2, Auth.js session verification and user-scoped PostgreSQL queries will populate only the signed-in citizen's records."
          />

          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-navy)]">
            <ClipboardList
              className="h-4 w-4 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <span>Sample Citizen Complaint Queue Preview</span>
          </div>

          <ComplaintTable complaints={DEMO_COMPLAINTS.slice(0, 3)} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
