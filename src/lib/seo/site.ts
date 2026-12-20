/**
 * Single source of truth for site-wide SEO values.
 *
 * `NEXT_PUBLIC_SITE_URL` is the canonical production origin (no trailing
 * slash), e.g. https://krishihaat-lemon.vercel.app. The fallback matches
 * ADR-014 so local builds and previews still emit valid absolute URLs.
 */
export const SITE_NAME = "KrishiHaat";

const FALLBACK_SITE_URL = "https://krishihaat-lemon.vercel.app";

function resolveSiteUrl(raw: string | undefined): string {
  const trimmed = raw?.trim();
  if (!trimmed) return FALLBACK_SITE_URL;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return FALLBACK_SITE_URL;
    }
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export const SITE_URL = resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL);

export const DEFAULT_DESCRIPTION =
  "Discover fresh agricultural produce directly from farmers through KrishiHaat's harvest pre-order marketplace in Bangladesh.";

export const DEFAULT_KEYWORDS = [
  "KrishiHaat",
  "harvest pre-order",
  "fresh produce Bangladesh",
  "farm to home",
  "verified farmers",
  "agricultural marketplace",
];

export const SOCIAL_IMAGE_ALT =
  "KrishiHaat — fresh harvest, direct from farmers. Pre-order seasonal produce from verified farmer groups across Bangladesh.";

/** Build an absolute URL for a site-relative path. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized === "/" ? "" : normalized}`;
}
