"use client";

import { usePathname } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  UserMenu,
  type NavbarUser,
} from "@/components/layout/navbar/UserMenu";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { ThemeToggle } from "@/components/layout/navbar/ThemeToggle";
import {
  findActiveNavItem,
  type DashboardRole,
} from "@/lib/dashboard/navigation";
import { DashboardBreadcrumb } from "./dashboard-breadcrumb";

/**
 * Sticky 64px dashboard topbar: sidebar toggle, breadcrumbs,
 * notification bell, account menu.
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
  const pathname = usePathname();
  const title = findActiveNavItem(pathname, role)?.label ?? "Dashboard";

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-card px-4 md:px-6">
      <SidebarTrigger className="-ml-1 text-brand-900" />
      <Separator orientation="vertical" className="hidden h-5! sm:block" />
      <span className="font-display hidden max-w-44 truncate text-base font-semibold text-brand-900 sm:block">
        {title}
      </span>
      <div className="hidden min-w-0 lg:block">
        <DashboardBreadcrumb role={role} />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <LanguageSwitcher />
        <NotificationBell />
        <ThemeToggle className="text-ink" />
        <UserMenu
          user={user}
          onLogout={onSignOut}
          profileHref="/dashboard/profile"
        />
      </div>
    </header>
  );
}
