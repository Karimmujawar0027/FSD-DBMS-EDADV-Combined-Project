"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeftIcon } from "lucide-react"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme/ThemeToggle"

const ROUTE_BREADCRUMBS: Record<string, { section: string; sectionHref: string; page: string }> = {
  "/dashboard": {
    section: "CivicCare",
    sectionHref: "/",
    page: "Dashboard",
  },
  "/admin": {
    section: "CivicCare Admin",
    sectionHref: "/admin",
    page: "Overview",
  },
  "/admin/complaints": {
    section: "CivicCare Admin",
    sectionHref: "/admin",
    page: "Complaint Triage",
  },
  "/admin/analytics": {
    section: "CivicCare Admin",
    sectionHref: "/admin",
    page: "SLA Analytics",
  },
}

export function SiteHeader() {
  const pathname = usePathname()
  const normalizedPath =
    pathname.endsWith("/") && pathname.length > 1
      ? pathname.slice(0, -1)
      : pathname
  const crumb = ROUTE_BREADCRUMBS[normalizedPath] ?? {
    section: "CivicCare",
    sectionHref: "/",
    page: "Dashboard",
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 backdrop-blur-sm transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="-ml-1 text-[var(--color-navy)] hover:bg-[var(--color-bg-secondary)]" />
        <Separator
          orientation="vertical"
          className="mx-1 data-vertical:h-4 data-vertical:self-auto"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem className="hidden sm:inline-flex">
              <BreadcrumbLink
                render={<Link href={crumb.sectionHref} />}
                className="text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
              >
                {crumb.section}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="hidden sm:inline-flex" />
            <BreadcrumbItem>
              <BreadcrumbPage className="font-semibold text-[var(--color-navy)]">
                {crumb.page}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <ThemeToggle />
        <Link
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-colors hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-primary)]"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Exit to Public Site</span>
        </Link>
      </div>
    </header>
  )
}
