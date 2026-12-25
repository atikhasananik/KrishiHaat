export type NavbarRole = "user" | "operator" | "admin";

/** Translation keys under the `navigation` namespace (messages/*.json). */
export type NavLabelKey = "home" | "harvestBatches" | "aiAssistant" | "about";

export interface NavLink {
  labelKey: NavLabelKey;
  href: string;
}

/** Primary navigation, per PRD FR-X-02 and DESIGN-DIRECTION §7. */
export const NAV_LINKS: NavLink[] = [
  { labelKey: "home", href: "/" },
  { labelKey: "harvestBatches", href: "/batches" },
  { labelKey: "aiAssistant", href: "/ai-assistant" },
  { labelKey: "about", href: "/about" },
];

/** Each role lands on its own dashboard after login (PRD FR-AUTH-07). */
export const ROLE_DASHBOARD_HREF: Record<NavbarRole, string> = {
  user: "/dashboard/user",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
};

export function isActiveNavLink(
  pathname: string | null,
  href: string,
): boolean {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
