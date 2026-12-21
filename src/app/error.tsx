"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Route-level error boundary (Next 16 passes `error`, `reset`, and `retry`;
 * `retry` re-fetches server components before re-rendering the segment).
 * Never renders raw error details to the user.
 */
export default function RouteError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") {
      console.error("[KrishiHaat] Route error boundary caught:", error);
      return;
    }

    // Production: log only non-sensitive identifiers. Server errors expose a
    // digest that matches the server log; client errors only a safe name.
    const digest =
      error && typeof error === "object" && "digest" in error
        ? (error as { digest?: unknown }).digest
        : undefined;
    const name = error instanceof Error ? error.name : typeof error;
    console.error("[KrishiHaat] Route error boundary caught:", {
      name,
      digest,
    });
  }, [error]);

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-background px-4 py-16 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-brand-100/70 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-brand-100/60 to-transparent"
      />

      <div className="relative z-10 flex max-w-lg flex-col items-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-brand-100">
          <TriangleAlert
            aria-hidden
            className="size-7 text-brand-900"
            strokeWidth={1.8}
          />
        </span>

        <h1 className="font-display mt-6 text-3xl leading-tight font-bold tracking-[-0.02em] text-brand-900 sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          We couldn&rsquo;t load this page right now. Please try again — if the
          problem continues, head back to the home page.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Button
            onClick={() => retry()}
            className="h-11 w-full gap-2 bg-primary px-6 text-[15px] text-white hover:bg-brand-950 sm:w-auto"
          >
            <RefreshCw aria-hidden className="size-4" />
            Try Again
          </Button>
          <Button
            variant="secondary"
            render={<Link href="/" />}
            className="h-11 w-full px-6 text-[15px] sm:w-auto"
          >
            Back to Home
          </Button>
        </div>
      </div>
    </main>
  );
}
