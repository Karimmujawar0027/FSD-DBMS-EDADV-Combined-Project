import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { LoadingState } from "@/components/common/LoadingState";
import { StatCard } from "@/components/common/StatCard";

export const metadata: Metadata = {
  title: "Admin Console Overview",
  description:
    "Municipal Administrator operations console backed by Supabase Auth and PostgreSQL views.",
};

async function AdminOverviewContent() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const [
    {
      data: { user },
    },
    { data: wardSummary },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("vw_ward_summary").select("*").order("total_complaints", { ascending: false }),
  ]);

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("full_name, email, role, department")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  const totals = (wardSummary ?? []).reduce(
    (acc, w) => {
      acc.total += Number(w.total_complaints ?? 0);
      acc.resolved += Number(w.resolved_complaints ?? 0);
      acc.open += Number(w.open_complaints ?? 0);
      return acc;
    },
    { total: 0, resolved: 0, open: 0 }
  );

  const resolutionRate =
    totals.total > 0
      ? `${((totals.resolved / totals.total) * 100).toFixed(1)}%`
      : "0.0%";

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            Municipal Administration Console
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-navy)]">
            Administrator Overview
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/complaints"
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <span>Open Triage Queue</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <SignOutButton />
        </div>
      </div>

      <Card padding="md" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--color-navy)]">
              {profile?.full_name || "Municipal Administrator"}
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {profile?.email || user?.email} • Role:{" "}
              <span className="font-semibold uppercase text-[var(--color-primary)]">
                {profile?.role ?? "admin"}
              </span>
              {profile?.department ? ` • ${profile.department}` : ""}
            </p>
          </div>
        </div>
        <Link
          href="/admin/analytics"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View SLA Analytics
        </Link>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Supabase Grievances"
          value={String(totals.total)}
          helperText="Live count from vw_ward_summary"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Open / In Progress"
          value={String(totals.open)}
          helperText="Active municipal queue"
          icon={<Clock className="h-5 w-5" />}
        />
        <StatCard
          label="Resolution Rate"
          value={resolutionRate}
          helperText={`${totals.resolved} resolved or closed`}
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
      </div>

      <Card padding="lg" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-[var(--color-navy)]">
            Ward Summary (Supabase Live View)
          </h2>
          <span className="text-xs text-[var(--color-text-secondary)]">
            {wardSummary?.length ?? 0} Solapur wards
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
                <th className="py-2.5 pr-4">Ward</th>
                <th className="py-2.5 px-4 text-right">Total</th>
                <th className="py-2.5 px-4 text-right">Resolved</th>
                <th className="py-2.5 px-4 text-right">Open</th>
                <th className="py-2.5 pl-4 text-right">Resolution %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {(wardSummary ?? []).map((ward) => (
                <tr key={ward.ward_id}>
                  <td className="py-2.5 pr-4 font-medium text-[var(--color-navy)]">
                    {ward.ward_name}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums">
                    {ward.total_complaints}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums text-[var(--color-success)]">
                    {ward.resolved_complaints}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums text-[var(--color-warning)]">
                    {ward.open_complaints}
                  </td>
                  <td className="py-2.5 pl-4 text-right font-semibold tabular-nums">
                    {ward.resolution_rate_pct ?? 0}%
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

export default function AdminOverviewPage() {
  return (
    <Suspense fallback={<LoadingState rows={4} label="Loading administrator console..." />}>
      <AdminOverviewContent />
    </Suspense>
  );
}
