"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { findActiveNavItem, ROLE_HOME, type DashboardRole } from "@/lib/dashboard/navigation";

/** Breadcrumbs derive from the same nav config as the sidebar. */
export function DashboardBreadcrumb({ role }: { role: DashboardRole }) {
  const pathname = usePathname();
  const t = useTranslations("dashboardNavigation");
  const tCommon = useTranslations("common");
  const roleLabel = useTranslations("common");
  const active = findActiveNavItem(pathname, role);
  const isHome = pathname === ROLE_HOME[role];
  const itemKeys: Record<string, string> = {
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
  const currentLabel = active
    ? t(itemKeys[active.label])
    : isHome
      ? t("overview")
      : tCommon("dashboard");
  const isNested = !!active && pathname !== active.href;

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap gap-1.5">
        <BreadcrumbItem className="hidden sm:inline-flex">
          <BreadcrumbLink
            render={<Link href={ROLE_HOME[role]} />}
            className="text-muted-foreground"
          >
            {t("roleDashboard", {
              role: roleLabel(
                role === "user"
                  ? "roleBuyer"
                  : role === "operator"
                    ? "roleOperator"
                    : "roleAdmin",
              ),
            })}
          </BreadcrumbLink>
        </BreadcrumbItem>
        {!isHome || active ? (
          <BreadcrumbSeparator className="hidden sm:block" />
        ) : null}
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="truncate font-medium text-brand-900">
            {isHome ? t("overview") : currentLabel}
          </BreadcrumbPage>
        </BreadcrumbItem>
        {isNested ? (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-muted-foreground">
                {t("details")}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </>
        ) : null}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
