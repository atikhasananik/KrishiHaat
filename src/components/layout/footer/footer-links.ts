import { ROLE_DASHBOARD_HREF } from "../navbar/nav-links";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

/**
 * Footer navigation (DESIGN-DIRECTION §7/§8, register C20). Homepage
 * anchors resolve today (section heading ids); the rest are the planned
 * PAGE-INVENTORY routes the navbar already links to. No Contact/Terms/
 * Privacy links until those pages exist; contact details deferred (C20).
 * Social links live in social-links.ts (placeholder hrefs, C21).
 */
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Harvest Batches", href: "/batches" },
      { label: "Crops in Season", href: "/#crops-in-season-heading" },
      { label: "About", href: "/about" },
    ],
  },
  {
    heading: "For Farmers",
    links: [
      { label: "Become a Farmer", href: "/register" },
      { label: "Farmer Dashboard", href: ROLE_DASHBOARD_HREF.operator },
      { label: "How It Works", href: "/#how-it-works-heading" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "Frequently Asked Questions", href: "/#faq-heading" },
      { label: "My Orders", href: ROLE_DASHBOARD_HREF.user },
    ],
  },
];
