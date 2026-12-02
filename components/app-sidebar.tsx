"use client"

import * as React from "react"
import {
  BarChart3Icon,
  Building2Icon,
  ClipboardListIcon,
  CompassIcon,
  DropletsIcon,
  FilePlus2Icon,
  ImagesIcon,
  LayoutDashboardIcon,
  MapPinIcon,
  SearchCheckIcon,
  Settings2Icon,
  ShieldAlertIcon,
} from "lucide-react"

import { PLATFORM_META } from "@/lib/constants"
import { CivicCareLogo } from "@/components/common/CivicCareLogo"
import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavUser } from "@/components/nav-user"
import { TeamSwitcher } from "@/components/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"

const CIVIC_SIDEBAR_DATA = {
  user: {
    name: "CivicCare Desk",
    email: "Solapur Municipal Console",
    initials: "CC",
  },
  teams: [
    {
      name: `${PLATFORM_META.name} Portal`,
      logo: <CivicCareLogo variant="icon" size={22} />,
      plan: PLATFORM_META.municipality,
    },
    {
      name: "Public Works & Roads",
      logo: <Building2Icon className="size-4" />,
      plan: "72h Target SLA",
    },
    {
      name: "Water & Drainage",
      logo: <DropletsIcon className="size-4" />,
      plan: "24h–36h Target SLA",
    },
  ],
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
      isActive: true,
      items: [
        {
          title: "Overview",
          url: "/dashboard",
        },
        {
          title: "Admin Operations",
          url: "/admin",
        },
        {
          title: "Complaint Triage",
          url: "/admin/complaints",
        },
      ],
    },
    {
      title: "Explore Issues",
      url: "/explore",
      icon: <CompassIcon />,
    },
    {
      title: "Live Civic Map",
      url: "/map",
      icon: <MapPinIcon />,
    },
    {
      title: "Civic Gallery",
      url: "/gallery",
      icon: <ImagesIcon />,
    },
    {
      title: "Track Complaints",
      url: "/track",
      icon: <SearchCheckIcon />,
    },
    {
      title: "Analytics",
      url: "/analytics",
      icon: <BarChart3Icon />,
      items: [
        {
          title: "Public Analytics",
          url: "/analytics",
        },
        {
          title: "SLA Analytics",
          url: "/admin/analytics",
        },
      ],
    },
    {
      title: "Report an Issue",
      url: "/report",
      icon: <FilePlus2Icon />,
    },
    {
      title: "Settings",
      url: "/citizen/profile",
      icon: <Settings2Icon />,
    },
  ],
  projects: [
    {
      name: "Dashboard Home",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
    },
    {
      name: "Complaint Triage",
      url: "/admin/complaints",
      icon: <ClipboardListIcon />,
    },
    {
      name: "SLA Analytics",
      url: "/admin/analytics",
      icon: <BarChart3Icon />,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="border-b border-[var(--color-border)]/70">
        <TeamSwitcher teams={CIVIC_SIDEBAR_DATA.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={CIVIC_SIDEBAR_DATA.navMain} />
        <NavProjects projects={CIVIC_SIDEBAR_DATA.projects} />

        <div className="mt-auto px-3 pb-2 group-data-[collapsible=icon]:hidden">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] p-3 text-[11px] leading-relaxed text-[var(--color-navy)]">
            <p className="flex items-center gap-1.5 font-semibold">
              <ShieldAlertIcon
                className="h-3.5 w-3.5 shrink-0 text-[var(--color-warning)]"
                aria-hidden="true"
              />
              <span>RBAC Pending Phase 2</span>
            </p>
            <p className="mt-1 text-[var(--color-text-secondary)]">
              Role-based admin authorization activates in Phase 2.
            </p>
          </div>
        </div>
      </SidebarContent>
      <SidebarFooter className="border-t border-[var(--color-border)]/70">
        <NavUser user={CIVIC_SIDEBAR_DATA.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
