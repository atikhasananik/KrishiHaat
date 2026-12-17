import { Suspense } from "react";
import type { Metadata } from "next";
import { BatchesBrowser } from "@/components/batches/batches-browser";

export const metadata: Metadata = {
  title: "Harvest Batches — KrishiHaat",
  description:
    "Browse open harvests from verified farmer groups in Bangladesh and pre-order fresh produce directly from the farm.",
};

export default function BatchesPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 md:py-14 xl:px-8">
      <header>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.01em] text-brand-900 md:text-4xl">
          Open harvests
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
          Pre-order fresh produce directly from verified farmer groups.
          Paid before harvest, delivered after picking.
        </p>
      </header>

      <Suspense
        fallback={
          <div aria-busy="true" aria-label="Loading harvests" className="mt-8 space-y-3">
            <div className="h-11 rounded-lg bg-sand/70" />
            <div className="h-8 w-2/3 rounded-full bg-sand/50" />
            <div className="h-40 rounded-2xl bg-sand/40" />
          </div>
        }
      >
        <BatchesBrowser />
      </Suspense>
    </div>
  );
}
