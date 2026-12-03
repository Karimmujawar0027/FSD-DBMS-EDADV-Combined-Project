import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { MapPin, ShieldCheck, UserCheck } from "lucide-react";
import { createClient } from "@/utils/supabase/server";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { LoadingState } from "@/components/common/LoadingState";
import { PageHeader } from "@/components/common/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/navigation/Navbar";

export const metadata: Metadata = {
  title: "Citizen Profile",
  description:
    "Authenticated CivicCare Citizen Profile synced with Supabase Auth and public.profiles.",
};

async function CitizenProfileContent() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("full_name, email, role, ward_id, wards(ward_name)")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  const wardRecord = profile?.wards as unknown as
    | { ward_name?: string }
    | Array<{ ward_name?: string }>
    | null
    | undefined;
  const wardName = Array.isArray(wardRecord)
    ? wardRecord[0]?.ward_name
    : wardRecord?.ward_name;

  return (
    <div className="civic-container py-8 sm:py-10 space-y-6">
      <Card padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              <UserCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--color-navy)]">
                {profile?.full_name || "CivicCare Resident"}
              </h2>
              <p className="text-sm text-[var(--color-text-secondary)]">
                {profile?.email || user?.email || "Not signed in"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/citizen/complaints"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              My Complaints
            </Link>
            <SignOutButton />
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              Account Role
            </dt>
            <dd className="mt-1.5 flex items-center gap-1.5 font-semibold text-[var(--color-navy)] capitalize">
              <ShieldCheck
                className="h-4 w-4 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <span>{profile?.role ?? "citizen"}</span>
            </dd>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              Primary Solapur Ward
            </dt>
            <dd className="mt-1.5 flex items-center gap-1.5 font-semibold text-[var(--color-navy)]">
              <MapPin
                className="h-4 w-4 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <span>{wardName ?? "Not assigned"}</span>
            </dd>
          </div>

          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-4">
            <dt className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
              Auth Provider
            </dt>
            <dd className="mt-1.5 font-semibold text-[var(--color-navy)]">
              Supabase Auth (Email/Password)
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}

export default function CitizenProfilePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[var(--color-bg-main)]">
        <PageHeader
          eyebrow="Citizen Workspace"
          title="Citizen Profile & Preferences"
          description="Your CivicCare resident profile and primary ward stored in Supabase."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Citizen Portal", href: "/citizen/complaints" },
            { label: "Profile" },
          ]}
        />

        <Suspense
          fallback={
            <div className="civic-container py-8">
              <LoadingState rows={2} label="Loading citizen profile..." />
            </div>
          }
        >
          <CitizenProfileContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
