import type { Metadata } from "next";
import Link from "next/link";
import { Lock, UserCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DemoNoticeBanner } from "@/components/common/DemoNoticeBanner";
import { PageHeader } from "@/components/common/PageHeader";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/navigation/Navbar";

export const metadata: Metadata = {
  title: "Citizen Profile",
  description:
    "Phase 1 architectural shell for the CivicCare Citizen Profile settings.",
};

export default function CitizenProfilePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-[var(--color-bg-main)]">
        <PageHeader
          eyebrow="Citizen Workspace (Phase 2 Integration)"
          title="Citizen Profile & Preferences"
          description="Structural placeholder for resident contact details, default Solapur ward, and notification settings."
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Citizen Portal", href: "/citizen/complaints" },
            { label: "Profile" },
          ]}
          actions={
            <Link
              href="/login"
              className={buttonVariants({ variant: "outline", size: "md" })}
            >
              <Lock className="h-4 w-4" aria-hidden="true" />
              <span>Sign In Required in Phase 2</span>
            </Link>
          }
        />

        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
          <DemoNoticeBanner
            title="Profile Route Foundation"
            message="User profile persistence and ward notification preferences will be wired to Prisma + PostgreSQL in Phase 2."
          />

          <Card padding="lg" className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-primary-border)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <UserCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-[var(--color-navy)]">
                  Resident Account Shell
                </h2>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  No active session in Phase 1
                </p>
              </div>
            </div>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Once authentication is enabled in Phase 2, residents will manage
              their preferred Solapur ward, verified email, and notification
              preferences from this view.
            </p>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
