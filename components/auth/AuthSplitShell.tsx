import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, CheckCircle2, Info } from "lucide-react";
import { PLATFORM_META } from "@/lib/constants";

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
      <aside className="relative hidden lg:flex lg:col-span-5 flex-col justify-between bg-[var(--color-navy)] p-10 text-white overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-10 bg-civic-grid"
          aria-hidden="true"
        />

        <div className="relative space-y-8">
          <Link href="/" className="inline-flex items-center gap-3">
            <Image
              src="/images/civiccare-logo.svg"
              alt="CivicCare Logo"
              width={40}
              height={40}
              className="h-10 w-10"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-bold tracking-tight text-white">
                {PLATFORM_META.name}
              </span>
              <span className="text-xs text-slate-300">
                {PLATFORM_META.subtitle}
              </span>
            </div>
          </Link>

          <div className="space-y-4 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-300">
              {PLATFORM_META.municipality} • {PLATFORM_META.region}
            </p>
            <h1 className="text-3xl xl:text-4xl font-bold tracking-tight leading-tight text-white">
              Transparent Civic Workflows for Residents &amp; Municipal Teams.
            </h1>
            <p className="text-sm leading-relaxed text-slate-300 max-w-md">
              Built on Next.js App Router with structured separation between
              citizen complaint tracking and municipal administrative triage.
            </p>
          </div>

          <ul className="space-y-3 pt-2 text-sm text-slate-200">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <span>Citizen portal for personal complaint history and updates</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <span>Administrator console for ward assignment and SLA tracking</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-blue-400"
                aria-hidden="true"
              />
              <span>Phase 1 UI foundation ready for Auth.js integration in Phase 2</span>
            </li>
          </ul>
        </div>

        <div className="relative rounded-[var(--radius-lg)] border border-slate-700/80 bg-slate-800/70 p-4 flex items-start gap-3">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-slate-300">
            <span className="font-semibold text-white">Phase 1 UI Notice: </span>
            Authentication forms demonstrate layout, accessibility, and schema
            validation only. Live credential verification activates in Phase 2.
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

          <Link href="/" className="inline-flex items-center gap-2 lg:hidden">
            <Image
              src="/images/civiccare-logo.svg"
              alt="CivicCare Logo"
              width={28}
              height={28}
              className="h-7 w-7"
            />
            <span className="text-sm font-bold text-[var(--color-navy)]">
              {PLATFORM_META.name}
            </span>
          </Link>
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
