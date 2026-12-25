import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Package,
  RefreshCw,
  Scale,
  Sprout,
  Truck,
  TriangleAlert,
} from "lucide-react";
import { GsapReveal } from "@/components/motion/GsapReveal";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { StockProgress } from "@/components/dashboard/shared/stock-progress";
import { PreOrderForm } from "./pre-order-form";
import { BatchReviews } from "./batch-reviews";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { FarmRating } from "./farm-rating";
import { formatBdt, formatDate, formatKg } from "@/lib/dashboard/format";
import { getBatchServer } from "@/lib/api/server";
import type { Batch } from "@/lib/api";
import { INTL_LOCALES } from "@/i18n/config";
import { districtMessageKey } from "@/lib/districts";

/* eslint-disable @next/next/no-img-element */

const CATEGORY_KEYS: Record<string, string> = {
  Fruit: "fruit",
  Vegetable: "vegetable",
  "Rice & Grain": "riceGrain",
  Fish: "fish",
  "Honey & Dairy": "honeyDairy",
  Spice: "spice",
};

/** Suspense fallback for the server-rendered harvest details. */
export async function BatchDetailsSkeleton() {
  const tForms = await getTranslations("forms");
  return (
      <div aria-busy="true" aria-label={tForms("loadingHarvests")} className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 xl:px-8">
        <Skeleton className="h-4 w-28" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
          <div className="space-y-3">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-8 w-4/5" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="mt-6 h-12 w-40" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </div>
  );
}

/**
 * Harvest details (Server Component): data is fetched server-side from
 * the public batches endpoint; the pre-order form stays a client island.
 */
export async function BatchDetails({ id }: { id: string }) {
  const t = await getTranslations("batches");
  const tCommon = await getTranslations("common");
  const tCrops = await getTranslations("crops");
  const tDistricts = await getTranslations("districts");
  const locale = await getLocale();
  const formats = INTL_LOCALES[locale === "bn" ? "bn" : "en"];
  let batch: Batch;
  try {
    batch = await getBatchServer(id);
  } catch {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-destructive-soft">
          <TriangleAlert aria-hidden className="size-5 text-destructive" strokeWidth={1.7} />
        </span>
        <h1 className="font-display mt-4 text-xl font-semibold text-brand-900">
          {t("thisUnavailable")}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t("couldNotLoad")}</p>
        <div className="mt-6 flex gap-2">
          <Button variant="outline" render={<Link href={`/batches/${id}`} />} className="h-9 gap-1.5 text-[13px]">
            <RefreshCw aria-hidden className="size-3.5" />
            {tCommon("tryAgain")}
          </Button>
          <Button render={<Link href="/batches" />} className="h-9 text-[13px]">
            {t("allHarvests")}
          </Button>
        </div>
      </div>
    );
  }

  const facts = [
    { label: t("harvestDate"), value: formatDate(batch.harvestDate, formats.date), icon: CalendarDays },
    { label: t("minimumOrder"), value: formatKg(batch.minOrderKg, formats.number), icon: Scale },
    { label: t("deliveryCharge"), value: formatBdt(batch.deliveryCharge, formats.number), icon: Truck },
    {
      label: t("stock"),
      value: t("kgLeft", { count: batch.availableKg }),
      icon: Package,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 md:py-12 xl:px-8">
      <Link
        href="/batches"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline hover:underline-offset-4"
      >
        <ArrowLeft aria-hidden className="size-4" />
        {t("allHarvests")}
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div>
          <GsapReveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-sand">
              <img
                src={batch.image}
                alt={t("imageAlt", {
                  crop: batch.cropName,
                  farm: batch.farmName,
                })}
                className="size-full object-cover"
              />
              <WishlistButton
                batchId={batch._id}
                className="absolute top-3 right-3 z-10"
              />
            </div>
          </GsapReveal>

          <GsapReveal className="mt-8">
            <section>
              <h2 className="font-display text-xl font-semibold text-brand-900">
                {t("aboutThisHarvest")}
              </h2>
              <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-muted-foreground md:text-base">
                {batch.description}
              </p>
            </section>
          </GsapReveal>
        </div>

        <div className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-line bg-card p-5 md:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-100 px-2.5 py-1 text-[11px] font-medium text-brand-900">
                {CATEGORY_KEYS[batch.category]
                  ? tCrops(CATEGORY_KEYS[batch.category])
                  : batch.category}
              </span>
              <StatusBadge status={batch.status} />
              <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground">
                <MapPin aria-hidden className="size-3.5" />
                {tDistricts(districtMessageKey(batch.district))}
              </span>
            </div>

            <h1 className="font-display mt-4 text-2xl leading-tight font-semibold tracking-[-0.01em] text-brand-900 md:text-[28px]">
              {batch.title}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {batch.cropName} · {t("byFarm", { farm: batch.farmName })}
            </p>

            <p className="mt-5 text-3xl font-semibold text-brand-900 tabular-nums">
              {formatBdt(batch.pricePerKg, formats.number)}
              <span className="ml-1 text-sm font-normal text-muted-foreground">
                {t("perKg")}
              </span>
            </p>

            <div className="mt-5">
              <StockProgress
                availableKg={batch.availableKg}
                totalKg={batch.totalKg}
              />
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-3">
              {facts.map((fact) => {
                const Icon = fact.icon;
                return (
                  <div key={fact.label} className="rounded-xl border border-line px-3 py-2.5">
                    <dt className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Icon aria-hidden className="size-3.5" />
                      {fact.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-medium text-ink tabular-nums">
                      {fact.value}
                    </dd>
                  </div>
                );
              })}
            </dl>

            <div className="mt-5 flex items-center gap-3 rounded-xl bg-background px-3 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-100">
                <Sprout aria-hidden className="size-4 text-brand-900" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">
                  {batch.farmName}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {batch.operatorName} · {tDistricts(districtMessageKey(batch.district))}
                </p>
                <FarmRating
                  averageRating={batch.averageRating}
                  totalReviews={batch.totalReviews}
                  className="mt-1"
                />
              </div>
            </div>

            <PreOrderForm batch={batch} />
          </div>
        </div>
      </div>
      <BatchReviews
        batchId={batch._id}
        totalReviews={batch.totalReviews ?? 0}
      />
    </div>
  );
}
