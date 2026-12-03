import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { Card } from "@/components/ui/Card";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { LoadingState } from "@/components/common/LoadingState";

export const metadata: Metadata = {
  title: "Admin Complaint Triage",
  description:
    "Municipal complaint triage queue backed by Supabase PostgreSQL vw_grievance_details.",
};

async function AdminComplaintsContent() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: grievances } = await supabase
    .from("vw_grievance_details")
    .select(
      "complaint_id, category, sub_category, ward_name, grievance_status, staff_name, grievance_date, staff_remarks"
    )
    .order("grievance_date", { ascending: false })
    .limit(50);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            Department Triage Queue (Supabase Live Data)
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-navy)]">
            Municipal Complaint Management
          </h1>
        </div>
        <SignOutButton />
      </div>

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)]/70 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                <th className="px-5 py-3.5">ID</th>
                <th className="px-5 py-3.5">Category &amp; Sub-category</th>
                <th className="px-5 py-3.5">Ward</th>
                <th className="px-5 py-3.5">Assigned Staff</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {(grievances ?? []).map((item) => (
                <tr
                  key={item.complaint_id}
                  className="hover:bg-[var(--color-bg-main)] transition-colors"
                >
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[var(--color-navy)] whitespace-nowrap">
                    #{item.complaint_id}
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-[var(--color-text-primary)]">
                      {item.category}
                    </p>
                    <p className="text-xs text-[var(--color-text-secondary)]">
                      {item.sub_category}
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[var(--color-text-secondary)] whitespace-nowrap">
                    {item.ward_name}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[var(--color-text-secondary)] whitespace-nowrap">
                    {item.staff_name ?? "Unassigned"}
                  </td>
                  <td className="px-5 py-3.5 text-xs font-semibold text-[var(--color-primary)] whitespace-nowrap">
                    {item.grievance_status ?? "Unspecified"}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-[var(--color-text-secondary)] max-w-xs truncate">
                    {item.staff_remarks ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

export default function AdminComplaintsPage() {
  return (
    <Suspense fallback={<LoadingState rows={4} label="Loading grievance triage queue..." />}>
      <AdminComplaintsContent />
    </Suspense>
  );
}
