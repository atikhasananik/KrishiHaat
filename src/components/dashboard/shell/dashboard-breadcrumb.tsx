"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  findActiveNavItem,
  ROLE_HOME,
  ROLE_LABEL,
  type DashboardRole,
} from "@/lib/dashboard/navigation";

/** Breadcrumbs derive from the same nav config as the sidebar. */
export function DashboardBreadcrumb({ role }: { role: DashboardRole }) {
  const pathname = usePathname();
  const active = findActiveNavItem(pathname, role);
  const isHome = pathname === ROLE_HOME[role];
  const currentLabel = active?.label ?? (isHome ? "Overview" : "Dashboard");
  const isNested = !!active && pathname !== active.href;

  return (
    <Breadcrumb className="min-w-0">
      <BreadcrumbList className="flex-nowrap gap-1.5">
        <BreadcrumbItem className="hidden sm:inline-flex">
          <BreadcrumbLink
            render={<Link href={ROLE_HOME[role]} />}
            className="text-muted-foreground"
          >
            {ROLE_LABEL[role]} dashboard
          </BreadcrumbLink>
        </BreadcrumbItem>
        {!isHome || active ? (
          <BreadcrumbSeparator className="hidden sm:block" />
        ) : null}
        <BreadcrumbItem className="min-w-0">
          <BreadcrumbPage className="truncate font-medium text-brand-900">
            {isHome ? "Overview" : currentLabel}
          </BreadcrumbPage>
        </BreadcrumbItem>
        {isNested ? (
          <>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-muted-foreground">
                Details
              </BreadcrumbPage>
            </BreadcrumbItem>
          </>
        ) : null}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
