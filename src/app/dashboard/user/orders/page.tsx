"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "@/lib/auth/auth-client";
import Link from "next/link";
import { RefreshCw, ShoppingBag, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { OrdersTable } from "@/components/dashboard/user/orders/orders-table";
import { OrderReviewDialog } from "@/components/dashboard/user/orders/order-review-dialog";
import { cn } from "@/lib/utils";
import {
  ApiError,
  listMyOrders,
  payOrder,
  ORDER_STATUSES,
  type Order,
  type OrderStatus,
} from "@/lib/api";

const FILTERS: { label: string; value: OrderStatus | undefined }[] = [
  { label: "All", value: undefined },
  ...ORDER_STATUSES.map((status) => ({
    label: status.charAt(0).toUpperCase() + status.slice(1),
    value: status as OrderStatus,
  })),
];

export default function MyOrdersPage() {
  const t = useTranslations("dashboard");
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [reviewOrder, setReviewOrder] = useState<Order | null>(null);

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await listMyOrders(status);
        if (!cancelled) {
          setOrders(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof ApiError
              ? loadError.message
              : "Could not load your orders.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, status, session?.user.id, isPending, session]);

  const refresh = () => setReloadKey((key) => key + 1);

  const chooseFilter = (value: OrderStatus | undefined) => {
    if (value === status) return;
    setOrders(null);
    setError(null);
    setStatus(value);
  };

  const handlePay = async (order: Order) => {
    setPayingId(order._id);
    try {
      const { gatewayUrl } = await payOrder(order._id);
      window.location.assign(gatewayUrl);
    } catch (payError) {
      toast.error(
        payError instanceof ApiError
          ? payError.message
          : "Could not start payment. Try again.",
      );
    } finally {
      setPayingId(null);
    }
  };

  const handleReviewSubmitted = (orderId: string) => {
    setOrders((current) =>
      current?.map((order) =>
        order._id === orderId ? { ...order, reviewed: true } : order,
      ) ?? null,
    );
    setReviewOrder(null);
  };

  const loading = orders === null && !error;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={t("myOrders")}
        description={t("myOrdersDescription")}
        actions={
          <Button render={<Link href="/batches" />} className="h-9 text-[13px]">
            {t("browseHarvests")}
          </Button>
        }
      />

      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label={t("filterOrderStatus")}>
        {FILTERS.map((filter) => {
          const active = filter.value === status;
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
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        {loading ? (
          <div aria-busy="true" aria-label={t("loadingOrders")} className="p-4 md:p-5">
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
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-48 max-w-full" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="hidden h-5 w-20 rounded-full sm:block" />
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
              {t("ordersDidNotLoad")}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={refresh} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              {t("tryAgain")}
            </Button>
          </div>
        ) : orders && orders.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title={status ? `No ${status} orders` : "No orders yet"}
            description={
              status
                ? "Nothing matches this filter. Try another status."
                : "When you pre-order a harvest it will appear here with its payment and delivery state."
            }
            action={
              status ? (
                <Button variant="outline" onClick={() => chooseFilter(undefined)} className="h-9 text-[13px]">
                  {t("showAllOrders")}
                </Button>
              ) : (
                <Button render={<Link href="/batches" />} className="h-9 text-[13px]">
                  {t("browseHarvests")}
                </Button>
              )
            }
          />
        ) : orders ? (
          <OrdersTable
            orders={orders}
            payingId={payingId}
            onPay={handlePay}
            onReview={setReviewOrder}
          />
        ) : null}
      </div>
      <OrderReviewDialog
        order={reviewOrder}
        onClose={() => setReviewOrder(null)}
        onSubmitted={handleReviewSubmitted}
      />
    </div>
  );
}
