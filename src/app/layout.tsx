import type { Metadata } from "next";
import { DM_Sans, Sora } from "next/font/google";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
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
  title: "KrishiHaat — Fresh Harvest, Straight from Farmers to Your Home",
  description:
    "Pre-order upcoming harvests directly from verified farmer groups in Bangladesh. Paid before harvest, delivered after picking.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body
        className={`${dmSans.variable} ${sora.variable} flex min-h-full flex-col font-sans antialiased`}
      >
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  );
}
