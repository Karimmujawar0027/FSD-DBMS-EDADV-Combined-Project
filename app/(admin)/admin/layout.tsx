import type { ReactNode } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0 bg-[var(--color-bg-main)]">
        <SiteHeader />
        <div className="flex-1 p-5 sm:p-8">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
