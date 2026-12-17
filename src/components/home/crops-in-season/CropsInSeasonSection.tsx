import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CropCard } from "./CropCard";
import { SEASONAL_CROPS_MOCK, type SeasonalCrop } from "./mock-crops";

/**
 * "Crops in Season" (DESIGN-DIRECTION §8). Data currently comes from the
 * clearly-marked TEMPORARY MOCK in mock-crops.ts (no API yet — register C16);
 * pass real API data via the `crops` prop when the crops endpoint exists.
 */
export function CropsInSeasonSection({
  crops = SEASONAL_CROPS_MOCK,
}: {
  crops?: SeasonalCrop[];
}) {
  return (
    <section aria-labelledby="crops-in-season-heading" className="bg-cream">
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
              className="font-display mt-4 text-[24px] leading-[32px] font-semibold tracking-[-0.01em] text-brand-900 lg:text-[32px] lg:leading-[40px]"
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

        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {crops.map((crop, i) => (
            <CropCard key={crop.id} crop={crop} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
