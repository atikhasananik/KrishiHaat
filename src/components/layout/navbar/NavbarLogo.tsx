"use client";

import Link from "next/link";
import { Sprout } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * Brand block shared by the navbar and (later) the dashboard topbar.
 * Wordmark size/style must stay identical on every page (PRD FR-X-02).
 * `tone="onDark"` is the footer variant (leaf mark + cream wordmark) —
 * same size/style, colourway only.
 */
export function NavbarLogo({
  onNavigate,
  tone = "light",
}: {
  onNavigate?: () => void;
  tone?: "light" | "onDark";
}) {
  const t = useTranslations("navigation");
  const onDark = tone === "onDark";
  return (
    <Link
      href="/"
      onClick={onNavigate}
      aria-label={t("logoHome")}
      className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:outline-none ${
        onDark
          ? "focus-visible:ring-leaf/80"
          : "focus-visible:ring-brand-700/70"
      }`}
    >
      <Sprout
        aria-hidden
        className={`size-6 ${onDark ? "text-leaf" : "text-brand-900"}`}
        strokeWidth={1.8}
      />
      <span
        className={`font-display text-lg leading-none font-bold lg:text-xl ${
          onDark ? "text-cream" : "text-brand-900"
        }`}
      >
        KrishiHaat
      </span>
    </Link>
  );
}
