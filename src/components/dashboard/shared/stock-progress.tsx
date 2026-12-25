import { useTranslations } from "next-intl";

/** Stock meter: accessible progress bar + plain-text kg caption. */
export function StockProgress({
  availableKg,
  totalKg,
}: {
  availableKg: number;
  totalKg: number;
}) {
  const t = useTranslations("common");
  const percent =
    totalKg > 0
      ? Math.min(100, Math.max(0, (availableKg / totalKg) * 100))
      : 0;

  return (
    <div className="w-full min-w-28 max-w-40">
      <div
        role="progressbar"
        aria-label={t("stockRemaining")}
        aria-valuemin={0}
        aria-valuemax={totalKg}
        aria-valuenow={availableKg}
        className="h-1.5 w-full overflow-hidden rounded-full bg-brand-100"
      >
        <div
          className="h-full rounded-full bg-brand-700 transition-[width] duration-500 motion-reduce:transition-none"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
        {t("stockLeft", { available: availableKg, total: totalKg })}
      </p>
    </div>
  );
}
