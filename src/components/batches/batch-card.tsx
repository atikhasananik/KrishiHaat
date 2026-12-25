import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RemoteImage } from "@/components/dashboard/shared/remote-image";
import { StockProgress } from "@/components/dashboard/shared/stock-progress";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { FarmRating } from "./farm-rating";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import type { BatchCardData } from "@/lib/api";
import { INTL_LOCALES } from "@/i18n/config";
import { districtMessageKey } from "@/lib/districts";

/** Signature harvest card (DESIGN-DIRECTION §9) fed by the real API. */
export function BatchCard({ batch }: { batch: BatchCardData }) {
  const t = useTranslations("batches");
  const tCrops = useTranslations("crops");
  const tDistricts = useTranslations("districts");
  const locale = useLocale();
  const formats = INTL_LOCALES[locale === "bn" ? "bn" : "en"];

  const categoryKeys: Record<string, string> = {
    Fruit: "fruit",
    Vegetable: "vegetable",
    "Rice & Grain": "riceGrain",
    Fish: "fish",
    "Honey & Dairy": "honeyDairy",
    Spice: "spice",
  };

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-card transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <RemoteImage
          src={batch.image}
          alt={t("imageAlt", { crop: batch.cropName, farm: batch.farmName })}
          className="size-full transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
        />
        <span className="absolute top-3 left-3 rounded-full bg-card/95 px-2.5 py-1 text-[11px] font-medium text-brand-900">
          {categoryKeys[batch.category]
            ? tCrops(categoryKeys[batch.category])
            : batch.category}
        </span>
        <WishlistButton
          batchId={batch._id}
          className="absolute top-3 right-3 z-10"
        />
        {batch.soldOut ? (
          <span className="absolute top-12 right-3 rounded-full bg-brand-950 px-2.5 py-1 text-[11px] font-medium text-cream">
            {t("soldOut")}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
          {batch.cropName} · {tDistricts(districtMessageKey(batch.district))}
        </p>
        <h3 className="mt-1 line-clamp-2 text-[17px] leading-snug font-semibold text-ink">
          {batch.title}
        </h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {t("byFarm", { farm: batch.farmName })}
        </p>
        <FarmRating
          averageRating={batch.averageRating}
          totalReviews={batch.totalReviews}
          className="mt-1"
        />

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays aria-hidden className="size-3.5" />
            {formatDate(batch.harvestDate, formats.date)}
          </span>
          <span className="text-[15px] font-semibold text-brand-900 tabular-nums">
            {formatBdt(batch.pricePerKg, formats.number)}
            <span className="text-xs font-normal text-muted-foreground">
              {" "}
              {t("perKg")}
            </span>
          </span>
        </div>

        <div className="mt-4">
          <StockProgress
            availableKg={batch.availableKg}
            totalKg={batch.totalKg}
          />
        </div>

        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
          <span>{t("minimumOrderKg", { count: batch.minOrderKg })}</span>
          <span aria-hidden>·</span>
          <span>{t("deliveryChargeCard", { amount: formatBdt(batch.deliveryCharge, formats.number) })}</span>
          <span aria-hidden>·</span>
          <span className="inline-flex items-center gap-1">
            <MapPin aria-hidden className="size-3" />
            {tDistricts(districtMessageKey(batch.district))}
          </span>
        </p>

        <Button
          render={<Link href={`/batches/${batch._id}`} />}
          variant="outline"
          className="mt-4 h-9 w-full text-[13px] group-hover:border-brand-700/40 group-hover:bg-brand-100/60"
        >
          {t("viewDetails")}
        </Button>
      </div>
    </article>
  );
}
