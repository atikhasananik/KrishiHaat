"use client";

import { use } from "react";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/lib/auth/auth-client";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Loader2,
  RefreshCw,
  TriangleAlert,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { StatLedger } from "@/components/dashboard/shared/stat-ledger";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { formatBdt } from "@/lib/dashboard/format";
import {
  deliverAllOrders,
  deliverOrder,
  listBatchOrders,
  type BatchOrderSummary,
  type BatchStatus,
  type Order,
} from "@/lib/api";
import { useLocale, useTranslations } from "next-intl";
import { INTL_LOCALES } from "@/i18n/config";
import { districtMessageKey } from "@/lib/districts";

interface Payload {
  batchStatus: BatchStatus;
  summary: BatchOrderSummary;
  orders: Order[];
}

/** Paid + not yet delivered (legacy `dispatched` orders included). */
function isEligibleForDelivery(order: Order): boolean {
  return (
    order.paymentStatus === "paid" &&
    (order.status === "confirmed" || order.status === "dispatched")
  );
}

function messageFor(_error: unknown, fallback: string): string {
  return fallback;
}

export default function BatchOrdersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const t = useTranslations("operatorDashboard");
  const tCommon = useTranslations("common");
  const tDistricts = useTranslations("districts");
  const locale = useLocale();
  const numberLocale = INTL_LOCALES[locale as keyof typeof INTL_LOCALES].number;
  const [data, setData] = useState<Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [deliveringId, setDeliveringId] = useState<string | null>(null);
  const deliveringRef = useRef(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const bulkBusyRef = useRef(false);

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    (async () => {
      try {
        const result = await listBatchOrders(id);
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError(t("couldNotLoadBatchOrders"));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, reloadKey, session?.user.id, isPending, session, t]);

  const loading = data === null && !error;
  const canDeliver = data?.batchStatus === "dispatched";
  const eligibleCount = data
    ? data.orders.filter(isEligibleForDelivery).length
    : 0;

  const handleDeliver = async (order: Order) => {
    if (deliveringRef.current) return;
    deliveringRef.current = true;
    setDeliveringId(order._id);
    try {
      const updated = await deliverOrder(order._id);
      setData((prev) =>
        prev
          ? {
              ...prev,
              orders: prev.orders.map((entry) =>
                entry._id === updated._id ? updated : entry,
              ),
            }
          : prev,
      );
      toast.success(t("orderMarkedDelivered"));
    } catch (deliverError) {
      toast.error(messageFor(deliverError, t("couldNotDeliverOrder")));
    } finally {
      deliveringRef.current = false;
      setDeliveringId(null);
    }
  };

  const handleDeliverAll = async () => {
    if (bulkBusyRef.current) return;
    bulkBusyRef.current = true;
    setBulkBusy(true);
    try {
      const result = await deliverAllOrders(id);
      setData((prev) =>
        prev
          ? {
              ...prev,
              orders: prev.orders.map((entry) =>
                isEligibleForDelivery(entry)
                  ? { ...entry, status: "delivered" as const }
                  : entry,
              ),
            }
          : prev,
      );
      setBulkOpen(false);
      toast.success(t("ordersMarkedDelivered", { count: result.updatedCount }));
    } catch (bulkError) {
      toast.error(messageFor(bulkError, t("couldNotDeliverOrders")));
    } finally {
      bulkBusyRef.current = false;
      setBulkBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={t("batchOrders")}
        description={t("batchOrdersDescription")}
        actions={
          <>
            {canDeliver && eligibleCount > 0 ? (
              <Button
                onClick={() => setBulkOpen(true)}
                className="h-9 gap-1.5 text-[13px]"
              >
                <CheckCircle2 aria-hidden className="size-3.5" />
                {t("markAllDelivered")}
              </Button>
            ) : null}
            <Button render={<Link href="/dashboard/operator/my-batches" />} variant="ghost" className="h-9 gap-1.5 text-[13px]">
              <ArrowLeft aria-hidden className="size-3.5" />
              {t("myHarvests")}
            </Button>
          </>
        }
      />

      {error ? (
        <div className="mt-6 flex flex-col items-center rounded-2xl border border-line bg-card px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive-soft">
            <TriangleAlert aria-hidden className="size-5 text-destructive" strokeWidth={1.7} />
          </span>
          <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
            {t("ordersDidNotLoad")}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
          <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)} className="mt-5 h-9 gap-1.5 text-[13px]">
            <RefreshCw aria-hidden className="size-3.5" />
            {t("tryAgain")}
          </Button>
        </div>
      ) : loading ? (
        <div aria-busy="true" aria-label={t("loadingBatchOrders")} className="mt-6 space-y-4">
          <Skeleton className="h-[122px] w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      ) : data ? (
        <>
          <div className="mt-6">
            <StatLedger
              label={t("batchSummary")}
              items={[
                { label: t("totalOrders"), value: data.summary.totalOrders, icon: ClipboardList },
                { label: t("kgSold"), value: data.summary.totalKgSold, hint: t("paidPreorders") },
                { label: t("kgLeft"), value: data.summary.kgLeft, hint: t("stillAvailable") },
                { label: t("revenue"), value: formatBdt(data.summary.revenue, numberLocale), hint: t("paidOrders") },
              ]}
            />
          </div>

          {!canDeliver && eligibleCount > 0 ? (
            <p className="mt-5 flex items-center gap-2 rounded-2xl border border-line bg-card px-5 py-3 text-sm text-muted-foreground">
              <Truck aria-hidden className="size-4 shrink-0 text-brand-700" />
              {t("dispatchHint")}
            </p>
          ) : null}

          <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-card">
            {data.orders.length === 0 ? (
              <EmptyState
                icon={ClipboardList}
                title={t("noOrdersForBatch")}
                description={t("noOrdersForBatchDescription")}
              />
            ) : (
              <>
                <div className="hidden md:block">
                  <Table>
                    <TableCaption className="sr-only">{t("buyersForBatch")}</TableCaption>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead className="pl-5 text-xs text-muted-foreground">{t("buyer")}</TableHead>
                        <TableHead className="text-xs text-muted-foreground">{tCommon("phone")}</TableHead>
                        <TableHead className="text-xs text-muted-foreground">{t("deliveryAddress")}</TableHead>
                        <TableHead className="text-xs text-muted-foreground">{t("kg")}</TableHead>
                        <TableHead className="text-xs text-muted-foreground">{tCommon("amount")}</TableHead>
                        <TableHead className="text-xs text-muted-foreground">{t("order")}</TableHead>
                        <TableHead className="text-xs text-muted-foreground">{tCommon("payment")}</TableHead>
                        <TableHead className="pr-5 text-xs text-muted-foreground">{t("deliveryAction")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.orders.map((order) => (
                        <TableRow key={order._id}>
                          <TableCell className="pl-5 text-sm font-medium text-ink">{order.buyerName}</TableCell>
                          <TableCell className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">{order.buyerPhone}</TableCell>
                          <TableCell>
                            <p className="text-sm text-ink">{tDistricts(districtMessageKey(order.deliveryDistrict))}</p>
                            <p className="max-w-44 truncate text-xs text-muted-foreground">{order.deliveryAddress}</p>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground tabular-nums">{order.quantityKg} kg</TableCell>
                          <TableCell className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">{formatBdt(order.totalAmount, numberLocale)}</TableCell>
                          <TableCell><StatusBadge status={order.status} /></TableCell>
                          <TableCell><StatusBadge status={order.paymentStatus === "paid" ? "paid" : order.paymentStatus} /></TableCell>
                          <TableCell className="pr-5">
                            {isEligibleForDelivery(order) ? (
                              canDeliver ? (
                                <Button
                                  variant="outline"
                                  onClick={() => void handleDeliver(order)}
                                  disabled={deliveringId === order._id}
                                  className="h-8 gap-1.5 text-xs whitespace-nowrap"
                                >
                                  {deliveringId === order._id ? (
                                    <>
                                      <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                                      {t("delivering")}
                                    </>
                                  ) : (
                                    <>
                                      <CheckCircle2 aria-hidden className="size-3.5" />
                                      {t("markAsDelivered")}
                                    </>
                                  )}
                                </Button>
                              ) : (
                                <span className="text-xs text-muted-foreground">{t("awaitingDispatch")}</span>
                              )
                            ) : (
                              <span className="text-xs text-muted-foreground">—</span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <ul className="grid gap-3 p-4 md:hidden">
                  {data.orders.map((order) => (
                    <li key={order._id} className="rounded-xl border border-line p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-ink">{order.buyerName}</p>
                        <span className="text-sm font-semibold text-ink tabular-nums">{formatBdt(order.totalAmount, numberLocale)}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t("phoneValue", { phone: order.buyerPhone })} · {t("districtValue", { district: tDistricts(districtMessageKey(order.deliveryDistrict)) })} · {t("kgValue", { count: order.quantityKg })}
                      </p>
                      <p className="mt-0.5 text-xs break-words text-muted-foreground">
                        <span className="text-muted-foreground/70">{t("deliverTo")} </span>
                        {order.deliveryAddress}
                      </p>
                      <div className="mt-2 flex gap-2">
                        <StatusBadge status={order.status} />
                        <StatusBadge status={order.paymentStatus === "paid" ? "paid" : order.paymentStatus} />
                      </div>
                      {isEligibleForDelivery(order) && canDeliver ? (
                        <Button
                          variant="outline"
                          onClick={() => void handleDeliver(order)}
                          disabled={deliveringId === order._id}
                          className="mt-3 h-9 w-full gap-1.5 text-xs"
                        >
                          {deliveringId === order._id ? (
                            <>
                              <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                              {t("delivering")}
                            </>
                          ) : (
                            <>
                              <CheckCircle2 aria-hidden className="size-3.5" />
                              {t("markAsDelivered")}
                            </>
                          )}
                        </Button>
                      ) : isEligibleForDelivery(order) ? (
                        <p className="mt-2 text-xs text-muted-foreground">{t("awaitingDispatch")}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </>
      ) : null}

      <AlertDialog
        open={bulkOpen}
        onOpenChange={(open) => {
          if (!open && !bulkBusy) setBulkOpen(false);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("markAllDeliveredQuestion")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("markAllDeliveredConfirmation", { count: eligibleCount })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={bulkBusy}>{tCommon("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              disabled={bulkBusy}
              onClick={(event) => {
                event.preventDefault();
                void handleDeliverAll();
              }}
              className="gap-1.5"
            >
              {bulkBusy ? (
                <>
                  <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                  {t("marking")}
                </>
              ) : (
                t("markAllDelivered")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
