import {
  CreditCard,
  Heart,
  LayoutDashboard,
  Leaf,
  Package,
  Plus,
  ReceiptText,
  ShoppingBag,
  Sprout,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";

/** Roles that exist in the Better Auth user model (`user` = Buyer, `operator` = Farmer). */
export type DashboardRole = "user" | "operator" | "admin";

export interface DashboardNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** True for a section index route so nested routes don't also highlight it. */
  exact?: boolean;
  /** Operator-only: the server rejects batch writes until `isVerified`. */
  requiresVerifiedOperator?: boolean;
}

export interface DashboardNavSection {
  label: string;
  items: DashboardNavItem[];
}

export const ROLE_LABEL: Record<DashboardRole, string> = {
  user: "Buyer",
  operator: "Operator",
  admin: "Admin",
};

/** Each role lands on its own dashboard after login (PRD FR-AUTH-07). */
export const ROLE_HOME: Record<DashboardRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

/**
 * Single source of truth for sidebar items, active highlighting,
 * breadcrumbs and the page title. Only routes a role can access are
 * listed for it (DESIGN-DIRECTION §7).
 */
export const DASHBOARD_NAV: Record<DashboardRole, DashboardNavSection[]> = {
  user: [
    {
      label: "Overview",
      items: [
        {
          label: "Overview",
          href: "/dashboard/user",
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      label: "Manage",
      items: [
        {
          label: "My orders",
          href: "/dashboard/user/orders",
          icon: ShoppingBag,
        },
        {
          label: "Payments",
          href: "/dashboard/user/payments",
          icon: CreditCard,
        },
        {
          label: "Wishlist",
          href: "/dashboard/user/wishlist",
          icon: Heart,
        },
      ],
    },
    {
      label: "Account",
      items: [
        {
          label: "Profile",
          href: "/dashboard/profile",
          icon: UserRound,
        },
      ],
    },
  ],
  operator: [
    {
      label: "Overview",
      items: [
        {
          label: "Overview",
          href: "/dashboard/operator",
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      label: "Manage",
      items: [
        {
          label: "My batches",
          href: "/dashboard/operator/my-batches",
          icon: Sprout,
        },
        {
          label: "Add batch",
          href: "/dashboard/operator/add-batch",
          icon: Plus,
          requiresVerifiedOperator: true,
        },
        {
          label: "Payments",
          href: "/dashboard/operator/payments",
          icon: CreditCard,
        },
      ],
    },
    {
      label: "Account",
      items: [
        {
          label: "Profile",
          href: "/dashboard/profile",
          icon: UserRound,
        },
      ],
    },
  ],
  admin: [
    {
      label: "Overview",
      items: [
        {
          label: "Overview",
          href: "/dashboard/admin",
          icon: LayoutDashboard,
          exact: true,
        },
      ],
    },
    {
      label: "Manage",
      items: [
        {
          label: "Crops",
          href: "/dashboard/admin/crops",
          icon: Leaf,
        },
        {
          label: "Users",
          href: "/dashboard/admin/users",
          icon: Users,
        },
        {
          label: "Batches",
          href: "/dashboard/admin/batches",
          icon: Package,
        },
        {
          label: "Transactions",
          href: "/dashboard/admin/transactions",
          icon: ReceiptText,
        },
      ],
    },
    {
      label: "Account",
      items: [
        {
          label: "Profile",
          href: "/dashboard/profile",
          icon: UserRound,
        },
      ],
    },
  ],
};

/** Normalise the session role; unknown/absent roles behave as Buyer. */
export function normalizeDashboardRole(
  role?: string | null,
): DashboardRole {
  return role === "operator" || role === "admin" ? role : "user";
}

export function isNavItemActive(
  pathname: string,
  item: DashboardNavItem,
): boolean {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

/** Longest matching item, so nested routes resolve to the right crumb. */
export function findActiveNavItem(
  pathname: string,
  role: DashboardRole,
): DashboardNavItem | undefined {
  const items = DASHBOARD_NAV[role].flatMap((section) => section.items);
  return items
    .filter((item) => isNavItemActive(pathname, item))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
