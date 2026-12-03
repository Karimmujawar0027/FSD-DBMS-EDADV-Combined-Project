import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { AlertCircle, ClipboardList, Plus, UserCheck } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { EmptyState } from "@/components/common/EmptyState";
import { LoadingState } from "@/components/common/LoadingState";
import { PageHeader } from "@/components/common/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/navigation/Navbar";

export const metadata: Metadata = {
  title: "Citizen Complaints Portal",
  description:
    "Authenticated CivicCare Citizen Workspace displaying your personal Supabase grievance submissions.",
};

async function CitizenComplaintsContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const adminDenied = params.error === "admin_required";

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("full_name, role, wards(ward_name)")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  const { data: myGrievances } = user
    ? await supabase
        .from("vw_grievance_details")
        .select(
          "complaint_id, reference_id, title, severity, address, category, sub_category, ward_name, grievance_status, grievance_date, staff_remarks"
        )
        .eq("user_id", user.id)
        .order("grievance_date", { ascending: false })
        .limit(20)
    : { data: [] };

  const displayName =
    profile?.full_name || user?.email?.split("@")[0] || "Citizen";

  return (
    <div className="civic-container py-8 sm:py-10 space-y-6">
      {adminDenied ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-4 text-sm text-[var(--color-navy)]"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-warning)]"
            aria-hidden="true"
          />
          <span>
            Administrator access is restricted to accounts with{" "}
            <code className="font-mono text-xs">role = &apos;admin&apos;</code>{" "}
            in <code className="font-mono text-xs">public.profiles</code>. You
            are signed in to the Citizen Portal.
          </span>
        </div>
      ) : null}

      <Card padding="md" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--color-navy)]">
              {displayName}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {user?.email ?? "Authenticated Citizen"} • Role:{" "}
              <span className="font-medium capitalize">
                {profile?.role ?? "citizen"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/citizen/profile"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Profile Settings
          </Link>
          {profile?.role === "admin" ? (
            <Link
              href="/admin"
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              Open Admin Console
            </Link>
          ) : null}
          <SignOutButton />
        </div>
      </Card>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-navy)]">
          <ClipboardList
            className="h-4 w-4 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <span>Your Submitted Grievances ({myGrievances?.length ?? 0})</span>
        </div>
        <Link
          href="/report"
          className={buttonVariants({ variant: "primary", size: "sm" })}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Report an Issue</span>
        </Link>
      </div>

      {!myGrievances || myGrievances.length === 0 ? (
        <EmptyState
          title="No grievances submitted from this account yet"
          description="Use the Report an Issue workflow or explore existing Solapur public grievances while logged in."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Link
                href="/report"
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                Report an Issue
              </Link>
              <Link
                href="/explore"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Explore Public Issues
              </Link>
            </div>
          }
        />
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)]/70 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                  <th className="px-5 py-3">Reference ID</th>
                  <th className="px-5 py-3">Issue &amp; Category</th>
                  <th className="px-5 py-3">Ward &amp; Location</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Remarks / Track</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)]">
                {myGrievances.map((row) => {
                  const refCode =
                    row.reference_id ?? `#${row.complaint_id}`;
                  return (
                    <tr key={row.complaint_id}>
                      <td className="px-5 py-3.5 font-mono text-xs font-semibold text-[var(--color-navy)] whitespace-nowrap">
                        {refCode}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[var(--color-text-primary)]">
                          {row.title ?? row.sub_category ?? row.category}
                        </p>
                        <p className="text-xs text-[var(--color-text-secondary)]">
                          {row.category}
                          {row.severity ? ` • ${String(row.severity).toUpperCase()}` : ""}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--color-text-secondary)]">
                        <p className="font-medium text-[var(--color-text-primary)]">
                          {row.ward_name}
                        </p>
                        {row.address ? (
                          <p className="mt-0.5 line-clamp-1">{row.address}</p>
                        ) : null}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-medium text-[var(--color-primary)] whitespace-nowrap">
                        {row.grievance_status ?? "Registered"}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-[var(--color-text-secondary)]">
                        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                          <span>{row.staff_remarks ?? "Awaiting municipal review"}</span>
                          {row.reference_id ? (
                            <Link
                              href={`/track?ref=${encodeURIComponent(row.reference_id)}`}
                              className="inline-flex shrink-0 items-center font-semibold text-[var(--color-primary)] hover:underline"
                            >
                              Track
                            </Link>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function CitizenComplaintsPage({
  searchParams,
}: PageProps<"/citizen/complaints">) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[var(--color-bg-main)]">
        <PageHeader
          eyebrow="Citizen Workspace"
          title="My Submitted Complaints"
          description="Track grievances linked to your authenticated CivicCare citizen profile."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Citizen Portal" },
            { label: "Complaints" },
          ]}
        />

        <Suspense
          fallback={
            <div className="civic-container py-8">
              <LoadingState rows={3} label="Loading your citizen complaints..." />
            </div>
          }
        >
          <CitizenComplaintsContent searchParams={searchParams} />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
