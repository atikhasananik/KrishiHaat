"use client";

import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { useTranslations } from "next-intl";
import { LOCALE_COOKIE, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "EN" },
  { value: "bn", label: "বাংলা" },
];

/**
 * Compact segmented EN | বাংলা switcher for the navbar/dashboard header
 * (ADR-018). Both languages always visible; switching writes the
 * preference cookie and refreshes in place — the current page and
 * query parameters are preserved, no reload, no homepage redirect.
 */
export function LanguageSwitcher({
  className,
  size = "sm",
}: {
  className?: string;
  /** `md` enlarges touch targets (mobile menu); `sm` is the compact navbar size. */
  size?: "sm" | "md";
}) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("common");

  const switchTo = (next: Locale) => {
    if (next === locale) return;
    const secure = window.location.protocol === "https:" ? "; secure" : "";
    // Intentional: the locale cookie is the persistence mechanism (ADR-018).
    // eslint-disable-next-line react-hooks/immutability
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax${secure}`;
    router.refresh();
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full bg-brand-100/70 p-0.5",
        className,
      )}
    >
      {OPTIONS.map((option) => {
        const active = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            lang={option.value}
            onClick={() => switchTo(option.value)}
            className={cn(
              "rounded-full leading-none font-semibold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none",
              size === "md" ? "h-9 px-4 text-sm" : "h-7 px-2.5 text-[11px]",
              active
                ? "bg-brand-900 text-cream shadow-sm"
                : "text-brand-900/70 hover:text-brand-900",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
