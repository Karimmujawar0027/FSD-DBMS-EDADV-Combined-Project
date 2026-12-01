import Image from "next/image";
import Link from "next/link";
import { Building2, Info, Mail, MapPin } from "lucide-react";
import { FOOTER_LINKS, PLATFORM_META } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/images/civiccare-logo.svg"
                alt="CivicCare Logo"
                width={36}
                height={36}
                className="h-9 w-9 shrink-0"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold text-[var(--color-navy)]">
                  {PLATFORM_META.name}
                </span>
                <span className="text-xs font-medium text-[var(--color-text-secondary)]">
                  {PLATFORM_META.subtitle}
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] max-w-sm">
              A structured civic complaint management and public analytics platform
              designed to support transparent municipal workflows for{" "}
              <span className="font-medium text-[var(--color-text-primary)]">
                {PLATFORM_META.municipality}
              </span>
              , {PLATFORM_META.region}.
            </p>
            <div className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg-main)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-tertiary)]">
              <Building2 className="h-3.5 w-3.5 text-[var(--color-primary)]" aria-hidden="true" />
              <span>Phase 1: Next.js UI/UX Foundation</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-navy)]">
              Quick Links
            </h2>
            <ul className="space-y-2 text-sm">
              {FOOTER_LINKS.quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[var(--color-primary)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Citizen Resources */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-navy)]">
              Citizen Resources
            </h2>
            <ul className="space-y-2 text-sm">
              {FOOTER_LINKS.citizenResources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-[var(--color-primary)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform & Contact Placeholder */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-navy)]">
              Platform Information
            </h2>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>Solapur, Maharashtra, India (Target Region)</span>
              </p>
              <p className="flex items-start gap-2">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>
                  Civic Desk Contact{" "}
                  <span className="text-xs text-slate-400">
                    (Placeholder — configured in Phase 2)
                  </span>
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Academic Project Disclaimer */}
        <div className="mt-10 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-bg-main)] p-4 flex items-start gap-3">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
            <span className="font-semibold text-[var(--color-text-primary)]">
              Academic &amp; Demonstration Disclaimer:{" "}
            </span>
            CivicCare is an academic civic-technology platform developed by Team{" "}
            <Link href="/team" className="font-medium text-[var(--color-primary)] hover:underline">
              {PLATFORM_META.teamName}
            </Link>
            . All complaint references, ward distributions, SLA timelines, and
            analytics shown in Phase 1 are demonstration preview records and do not
            represent official verified Solapur Municipal Corporation statistics or
            live municipal channels.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-text-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 CivicCare — Built by Team {PLATFORM_META.teamName}. Phase 1 Foundation.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="hover:text-[var(--color-primary)]">
              Architecture
            </Link>
            <Link href="/help" className="hover:text-[var(--color-primary)]">
              Support &amp; FAQ
            </Link>
            <Link href="/team" className="hover:text-[var(--color-primary)]">
              Team
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
