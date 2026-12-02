"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowUpRightIcon,
  FolderIcon,
  MoreHorizontalIcon,
} from "lucide-react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"

export function NavProjects({
  projects,
}: {
  projects: {
    name: string
    url: string
    icon: React.ReactNode
  }[]
}) {
  const { isMobile } = useSidebar()
  const pathname = usePathname()

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-secondary)]">
        Quick Views
      </SidebarGroupLabel>
      <SidebarMenu>
        {projects.map((item) => {
          const active = pathname === item.url
          return (
            <SidebarMenuItem key={item.name}>
              <SidebarMenuButton
                isActive={active}
                render={<Link href={item.url} />}
              >
                {item.icon}
                <span>{item.name}</span>
              </SidebarMenuButton>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <SidebarMenuAction
                      showOnHover
                      className="aria-expanded:bg-muted"
                    />
                  }
                >
                  <MoreHorizontalIcon />
                  <span className="sr-only">More options for {item.name}</span>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  className="w-fit bg-[var(--color-surface)] border border-[var(--color-border)] shadow-[var(--shadow-md)]"
                  side={isMobile ? "bottom" : "right"}
                  align={isMobile ? "end" : "start"}
                >
                  <DropdownMenuItem
                    render={<Link href={item.url} />}
                    className="cursor-pointer"
                  >
                    <FolderIcon />
                    <span>Open View</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={<Link href="/explore" />}
                    className="cursor-pointer"
                  >
                    <ArrowUpRightIcon />
                    <span>Explore Public Issues</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
