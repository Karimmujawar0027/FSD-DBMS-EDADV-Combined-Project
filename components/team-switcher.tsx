"use client"

import * as React from "react"
import Link from "next/link"
import { ChevronsUpDownIcon, ArrowUpRightIcon } from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function TeamSwitcher({
  teams,
}: {
  teams: {
    name: string
    logo: React.ReactNode
    plan: string
  }[]
}) {
  const { isMobile } = useSidebar()
  const [activeTeam, setActiveTeam] = React.useState(teams[0])

  if (!activeTeam) {
    return null
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-open:bg-sidebar-accent data-open:text-sidebar-accent-foreground"
              />
            }
          >
            <div className="flex aspect-square size-8 items-center justify-center rounded-lg border border-[#DCFCE7] bg-[#F0FDF4] text-[#228B22] dark:border-[#14532D] dark:bg-[#14532D]/35 dark:text-[#DCFCE7]">
              {activeTeam.logo}
            </div>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold text-[var(--color-navy)]">
                {activeTeam.name}
              </span>
              <span className="truncate text-xs text-[var(--color-text-secondary)]">
                {activeTeam.plan}
              </span>
            </div>
            <ChevronsUpDownIcon className="ml-auto text-[var(--color-text-secondary)]" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-md)]"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-[var(--color-text-secondary)]">
                Municipal Units
              </DropdownMenuLabel>
              {teams.map((team) => (
                <DropdownMenuItem
                  key={team.name}
                  onClick={() => setActiveTeam(team)}
                  className="gap-2.5 p-2 cursor-pointer"
                >
                  <div className="flex size-6 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-bg-main)] text-[var(--color-primary)]">
                    {team.logo}
                  </div>
                  <div className="flex flex-col leading-tight">
                    <span className="text-sm font-medium text-[var(--color-navy)]">
                      {team.name}
                    </span>
                    <span className="text-[11px] text-[var(--color-text-secondary)]">
                      {team.plan}
                    </span>
                  </div>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                render={<Link href="/explore" />}
                className="gap-2 p-2 cursor-pointer text-[var(--color-primary)] font-medium"
              >
                <ArrowUpRightIcon className="size-4" />
                <span>View Public Issue Queue</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
