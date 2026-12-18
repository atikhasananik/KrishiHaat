"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/auth-client";
import Link from "next/link";
import { Loader2, RefreshCw, ShoppingBag, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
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
import { cn } from "@/lib/utils";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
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

function paymentBadge(order: Order) {
  if (order.paymentStatus === "paid") return <StatusBadge status="paid" />;
  if (order.paymentStatus === "refund_pending")
    return <StatusBadge status="refund_pending" />;
  return <StatusBadge status="unpaid" />;
}

export default function MyOrdersPage() {
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [payingId, setPayingId] = useState<string | null>(null);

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

  const loading = orders === null && !error;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title="My orders"
        description="Every harvest pre-order you have placed, its payment state and delivery progress."
        actions={
          <Button render={<Link href="/batches" />} className="h-9 text-[13px]">
            Browse harvests
          </Button>
        }
      />

      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Filter by order status">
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
                  ? "border-brand-900 bg-brand-900 text-white"
                  : "border-line bg-white text-muted-foreground hover:border-brand-700/40 hover:text-brand-900",
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div aria-busy="true" aria-label="Loading orders" className="p-4 md:p-5">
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
            <span className="flex size-12 items-center justify-center rounded-full bg-[#fdecea]">
              <TriangleAlert aria-hidden className="size-5 text-[#b3261e]" strokeWidth={1.7} />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              Orders didn&rsquo;t load
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={refresh} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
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
                  Show all orders
                </Button>
              ) : (
                <Button render={<Link href="/batches" />} className="h-9 text-[13px]">
                  Browse harvests
                </Button>
              )
            }
          />
        ) : orders ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">Your pre-orders</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">Harvest</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Qty</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Total</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Harvest date</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Order</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Payment</TableHead>
                    <TableHead className="pr-5 text-right text-xs text-muted-foreground">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order._id}>
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-3">
                          <RemoteImage src={order.image} alt={order.batchTitle} className="size-10 shrink-0 rounded-lg" />
                          <div className="min-w-0">
                            <p className="max-w-52 truncate font-medium text-ink">{order.batchTitle}</p>
                            <p className="truncate text-xs text-muted-foreground">{order.farmName}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground tabular-nums">{order.quantityKg} kg</TableCell>
                      <TableCell className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">{formatBdt(order.totalAmount)}</TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">{formatDate(order.harvestDate)}</TableCell>
                      <TableCell><StatusBadge status={order.status} /></TableCell>
                      <TableCell>{paymentBadge(order)}</TableCell>
                      <TableCell className="pr-5 text-right">
                        {order.status === "pending" ? (
                          <Button size="sm" className="h-7 text-[11px]" disabled={payingId === order._id} onClick={() => void handlePay(order)}>
                            {payingId === order._id ? (
                              <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                            ) : null}
                            Pay now
                          </Button>
                        ) : (
                          <Link href={`/batches/${order.batchId}`} className="text-xs font-medium text-brand-700 hover:underline hover:underline-offset-4">
                            View harvest
                          </Link>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 p-4 md:hidden">
              {orders.map((order) => (
                <li key={order._id} className="rounded-xl border border-line p-3">
                  <div className="flex items-start gap-3">
                    <RemoteImage src={order.image} alt={order.batchTitle} className="size-11 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{order.batchTitle}</p>
                      <p className="truncate text-xs text-muted-foreground">{order.farmName}</p>
                      <p className="text-[11px] text-muted-foreground tabular-nums">Harvests {formatDate(order.harvestDate)}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[11px] text-muted-foreground">Quantity</p>
                      <p className="text-sm font-semibold text-ink tabular-nums">{order.quantityKg} kg</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Total</p>
                      <p className="text-sm font-semibold text-ink tabular-nums">{formatBdt(order.totalAmount)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <StatusBadge status={order.status} />
                    {paymentBadge(order)}
                    {order.status === "pending" ? (
                      <Button size="sm" className="ml-auto h-7 text-[11px]" disabled={payingId === order._id} onClick={() => void handlePay(order)}>
                        Pay now
                      </Button>
                    ) : null}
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
