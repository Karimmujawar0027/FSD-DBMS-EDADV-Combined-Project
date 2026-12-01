import type { Metadata } from "next";
import { DEMO_COMPLAINTS } from "@/lib/demo-data";
import { ComplaintTable } from "@/components/common/ComplaintTable";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";

export const metadata: Metadata = {
  title: "Admin Complaint Triage",
  description:
    "Phase 1 architectural shell for municipal complaint triage and assignment.",
};

export default function AdminComplaintsPage() {
  return (
    <div className="max-w-6xl space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
          Department Triage Queue
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-navy)]">
          Municipal Complaint Management
        </h1>
      </div>

      <DemoNoticeBanner
        title="Read-Only Phase 1 Preview"
        message="Status updates, engineer assignment, and resolution proof uploads will connect to PostgreSQL CRUD endpoints in Phase 2."
      />

      <ComplaintTable complaints={DEMO_COMPLAINTS} />
    </div>
  );
}
