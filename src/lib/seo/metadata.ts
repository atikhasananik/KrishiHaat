import type { Metadata } from "next";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  SITE_NAME,
  SITE_URL,
  SOCIAL_IMAGE_ALT,
} from "./site";

interface PageMetadataOptions {
  /** Page title without the brand suffix (the root template adds it). */
  title: string;
  /** Use the title verbatim and skip the "%s | KrishiHaat" template. */
  absoluteTitle?: boolean;
  description?: string;
  /** Site-relative path used for canonical and og:url. */
  path: string;
  type?: "website" | "article";
  keywords?: string[];
  noIndex?: boolean;
}

/**
 * Complete per-page metadata. Every field is set explicitly so child pages
 * do not accidentally inherit the homepage's canonical URL or robots rules.
 *
 * Social titles are omitted on purpose: Next resolves them from the final
 * document title (including the root title template), avoiding a duplicated
 * "| KrishiHaat" suffix.
 */
export function buildPageMetadata({
  title,
  absoluteTitle = false,
  description = DEFAULT_DESCRIPTION,
  path,
  type = "website",
  keywords,
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const url = `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: {
      canonical: path,
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_US",
      url,
      description,
      // Page-level openGraph replaces the root layout's social fields, so the
      // generated file-convention routes are referenced explicitly.
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: SOCIAL_IMAGE_ALT,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      description,
      images: [
        {
          url: "/twitter-image",
          width: 1200,
          height: 630,
          alt: SOCIAL_IMAGE_ALT,
        },
      ],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

export { DEFAULT_KEYWORDS };
