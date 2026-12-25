"use client";

import type { CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { signOut, useSession } from "@/lib/auth/auth-client";
import { clearApiToken } from "@/lib/api";
import { toNavbarUser } from "@/lib/auth/auth-utils";
import { normalizeDashboardRole } from "@/lib/dashboard/navigation";
import { DashboardHeader } from "./dashboard-header";
import { DashboardSidebar } from "./dashboard-sidebar";

/** 264px expanded / 76px icon rail (DESIGN-DIRECTION §5). */
const shellVars = {
  "--sidebar-width": "16.5rem",
  "--sidebar-width-icon": "4.75rem",
} as CSSProperties;

/**
 * Dashboard shell used by every /dashboard route. Rendered inside
 * ProtectedRoute, so a session exists by the time this mounts.
 */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const t = useTranslations("dashboard");
  const { data: session } = useSession();
  const role = normalizeDashboardRole(session?.user.role);
  const user = session ? toNavbarUser(session.user) : null;

  const handleSignOut = async () => {
    await signOut();
    clearApiToken();
    router.replace("/login");
    router.refresh();
  };

  return (
    <TooltipProvider>
      <SidebarProvider style={shellVars} className="bg-background">
        <a
          href="#main"
          data-print-hide
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-900 focus:ring-2 focus:ring-brand-700"
        >
          {t("skipToContent")}
        </a>
        <div data-print-hide>
          <DashboardSidebar
            role={role}
            isVerifiedOperator={!!session?.user.isVerified}
            onSignOut={handleSignOut}
          />
        </div>
        <SidebarInset className="min-w-0 bg-background">
          {user ? (
            <div data-print-hide>
              <DashboardHeader
                user={user}
                role={role}
                onSignOut={handleSignOut}
              />
            </div>
          ) : (
            <div className="h-16 shrink-0 border-b border-line bg-card" />
          )}
          <main
            id="main"
            className="flex-1 px-4 py-6 md:px-6 lg:px-8 lg:py-8 print:p-0 print:m-0 print:bg-transparent"
          >
            {children}
          </main>
          <div data-print-hide>
            <Toaster position="bottom-right" />
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
