"use client";

import { Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useSession } from "@/lib/auth/auth-client";
import { Package, RefreshCw, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { RemoteImage } from "@/components/dashboard/shared/remote-image";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { StockProgress } from "@/components/dashboard/shared/stock-progress";
import { cn } from "@/lib/utils";
import { districtMessageKey } from "@/lib/districts";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import {
  BATCH_STATUSES,
  listAdminBatches,
  type Batch,
  type BatchStatus,
} from "@/lib/api";

function messageFor(_error: unknown, fallback: string) {
  return fallback;
}

const FILTERS: { label: "all" | BatchStatus; value: BatchStatus | undefined }[] = [
  { label: "all", value: undefined },
  ...BATCH_STATUSES.map((status) => ({
    label: status,
    value: status,
  })),
];

export default function AdminHarvestsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto w-full max-w-6xl pt-5" aria-busy="true">
          <Skeleton className="h-8 w-64 rounded-full" />
        </div>
      }
    >
      <AdminHarvestsContent />
    </Suspense>
  );
}

function AdminHarvestsContent() {
  const t = useTranslations("adminDashboard");
  const tCommon = useTranslations("common");
  const tDistricts = useTranslations("districts");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const query = searchParams.toString();
  const status = searchParams.get("status") ?? undefined;

  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const { data: session, isPending } = useSession();
  const sessionId = session?.user.id;
  const fetchKey = `${query}#${reloadKey}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = loadedKey !== fetchKey;

  useEffect(() => {
    if (isPending || !sessionId) return;
    let cancelled = false;
    (async () => {
      try {
        const requestedStatus =
          new URLSearchParams(query).get("status") ?? undefined;
        const data = await listAdminBatches(requestedStatus);
        if (!cancelled) {
          setBatches(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(messageFor(loadError, t("couldNotLoadHarvests")));
        }
      } finally {
        if (!cancelled) setLoadedKey(fetchKey);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchKey, isPending, query, sessionId, t]);

  const refresh = () => setReloadKey((key) => key + 1);
  const chooseFilter = (value: BatchStatus | undefined) => {
    if ((value ?? null) === (status ?? null)) return;
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set("status", value);
    else next.delete("status");
    const nextQuery = next.toString();
    router.push(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
      scroll: false,
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={t("harvests")}
        description={t("harvestsDescription")}
      />

      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label={t("filterByStatus")}>
        {FILTERS.map((filter) => {
          const active =
            filter.value === undefined
              ? status === undefined
              : filter.value === status;
          return (
            <button
              key={filter.label}
              type="button"
              aria-pressed={active}
              onClick={() => chooseFilter(filter.value)}
              className={cn(
                "h-8 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none",
                active
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-card text-muted-foreground hover:border-brand-700/40 hover:text-brand-900",
              )}
            >
              {filter.label === "all" ? tCommon("all") : tCommon(filter.label)}
            </button>
          );
        })}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        {loading ? (
          <div aria-busy="true" aria-label={t("loadingHarvests")} className="p-4 md:p-5">
            <div className="grid gap-3 md:hidden" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2.5 rounded-xl border border-line p-3">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </div>
            <div className="hidden space-y-3 md:block">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-52 max-w-full" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="hidden h-2 w-24 rounded-full sm:block" />
              </div>
            ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive-soft">
              <TriangleAlert aria-hidden className="size-5 text-destructive" strokeWidth={1.7} />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              {t("harvestsDidNotLoad")}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={refresh} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              {t("tryAgain")}
            </Button>
          </div>
        ) : batches && batches.length === 0 ? (
          <EmptyState
            icon={Package}
            title={status ? t("noStatusHarvests", { status: tCommon(status) }) : t("noHarvests")}
            description={
              status
                ? t("noHarvestsForStatusDescription")
                : t("noHarvestsDescription")
            }
            action={
              status ? (
                <Button variant="outline" onClick={() => chooseFilter(undefined)} className="h-9 text-[13px]">
                  {t("showAll")}
                </Button>
              ) : undefined
            }
          />
        ) : batches ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">{t("allHarvests")}</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">{t("harvest")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("operator")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("picksOn")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("stock")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("price")}</TableHead>
                    <TableHead className="pr-5 text-xs text-muted-foreground">{tCommon("status")}</TableHead>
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
                      <TableCell>
                        <p className="max-w-40 truncate text-sm text-ink">{batch.farmName}</p>
                        <p className="max-w-40 truncate text-xs text-muted-foreground">{batch.operatorEmail}</p>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
                        {formatDate(batch.harvestDate)}
                      </TableCell>
                      <TableCell>
                        <StockProgress availableKg={batch.availableKg} totalKg={batch.totalKg} />
                      </TableCell>
                      <TableCell className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">
                        {t("pricePerKg", { price: formatBdt(batch.pricePerKg) })}
                      </TableCell>
                      <TableCell className="pr-5">
                        <StatusBadge status={batch.status} />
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
                        {batch.farmName} · {tDistricts(districtMessageKey(batch.district))}
                      </p>
                    </div>
                    <StatusBadge status={batch.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <StockProgress availableKg={batch.availableKg} totalKg={batch.totalKg} />
                    <span className="text-xs font-semibold text-ink tabular-nums">
                      {t("pricePerKg", { price: formatBdt(batch.pricePerKg) })}
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {t("picksDate", { date: formatDate(batch.harvestDate) })}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}
