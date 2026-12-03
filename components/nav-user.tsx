"use client"

import Link from "next/link"
import {
  BarChart3Icon,
  ChevronsUpDownIcon,
  ClipboardListIcon,
  HomeIcon,
  LogInIcon,
  UserCheckIcon,
} from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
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

export function NavUser({
  user,
}: {
  user: {
    name: string
    email: string
    initials?: string
  }
}) {
  const { isMobile } = useSidebar()
  const initials = user.initials ?? "CC"

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton size="lg" className="aria-expanded:bg-muted" />
            }
          >
            <Avatar className="rounded-lg border border-[var(--color-primary-border)]">
              <AvatarFallback className="rounded-lg bg-[var(--color-primary-soft)] text-xs font-semibold text-[var(--color-primary)]">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-semibold text-[var(--color-navy)]">
                {user.name}
              </span>
              <span className="truncate text-xs text-[var(--color-text-secondary)]">
                {user.email}
              </span>
            </div>
            <ChevronsUpDownIcon className="ml-auto size-4 text-[var(--color-text-secondary)]" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="min-w-56 bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-md)]"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2.5 px-1.5 py-1.5 text-left text-sm">
                  <Avatar className="rounded-lg border border-[var(--color-primary-border)]">
                    <AvatarFallback className="rounded-lg bg-[var(--color-primary-soft)] text-xs font-semibold text-[var(--color-primary)]">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold text-[var(--color-navy)]">
                      {user.name}
                    </span>
                    <span className="truncate text-xs text-[var(--color-text-secondary)]">
                      {user.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                render={<Link href="/citizen/complaints" />}
                className="cursor-pointer"
              >
                <ClipboardListIcon />
                <span>Citizen Portal</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href="/citizen/profile" />}
                className="cursor-pointer"
              >
                <UserCheckIcon />
                <span>Resident Profile</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href="/analytics" />}
                className="cursor-pointer"
              >
                <BarChart3Icon />
                <span>Public Analytics</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                render={<Link href="/login" />}
                className="cursor-pointer"
              >
                <LogInIcon />
                <span>Switch Account / Sign In</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href="/" />}
                className="cursor-pointer"
              >
                <HomeIcon />
                <span>Exit to Public Site</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
