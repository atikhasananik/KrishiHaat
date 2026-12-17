import type { Metadata } from "next";
import { Fraunces, Inter } from "next/font/google";
import { Navbar } from "@/components/layout/Navbar";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "KrishiHaat — Fresh Harvest, Straight from Farmers to Your Home",
  description:
    "Pre-order upcoming harvests directly from verified farmer groups in Bangladesh. Paid before harvest, delivered after picking.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body
        className={`${inter.variable} ${fraunces.variable} flex min-h-full flex-col font-sans antialiased`}
      >
        <Navbar />
        <main id="main" className="flex flex-1 flex-col">
          {children}
        </main>
      </body>
    </html>
  );
}
