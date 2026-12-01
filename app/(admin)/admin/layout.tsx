import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowLeft,
  BarChart3,
  ClipboardList,
  LayoutDashboard,
  ShieldAlert,
} from "lucide-react";
import { PLATFORM_META } from "@/lib/constants";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", Icon: LayoutDashboard },
  { label: "Complaint Triage", href: "/admin/complaints", Icon: ClipboardList },
  { label: "SLA Analytics", href: "/admin/analytics", Icon: BarChart3 },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--color-bg-main)]">
      {/* Admin Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--color-border)] bg-[var(--color-surface)] flex flex-col justify-between">
        <div className="p-4 sm:p-5 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <Image
                src="/images/civiccare-logo.svg"
                alt="CivicCare Logo"
                width={32}
                height={32}
                className="h-8 w-8"
              />
              <div className="leading-tight">
                <p className="text-sm font-bold text-[var(--color-navy)]">
                  {PLATFORM_META.name} Admin
                </p>
                <p className="text-[11px] text-[var(--color-text-secondary)]">
                  Phase 1 Console Shell
                </p>
              </div>
            </Link>
          </div>

          <nav aria-label="Admin Console" className="flex lg:flex-col gap-1 overflow-x-auto">
            {ADMIN_NAV.map(({ label, href, Icon }) => (
              <Link
                key={href}
                href={href}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-sm font-medium text-[var(--color-text-tertiary)] hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-navy)] transition-colors"
              >
                <Icon className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden lg:block border-t border-[var(--color-border)] p-4 space-y-3">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-3 text-[11px] leading-relaxed text-[var(--color-navy)]">
            <p className="font-semibold flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5 text-[var(--color-warning)]" aria-hidden="true" />
              <span>RBAC Pending Phase 2</span>
            </p>
            <p className="mt-1 text-[var(--color-text-secondary)]">
              Role-based admin authorization activates in Phase 2.
            </p>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exit to Public Site</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8">{children}</main>
    </div>
  );
}
