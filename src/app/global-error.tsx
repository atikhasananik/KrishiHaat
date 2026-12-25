"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Last-resort fallback for failures in the root layout itself. It replaces
 * the root layout, so it must render its own <html>/<body>, and styles are
 * inline to stay independent of the root document. CSS variables follow
 * `prefers-color-scheme` so the fallback matches Light and Dark OS themes.
 */
const THEME_STYLES = `
  :root {
    color-scheme: light;
    --ge-bg: #F7F5EC;
    --ge-fg: #1E2A23;
    --ge-muted: #5C6E62;
    --ge-brand: #174D35;
    --ge-brand-fg: #FFFFFF;
    --ge-accent: #E4F0E6;
    --ge-accent-fg: #174D35;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      color-scheme: dark;
      --ge-bg: #0C1A13;
      --ge-fg: #E9F1EA;
      --ge-muted: #9DB3A4;
      --ge-brand: #267A50;
      --ge-brand-fg: #FFFFFF;
      --ge-accent: #1B3B2A;
      --ge-accent-fg: #D9EEE0;
    }
  }
`;

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getBrowserLocale,
    getServerLocale,
  );

  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("[KrishiHaat] Global error boundary caught:", error);
      return;
    }

    const digest =
      error && typeof error === "object" && "digest" in error
        ? (error as { digest?: unknown }).digest
        : undefined;
    const name = error instanceof Error ? error.name : typeof error;
    console.error("[KrishiHaat] Global error boundary caught:", {
      name,
      digest,
    });
  }, [error]);

  const copy =
    locale === "bn"
      ? {
          errorTitle: "কিছু সমস্যা হয়েছে",
          errorDescription:
            "এই মুহূর্তে KrishiHaat লোড করা যায়নি। আবার চেষ্টা করুন অথবা হোমে ফিরে যান।",
          tryAgain: "আবার চেষ্টা করুন",
          backHome: "হোমে ফিরে যান",
        }
      : locale === "en"
        ? {
            errorTitle: "Something went wrong",
            errorDescription:
              "We couldn’t load KrishiHaat right now. Please try again or return to the home page.",
            tryAgain: "Try Again",
            backHome: "Back to Home",
          }
        : null;

  return (
    <html lang={locale ?? "en"}>
      <head>
        <style>{THEME_STYLES}</style>
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "var(--ge-bg)",
          color: "var(--ge-fg)",
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        <title>{copy ? `${copy.errorTitle} | KrishiHaat` : "KrishiHaat"}</title>
        <main
          style={{
            display: "flex",
            minHeight: "100vh",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "24px",
            textAlign: "center",
            boxSizing: "border-box",
          }}
        >
          <p
            style={{
              margin: 0,
              fontFamily: "Sora, system-ui, sans-serif",
              fontSize: "14px",
              fontWeight: 700,
              color: "var(--ge-brand)",
              letterSpacing: "-0.01em",
            }}
          >
            KrishiHaat
          </p>
          <h1
            style={{
              margin: "16px 0 0",
              maxWidth: "32rem",
              fontFamily: "Sora, system-ui, sans-serif",
              fontSize: "clamp(1.75rem, 4vw, 2.25rem)",
              lineHeight: 1.15,
              fontWeight: 700,
              letterSpacing: "-0.02em",
              color: "var(--ge-brand)",
            }}
          >
            {copy?.errorTitle}
          </h1>
          <p
            style={{
              margin: "12px 0 0",
              maxWidth: "30rem",
              fontSize: "16px",
              lineHeight: 1.6,
              color: "var(--ge-muted)",
            }}
          >
            {copy?.errorDescription}
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: "12px",
              marginTop: "28px",
            }}
          >
            <button
              type="button"
              onClick={() => retry()}
              style={{
                height: "44px",
                padding: "0 24px",
                border: "none",
                borderRadius: "10px",
                background: "var(--ge-brand)",
                color: "var(--ge-brand-fg)",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {copy?.tryAgain}
            </button>
            {/* A hard navigation is intentional in global-error: the root
                layout/router may be the part that failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: "44px",
                padding: "0 24px",
                borderRadius: "10px",
                background: "var(--ge-accent)",
                color: "var(--ge-accent-fg)",
                fontSize: "15px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              {copy?.backHome}
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

function getBrowserLocale(): "en" | "bn" {
  const savedLocale = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("krishihaat-locale="))
    ?.split("=")[1];
  return savedLocale === "bn" ? "bn" : "en";
}

function getServerLocale(): null {
  return null;
}

function subscribeLocale(): () => void {
  return () => {};
}
