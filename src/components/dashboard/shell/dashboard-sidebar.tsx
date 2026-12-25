"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { House, Lock, LogOut, Sprout } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuBadge,
  useSidebar,
} from "@/components/ui/sidebar";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";
import {
  DASHBOARD_NAV,
  isNavItemActive,
  ROLE_HOME,
  type DashboardRole,
} from "@/lib/dashboard/navigation";

/**
 * Role-aware dashboard sidebar. Items come only from
 * DASHBOARD_NAV[role] (session role), never from the URL.
 */
export function DashboardSidebar({
  role,
  isVerifiedOperator,
  onSignOut,
}: {
  role: DashboardRole;
  isVerifiedOperator: boolean;
  onSignOut: () => void;
}) {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  const { count: wishlistCount } = useWishlist();
  const t = useTranslations("dashboardNavigation");

  const sectionLabels: Record<string, string> = {
    Overview: "overview",
    Manage: "manage",
    Account: "account",
  };
  const itemLabels: Record<string, string> = {
    Overview: "overview",
    "My orders": "myOrders",
    Payments: "payments",
    Wishlist: "wishlist",
    "My batches": "myBatches",
    "Add batch": "addBatch",
    Crops: "crops",
    Users: "users",
    Batches: "batches",
    Transactions: "transactions",
    Profile: "profile",
  };

  const closeOnNavigate = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-line [&_[data-sidebar=menu-button]]:transition-colors"
    >
      <SidebarHeader className="h-16 justify-center border-b border-line px-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="KrishiHaat"
              render={<Link href={ROLE_HOME[role]} onClick={closeOnNavigate} />}
              className="group-data-[collapsible=icon]:mx-auto"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-100">
                <Sprout
                  aria-hidden
                  className="size-4 text-brand-900"
                  strokeWidth={1.9}
                />
              </span>
              <span className="font-display truncate text-lg leading-none font-bold text-brand-900 group-data-[collapsible=icon]:hidden">
                KrishiHaat
              </span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="px-0 py-2">
        {DASHBOARD_NAV[role].map((section) => (
          <SidebarGroup key={section.label}>
            <SidebarGroupLabel className="text-[11px] font-medium tracking-wide text-muted-foreground">
              {t(sectionLabels[section.label])}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(pathname, item);
                  const locked =
                    item.requiresVerifiedOperator && !isVerifiedOperator;

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        isActive={active}
                        tooltip={
                          locked
                            ? "Available after your account is verified"
                            : t(itemLabels[item.label])
                        }
                        aria-disabled={locked || undefined}
                        aria-current={active ? "page" : undefined}
                        onClick={locked ? undefined : closeOnNavigate}
                        render={
                          locked ? (
                            <button type="button" className="cursor-not-allowed" />
                          ) : (
                            <Link href={item.href} />
                          )
                        }
                        className={cn(
                          "relative h-9 text-[13.5px] font-medium text-ink transition-colors group-data-[collapsible=icon]:mx-auto",
                          active &&
                            "bg-brand-100 font-semibold text-brand-900 before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:rounded-full before:bg-brand-700 hover:bg-brand-100 hover:text-brand-900",
                          locked && "opacity-55",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-6 shrink-0 items-center justify-center rounded-md",
                            active && "bg-card/70",
                          )}
                        >
                          <Icon aria-hidden className="size-4" />
                        </span>
                        <span>{t(itemLabels[item.label])}</span>
                      </SidebarMenuButton>
                      {locked ? (
                        <SidebarMenuBadge aria-hidden>
                          <Lock className="size-3" />
                        </SidebarMenuBadge>
                      ) : item.href === "/dashboard/user/wishlist" &&
                        wishlistCount > 0 ? (
                        <SidebarMenuBadge>
                          {wishlistCount > 99 ? "99+" : wishlistCount}
                        </SidebarMenuBadge>
                      ) : null}
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-0 border-t border-line p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={t("backHome")}
              render={<Link href="/" onClick={closeOnNavigate} />}
              className="h-9 text-[13.5px] font-medium text-muted-foreground group-data-[collapsible=icon]:mx-auto"
            >
              <House aria-hidden className="size-4" />
              <span>{t("backHome")}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip={t("signOut")}
              onClick={onSignOut}
              className="h-9 text-[13.5px] font-medium text-muted-foreground group-data-[collapsible=icon]:mx-auto hover:text-destructive"
            >
              <LogOut aria-hidden className="size-4" />
              <span>{t("signOut")}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
