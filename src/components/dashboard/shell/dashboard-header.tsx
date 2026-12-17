"use client";

import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  UserMenu,
  type NavbarUser,
} from "@/components/layout/navbar/UserMenu";
import type { DashboardRole } from "@/lib/dashboard/navigation";
import { DashboardBreadcrumb } from "./dashboard-breadcrumb";

/**
 * Sticky 64px dashboard topbar: sidebar toggle, breadcrumbs, account
 * menu. No search or notification bell until those features are real.
 */
export function DashboardHeader({
  user,
  role,
  onSignOut,
}: {
  user: NavbarUser;
  role: DashboardRole;
  onSignOut: () => void;
}) {
  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white px-4 md:px-6">
      <SidebarTrigger className="-ml-1 text-brand-900" />
      <Separator orientation="vertical" className="h-5!" />
      <DashboardBreadcrumb role={role} />
      <div className="ml-auto flex items-center gap-2">
        <UserMenu
          user={user}
          onLogout={onSignOut}
          profileHref="/dashboard/profile"
        />
      </div>
    </header>
  );
}
