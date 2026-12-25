import type { Metadata } from "next";
import { cookies } from "next/headers";
import { DM_Sans, Noto_Sans_Bengali, Sora } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_COOKIE,
} from "@/i18n/config";
import { NotificationProvider } from "@/components/notifications/notification-provider";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_KEYWORDS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/site";
import "./globals.css";

/** DM Sans: body/UI text (400/500/600). Sora: headings/brand (600/700). */
const dmSans = DM_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const sora = Sora({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700"],
});

/** Bengali fallback (ADR-018): glyphs Sora/DM Sans lack fall through to this. */
const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bn",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  keywords: DEFAULT_KEYWORDS,
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_US",
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    description: DEFAULT_DESCRIPTION,
  },
};

export default async function RootLayout({
  children,
}: LayoutProps<"/">) {
  // Cookie-based locale (ADR-018): same source next-intl reads, so the
  // lang attribute and client messages always agree (no hydration drift).
  const cookieStore = await cookies();
  const rawLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const messages = await getMessages({ locale });

  return (
    <html
      lang={locale}
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body
        className={`${dmSans.variable} ${sora.variable} ${notoBengali.variable} flex min-h-full flex-col font-sans antialiased`}
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider>
            <NotificationProvider>
              <WishlistProvider>
                <SmoothScrollProvider>{children}</SmoothScrollProvider>
              </WishlistProvider>
            </NotificationProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
