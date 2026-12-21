import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getActiveCropsServer } from "@/lib/api/server";
import { CropCard } from "./CropCard";
import type { SeasonalCrop } from "./crop-types";

/**
 * "Crops in Season" (DESIGN-DIRECTION §8), fed by the public crops API —
 * the same collection the admin crops section manages. Server Component:
 * data is fetched on the server (no JWT needed for the public endpoint);
 * CropCard stays a client island for its motion.
 */

function CropsSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading seasonal crops"
      className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:mt-12 lg:grid-cols-4 lg:gap-4"
    >
      {Array.from({ length: 8 }, (_, item) => (
        <div
          key={item}
          className="overflow-hidden rounded-2xl border border-line bg-card"
        >
          <Skeleton className="h-24 w-full rounded-none sm:h-28" />
          <div className="space-y-1.5 px-3.5 py-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function CropsGrid() {
  const crops: SeasonalCrop[] = (await getActiveCropsServer().catch(() => [])).map(
    (crop) => ({
      id: crop._id,
      name: crop.name,
      category: crop.category,
      image: crop.image,
      alt: `${crop.name} — ${crop.season}`,
      harvestPeriod: crop.season,
      href: `/batches?category=${encodeURIComponent(crop.category)}`,
    }),
  );

  if (crops.length === 0) {
    return (
      <p className="mt-10 text-sm text-muted-foreground lg:mt-12">
        Seasonal crops will appear here as soon as they are added to the
        catalogue.
      </p>
    );
  }

  return (
    <ul className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-3 lg:mt-12 lg:grid-cols-4 lg:gap-4">
      {crops.map((crop, i) => (
        <CropCard key={crop.id} crop={crop} index={i} />
      ))}
    </ul>
  );
}

export function CropsInSeasonSection() {
  return (
    <section aria-labelledby="crops-in-season-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 md:px-6 lg:py-24 xl:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="min-w-0 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <p className="flex items-center gap-2.5 text-sm font-semibold text-leaf">
                <span aria-hidden className="h-px w-8 bg-leaf" />
                Fresh from the field
              </p>
              <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-900">
                Seasonal Harvests
              </span>
            </div>
            <h2
              id="crops-in-season-heading"
              className="font-display mt-4 scroll-mt-48 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]"
            >
              Crops in Season
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground lg:text-lg">
              Discover what&rsquo;s growing around you. Explore seasonal
              harvests and pre-order fresh agricultural products directly from
              local farmers.
            </p>
          </div>

          <Button
            variant="outline"
            render={<Link href="/batches" />}
            className="h-11 border-brand-900/30 px-5 text-[15px] font-semibold text-brand-900 hover:bg-brand-100 hover:text-brand-900"
          >
            Explore All Crops
            <ArrowRight aria-hidden className="size-4" />
          </Button>
        </div>

        <Suspense fallback={<CropsSkeleton />}>
          <CropsGrid />
        </Suspense>
      </div>
    </section>
  );
}
