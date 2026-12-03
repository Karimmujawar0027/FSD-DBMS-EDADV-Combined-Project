import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, CheckCircle2, Info } from "lucide-react";
import { PLATFORM_META } from "@/lib/constants";
import { CivicCareLogo } from "@/components/common/CivicCareLogo";
import { ThemeToggle } from "@/components/theme/ThemeToggle";

export function AuthSplitShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[var(--color-bg-main)]">
      {/* Left Brand / Civic Precision Panel */}
      <aside className="relative hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#171717] dark:bg-[#111C16] dark:border-r dark:border-[#26382C] p-10 text-[#FAFAFA] overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-10 bg-civic-grid"
          aria-hidden="true"
        />

        <div className="relative space-y-8">
          <Link href="/" aria-label="CivicCare Home" className="inline-flex items-center group">
            <CivicCareLogo variant="full" surface="dark" size={36} />
          </Link>

          <div className="space-y-4 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">
              {PLATFORM_META.municipality} • {PLATFORM_META.region}
            </p>
            <h1 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-[#FAFAFA]">
              Transparent Civic Workflows for Residents &amp; Municipal Teams.
            </h1>
            <p className="text-sm leading-relaxed text-[#D4D4D4] max-w-md">
              Built on Next.js App Router with structured separation between
              citizen complaint tracking and municipal administrative triage.
            </p>
          </div>

          <ul className="space-y-3 pt-2 text-sm text-[#D4D4D4]">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#FAFAFA]"
                aria-hidden="true"
              />
              <span>Citizen portal for personal complaint history and updates</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#FAFAFA]"
                aria-hidden="true"
              />
              <span>Administrator console for ward assignment and SLA tracking</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#FAFAFA]"
                aria-hidden="true"
              />
              <span>Supabase Auth session refresh and role-based portal access</span>
            </li>
          </ul>
        </div>

        <div className="relative rounded-[var(--radius-lg)] border border-[#262626] dark:border-[#26382C] bg-[#262626]/80 dark:bg-[#16231B] p-4 flex items-start gap-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#D4D4D4]" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-[#D4D4D4]">
            <span className="font-semibold text-[#FAFAFA]">Supabase Auth Active: </span>
            Citizen and Administration accounts authenticate via Supabase Auth
            with role verification in <code className="font-mono">public.profiles</code>.
          </p>
        </div>
      </aside>

      {/* Right Form Area */}
      <main className="lg:col-span-7 flex flex-col justify-between p-5 sm:p-8 lg:p-12">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to CivicCare Home</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <Link href="/" aria-label="CivicCare Home" className="inline-flex items-center lg:hidden group">
              <CivicCareLogo variant="compact" surface="auto" size={28} />
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto my-8 w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-navy)]">
              {title}
            </h2>
            <p className="text-sm text-[var(--color-text-secondary)]">{subtitle}</p>
          </div>

          {children}
        </div>

        <p className="text-center text-xs text-[var(--color-text-secondary)]">
          CivicCare Phase 1 UI Foundation • Team {PLATFORM_META.teamName}
        </p>
      </main>
    </div>
  );
}
