"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { isActiveNavLink, NAV_LINKS } from "./nav-links";

export function DesktopNavigation({ className }: { className?: string }) {
  const pathname = usePathname();
  const t = useTranslations("navigation");

  return (
    <nav aria-label={t("primary")} className={className}>
      <ul className="flex items-center gap-0.5 lg:gap-1.5">
        {NAV_LINKS.map((link) => {
          const active = isActiveNavLink(pathname, link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-11 items-center rounded-md px-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-brand-700/70 focus-visible:outline-none lg:px-3.5 lg:text-[15px]",
                  active
                    ? "text-brand-700"
                    : "text-ink/80 hover:text-brand-900",
                )}
              >
                {t(link.labelKey)}
                {active && (
                  <span
                    aria-hidden
                    className="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-brand-700 lg:inset-x-3.5"
                  />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
