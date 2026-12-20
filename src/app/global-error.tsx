"use client";

import { useEffect } from "react";

/**
 * Last-resort fallback for failures in the root layout itself. It replaces
 * the root layout, so it must render its own <html>/<body>, and styles are
 * inline to stay independent of the root document.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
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

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          background: "#F7F5EC",
          color: "#1E2A23",
          fontFamily:
            "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
        }}
      >
        <title>Something went wrong | KrishiHaat</title>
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
              color: "#174D35",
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
              color: "#174D35",
            }}
          >
            Something went wrong
          </h1>
          <p
            style={{
              margin: "12px 0 0",
              maxWidth: "30rem",
              fontSize: "16px",
              lineHeight: 1.6,
              color: "#5C6E62",
            }}
          >
            We couldn&rsquo;t load KrishiHaat right now. Please try again or
            return to the home page.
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
                background: "#174D35",
                color: "#FFFFFF",
                fontSize: "15px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Try Again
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
                background: "#E4F0E6",
                color: "#174D35",
                fontSize: "15px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              Back to Home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
