import type { Metadata } from "next";
import { DM_Sans, Sora } from "next/font/google";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body
        className={`${dmSans.variable} ${sora.variable} flex min-h-full flex-col font-sans antialiased`}
      >
        <ThemeProvider>
          <NotificationProvider>
            <WishlistProvider>
              <SmoothScrollProvider>{children}</SmoothScrollProvider>
            </WishlistProvider>
          </NotificationProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
