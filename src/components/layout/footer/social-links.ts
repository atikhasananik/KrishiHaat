/**
 * ⚠️ TEMPORARY PLACEHOLDER HREFS (DESIGN-DIRECTION §27 C21): no real
 * KrishiHaat profile URLs exist yet, so every href is "#" until the owner
 * supplies them. Replace the hrefs here in one place — nothing else
 * changes. Icons are current Simple Icons SVG paths (lucide ships no
 * brand icons).
 */
export type SocialId = "x" | "facebook" | "instagram" | "linkedin" | "youtube";

export interface SocialLink {
  id: SocialId;
  label: string;
  href: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  { id: "x", label: "X", href: "#" },
  { id: "facebook", label: "Facebook", href: "#" },
  { id: "instagram", label: "Instagram", href: "#" },
  { id: "linkedin", label: "LinkedIn", href: "#" },
  { id: "youtube", label: "YouTube", href: "#" },
];
