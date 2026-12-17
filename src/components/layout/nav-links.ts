export type NavbarRole = "user" | "operator" | "admin";

export interface NavLink {
  label: string;
  href: string;
}

/** Primary navigation, per PRD FR-X-02 and DESIGN-DIRECTION §7. */
export const NAV_LINKS: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Harvest Batches", href: "/batches" },
  { label: "AI Assistant", href: "/ai-assistant" },
  { label: "About", href: "/about" },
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
