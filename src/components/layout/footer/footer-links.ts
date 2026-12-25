import { ROLE_DASHBOARD_HREF } from "../navbar/nav-links";

export type FooterHeadingKey = "explore" | "forFarmers" | "support";

export type FooterLinkKey =
  | "home"
  | "harvestBatches"
  | "cropsInSeason"
  | "about"
  | "becomeFarmer"
  | "farmerDashboard"
  | "howItWorks"
  | "faq"
  | "myOrders";

export interface FooterLink {
  labelKey: FooterLinkKey;
  href: string;
}

export interface FooterColumn {
  headingKey: FooterHeadingKey;
  links: FooterLink[];
}

/**
 * Footer navigation (DESIGN-DIRECTION §7/§8, register C20). Homepage
 * anchors resolve today (section heading ids); the rest are the planned
 * PAGE-INVENTORY routes the navbar already links to. No Contact/Terms/
 * Privacy links until those pages exist; contact details deferred (C20).
 * Social links live in social-links.ts (placeholder hrefs, C21).
 * Labels are `footer` namespace keys (ADR-018).
 */
export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    headingKey: "explore",
    links: [
      { labelKey: "home", href: "/" },
      { labelKey: "harvestBatches", href: "/batches" },
      { labelKey: "cropsInSeason", href: "/#crops-in-season-heading" },
      { labelKey: "about", href: "/about" },
    ],
  },
  {
    headingKey: "forFarmers",
    links: [
      { labelKey: "becomeFarmer", href: "/register" },
      { labelKey: "farmerDashboard", href: ROLE_DASHBOARD_HREF.operator },
      { labelKey: "howItWorks", href: "/#how-it-works-heading" },
    ],
  },
  {
    headingKey: "support",
    links: [
      { labelKey: "faq", href: "/#faq-heading" },
      { labelKey: "myOrders", href: ROLE_DASHBOARD_HREF.user },
    ],
  },
];
