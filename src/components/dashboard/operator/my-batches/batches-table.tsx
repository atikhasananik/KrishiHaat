import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RemoteImage } from "@/components/dashboard/shared/remote-image";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { StockProgress } from "@/components/dashboard/shared/stock-progress";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import type { Batch, BatchStatus } from "@/lib/api";
import { BatchActionsMenu } from "./batch-actions-menu";
import { useLocale, useTranslations } from "next-intl";
import { INTL_LOCALES } from "@/i18n/config";
import { districtMessageKey } from "@/lib/districts";

/** Desktop table + mobile cards for the operator harvest list (shared data/handlers). */
export function BatchesTable({
  batches,
  onEdit,
  onCancel,
  onDelete,
  onStatusChange,
}: {
  batches: Batch[];
  onEdit: (batch: Batch) => void;
  onCancel: (batch: Batch) => void;
  onDelete: (batch: Batch) => void;
  onStatusChange: (batch: Batch, status: BatchStatus) => void;
}) {
  const t = useTranslations("operatorDashboard");
  const tDistricts = useTranslations("districts");
  const locale = useLocale();
  const numberLocale = INTL_LOCALES[locale as keyof typeof INTL_LOCALES].number;
  const dateLocale = INTL_LOCALES[locale as keyof typeof INTL_LOCALES].date;
  return (
    <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">{t("myHarvests")}</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">{t("harvest")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("picksOn")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("stock")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("price")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("status")}</TableHead>
                    <TableHead className="pr-5 text-right text-xs text-muted-foreground">{t("actions")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {batches.map((batch) => (
                    <TableRow key={batch._id}>
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-3">
                          <RemoteImage src={batch.image} alt={batch.title} className="size-10 shrink-0 rounded-lg" />
                          <div className="min-w-0">
                            <p className="max-w-56 truncate font-medium text-ink">{batch.title}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {batch.cropName} · {tDistricts(districtMessageKey(batch.district))}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatDate(batch.harvestDate, dateLocale)}
                      </TableCell>
                      <TableCell>
                        <StockProgress availableKg={batch.availableKg} totalKg={batch.totalKg} />
                      </TableCell>
                      <TableCell className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">
                        {formatBdt(batch.pricePerKg, numberLocale)}/kg
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={batch.status} />
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <BatchActionsMenu
                          batch={batch}
                          onEdit={onEdit}
                          onCancel={onCancel}
                          onDelete={onDelete}
                          onStatusChange={onStatusChange}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 p-4 md:hidden">
              {batches.map((batch) => (
                <li key={batch._id} className="rounded-xl border border-line p-3">
                  <div className="flex items-start gap-3">
                    <RemoteImage src={batch.image} alt={batch.title} className="size-11 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{batch.title}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {batch.cropName} · {tDistricts(districtMessageKey(batch.district))}
                      </p>
                    </div>
                    <BatchActionsMenu
                      batch={batch}
                      onEdit={onEdit}
                      onCancel={onCancel}
                      onDelete={onDelete}
                      onStatusChange={onStatusChange}
                    />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <StockProgress availableKg={batch.availableKg} totalKg={batch.totalKg} />
                    <StatusBadge status={batch.status} />
                    <span className="text-xs font-semibold text-ink tabular-nums">
                      {formatBdt(batch.pricePerKg, numberLocale)}/kg
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {t("picksDate", { date: formatDate(batch.harvestDate, dateLocale) })}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
    </>
  );
}
