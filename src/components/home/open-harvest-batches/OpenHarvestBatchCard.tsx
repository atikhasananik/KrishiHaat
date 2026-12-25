import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { CalendarDays, MapPin, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import type { Batch } from "@/lib/api/batches";
import { OpenHarvestBatchImage } from "./OpenHarvestBatchImage";
import { FarmRating } from "@/components/batches/farm-rating";
import { INTL_LOCALES } from "@/i18n/config";
import { districtMessageKey } from "@/lib/districts";

export function OpenHarvestBatchCard({ batch }: { batch: Batch }) {
  const t = useTranslations("home");
  const tBatches = useTranslations("batches");
  const tCrops = useTranslations("crops");
  const tDistricts = useTranslations("districts");
  const locale = useLocale();
  const formats = INTL_LOCALES[locale === "bn" ? "bn" : "en"];
  const categoryKey: Record<string, string> = {
    Fruit: "fruit",
    Vegetable: "vegetable",
    "Rice & Grain": "riceGrain",
    Fish: "fish",
    "Honey & Dairy": "honeyDairy",
    Spice: "spice",
  };
  return (
    <Card className="h-full gap-0 rounded-2xl bg-card p-0 ring-1 ring-line transition-shadow duration-200 hover:shadow-md motion-reduce:transition-none">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <OpenHarvestBatchImage
          src={batch.image}
          alt={tBatches("imageAlt", { crop: batch.cropName, farm: batch.farmName })}
        />
        <Badge className="absolute top-3 left-3 border border-line bg-card/95 text-brand-900">
          {categoryKey[batch.category] ? tCrops(categoryKey[batch.category]) : batch.category}
        </Badge>
      </div>

      <CardContent className="flex flex-1 flex-col p-5">
        <CardHeader className="gap-1 p-0">
          <p className="text-sm font-medium text-brand-700">{batch.cropName}</p>
          <h3 className="line-clamp-2 min-h-11 text-[17px] leading-snug font-semibold text-ink">
            {batch.title}
          </h3>
        </CardHeader>

        <p className="mt-1 flex min-h-5 items-center gap-1.5 truncate text-sm text-muted-foreground">
          <Sprout
            aria-hidden
            className="size-4 shrink-0 text-brand-700"
            strokeWidth={1.8}
          />
          <span className="truncate">{batch.farmName}</span>
        </p>
        <FarmRating
          averageRating={batch.averageRating}
          totalReviews={batch.totalReviews}
          className="mt-1"
        />

        <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-sm text-muted-foreground">
          <p className="flex min-w-0 items-center gap-1.5">
            <MapPin
              aria-hidden
              className="size-4 shrink-0 text-brand-700"
              strokeWidth={1.8}
            />
            <span className="truncate">{tDistricts(districtMessageKey(batch.district))}</span>
          </p>
          <p className="flex min-w-0 items-center gap-1.5">
            <CalendarDays
              aria-hidden
              className="size-4 shrink-0 text-brand-700"
              strokeWidth={1.8}
            />
            <span className="truncate">{formatDate(batch.harvestDate, formats.date)}</span>
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-5">
          <p className="min-w-0">
            <span className="block text-xs text-muted-foreground">
              {tBatches("perKg")}
            </span>
            <span className="mt-0.5 block whitespace-nowrap text-xl font-semibold text-brand-900 tabular-nums">
              {formatBdt(batch.pricePerKg, formats.number)}
              <span className="text-sm font-normal text-muted-foreground">
                /kg
              </span>
            </span>
          </p>
          <Badge
            variant="outline"
            className="h-auto shrink-0 border-brand-900/20 bg-brand-100/60 px-2.5 py-1 text-brand-900"
          >
            {tBatches("kgAvailable", { count: batch.availableKg })}
          </Badge>
        </div>

        <Button
          variant="default"
          render={<Link href={`/batches/${batch._id}`} />}
          className="mt-5 h-11 w-full bg-primary text-[15px] font-semibold text-white hover:bg-brand-950"
        >
          {t("viewDetails")}
        </Button>
      </CardContent>
    </Card>
  );
}
