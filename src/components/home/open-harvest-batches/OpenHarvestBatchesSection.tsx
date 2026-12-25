import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowRight, Sprout } from "lucide-react";
import { GsapReveal } from "@/components/motion/GsapReveal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { BatchPage } from "@/lib/api/batches";
import { getLatestAvailableBatchesServer } from "@/lib/api/server";
import { OpenHarvestBatchCard } from "./OpenHarvestBatchCard";
import { RetryOpenHarvestsButton } from "./RetryOpenHarvestsButton";

async function OpenHarvestBatchesSkeleton() {
  const t = await getTranslations("home");
  return (
    <div
      aria-busy="true"
      aria-label={t("loadingOpenBatches")}
      className="mt-10 grid auto-rows-fr gap-6 md:grid-cols-2 lg:mt-12 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-line"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none" />
          <div className="flex flex-1 flex-col gap-3 p-5">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-6 w-4/5" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="mt-3 h-10 w-full" />
            <Skeleton className="mt-auto h-11 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function loadLatestAvailableBatches(): Promise<BatchPage | null> {
  try {
    return await getLatestAvailableBatchesServer();
  } catch {
    return null;
  }
}

async function OpenHarvestBatchesGrid() {
  const t = await getTranslations("home");
  const result = await loadLatestAvailableBatches();

  if (!result) {
    return (
      <div
        role="alert"
        className="mt-10 flex flex-col items-center rounded-2xl border border-line bg-card px-6 py-10 text-center lg:mt-12"
      >
        <p className="font-semibold text-ink">
          {t("openBatchesLoadError")}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("connectionRetry")}
        </p>
        <RetryOpenHarvestsButton />
      </div>
    );
  }

  if (result.batches.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-line bg-card px-6 py-12 text-center lg:mt-12">
        <Sprout
          aria-hidden
          className="mx-auto size-8 text-brand-700"
          strokeWidth={1.7}
        />
        <h3 className="mt-4 font-heading text-lg font-semibold text-brand-900">
          {t("noOpenBatches")}
        </h3>
        <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
          {t("newHarvestsSoon")}
        </p>
      </div>
    );
  }

  return (
    <GsapReveal className="mt-10 lg:mt-12">
      <ul className="grid auto-rows-fr gap-6 md:grid-cols-2 lg:grid-cols-3">
        {result.batches.map((batch) => (
          <li key={batch._id} className="min-w-0">
            <OpenHarvestBatchCard batch={batch} />
          </li>
        ))}
      </ul>
    </GsapReveal>
  );
}

export async function OpenHarvestBatchesSection() {
  const t = await getTranslations("home");
  return (
    <section
      aria-labelledby="open-harvest-batches-heading"
      className="bg-background"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 max-w-2xl">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-brand-700">
              <Sprout aria-hidden className="size-4" strokeWidth={1.8} />
              {t("freshHarvest")}
            </p>
            <h2
              id="open-harvest-batches-heading"
              className="mt-3 font-display text-[24px] leading-8 font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-10"
            >
              {t("openBatchesTitle")}
            </h2>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
              {t("openBatchesDescription")}
            </p>
          </div>

          <Button
            variant="outline"
            render={<Link href="/batches" />}
            className="h-11 border-brand-900/30 px-5 text-[15px] font-semibold text-brand-900 hover:bg-brand-100 hover:text-brand-900"
          >
            {t("viewAllHarvests")}
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </div>

        <Suspense fallback={<OpenHarvestBatchesSkeleton />}>
          <OpenHarvestBatchesGrid />
        </Suspense>
      </div>
    </section>
  );
}
