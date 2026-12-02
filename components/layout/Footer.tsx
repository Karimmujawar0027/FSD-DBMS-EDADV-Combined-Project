import Image from "next/image";
import Link from "next/link";
import { Building2, Info, Mail, MapPin } from "lucide-react";
import { FOOTER_LINKS, PLATFORM_META } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-[#262626] bg-[#171717] text-[#A3A3A3]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <span className="inline-flex rounded-[10px] ring-1 ring-[#404040]">
                <Image
                  src="/images/civiccare-logo.svg"
                  alt="CivicCare Logo"
                  width={36}
                  height={36}
                  className="h-9 w-9 shrink-0 rounded-[10px]"
                />
              </span>
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold text-[#FAFAFA] group-hover:text-[#D4D4D4] transition-colors">
                  {PLATFORM_META.name}
                </span>
                <span className="text-xs font-medium text-[#A3A3A3]">
                  {PLATFORM_META.subtitle}
                </span>
              </div>
            </Link>
            <p className="text-sm leading-relaxed text-[#A3A3A3] max-w-sm">
              A structured civic complaint management and public analytics platform
              designed to support transparent municipal workflows for{" "}
              <span className="font-medium text-[#FAFAFA]">
                {PLATFORM_META.municipality}
              </span>
              , {PLATFORM_META.region}.
            </p>
            <div className="inline-flex items-center gap-2 rounded-[var(--radius-md)] border border-[#262626] bg-[#262626]/70 px-3 py-1.5 text-xs font-medium text-[#D4D4D4]">
              <Building2 className="h-3.5 w-3.5 text-[#D4D4D4]" aria-hidden="true" />
              <span>Phase 1: Next.js UI/UX Foundation</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FAFAFA]">
              Quick Links
            </h2>
            <ul className="space-y-2 text-sm">
              {FOOTER_LINKS.quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#A3A3A3] hover:text-[#FAFAFA] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Citizen Resources */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FAFAFA]">
              Citizen Resources
            </h2>
            <ul className="space-y-2 text-sm">
              {FOOTER_LINKS.citizenResources.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-[#A3A3A3] hover:text-[#FAFAFA] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform & Contact Placeholder */}
          <div className="lg:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#FAFAFA]">
              Platform Information
            </h2>
            <div className="space-y-2.5 text-sm">
              <p className="flex items-start gap-2">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D4D4D4]"
                  aria-hidden="true"
                />
                <span>Solapur, Maharashtra, India (Target Region)</span>
              </p>
              <p className="flex items-start gap-2">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D4D4D4]"
                  aria-hidden="true"
                />
                <span>
                  Civic Desk Contact{" "}
                  <span className="text-xs text-[#737373]">
                    (Placeholder — configured in Phase 2)
                  </span>
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Academic Project Disclaimer */}
        <div className="mt-10 rounded-[var(--radius-lg)] border border-[#262626] bg-[#262626]/60 p-4 flex items-start gap-3">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-[#D4D4D4]"
            aria-hidden="true"
          />
          <p className="text-xs leading-relaxed text-[#A3A3A3]">
            <span className="font-semibold text-[#FAFAFA]">
              Academic &amp; Demonstration Disclaimer:{" "}
            </span>
            CivicCare is an academic civic-technology platform developed by Team{" "}
            <Link href="/team" className="font-medium text-[#FAFAFA] underline underline-offset-2 hover:text-[#D4D4D4]">
              {PLATFORM_META.teamName}
            </Link>
            . All complaint references, ward distributions, SLA timelines, and
            analytics shown in Phase 1 are demonstration preview records and do not
            represent official verified Solapur Municipal Corporation statistics or
            live municipal channels.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-[#262626] pt-6 text-xs text-[#737373] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 CivicCare — Built by Team {PLATFORM_META.teamName}. Phase 1 Foundation.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="hover:text-[#FAFAFA] transition-colors">
              Architecture
            </Link>
            <Link href="/help" className="hover:text-[#FAFAFA] transition-colors">
              Support &amp; FAQ
            </Link>
            <Link href="/team" className="hover:text-[#FAFAFA] transition-colors">
              Team
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
