/**
 * Locale configuration (ADR-018). Cookie-based only: no /en or /bn URL
 * segments, so existing routes, the auth proxy, and shared links are
 * untouched. The brand name "KrishiHaat" is NEVER translated (including
 * in Bengali messages) — it is a proper noun everywhere it appears.
 */
export const SUPPORTED_LOCALES = ["en", "bn"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Preference cookie read server-side (root layout + next-intl). */
export const LOCALE_COOKIE = "krishihaat-locale";

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" &&
    (SUPPORTED_LOCALES as readonly string[]).includes(value)
  );
}

/**
 * Intl locale tags per surface. Bengali uses Latin digits
 * (bn-BD-u-nu-latn) so BDT amounts stay readable and calculations
 * display identically; dates/month names localize to Bengali.
 */
export const INTL_LOCALES: Record<Locale, { number: string; date: string }> = {
  en: { number: "en-BD", date: "en-GB" },
  bn: { number: "bn-BD-u-nu-latn", date: "bn-BD" },
};
