"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import {
  ApiError,
  listMyOrders,
  listMyPayments,
  payOrder,
  type Order,
  type PaymentRecord,
} from "@/lib/api";

type Outcome = "success" | "fail" | "cancel";

/** Bounded recheck cadence while Stripe's webhook lags the browser return. */
const POLL_INTERVAL_MS = 4000;
const POLL_MAX_ATTEMPTS = 15;

/**
 * Post-Stripe landing page (`?tranId=` from the backend-configured
 * success/cancel URLs). The redirect itself is never proof of payment:
 * every state below is derived from the buyer's own orders/payments
 * fetched from the API (owner-scoped by JWT), and the success copy only
 * appears once the server reports the order paid.
 */
export function PaymentResult({ outcome }: { outcome: Outcome }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hasReference, setHasReference] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const retryingRef = useRef(false);

  useEffect(() => {
    const tranId = new URLSearchParams(window.location.search).get("tranId");
    let cancelled = false;

    (async () => {
      if (!tranId) {
        if (!cancelled) {
          setHasReference(false);
          setLoaded(true);
        }
        return;
      }

      const [ordersResult, paymentsResult] = await Promise.allSettled([
        listMyOrders(),
        listMyPayments(),
      ]);
      if (cancelled) return;

      if (ordersResult.status === "rejected") {
        setOrder(null);
        setPayment(null);
        setLoadError(
          ordersResult.reason instanceof ApiError
            ? ordersResult.reason.message
            : "We couldn't verify this payment right now. Check your connection and try again.",
        );
      } else {
        const found =
          ordersResult.value.find((entry) => entry.tranId === tranId) ?? null;
        setOrder(found);
        setLoadError(null);
        // Payment record is display enrichment (currency + Stripe status);
        // the order stays authoritative if that fetch fails.
        const payments =
          paymentsResult.status === "fulfilled" ? paymentsResult.value : [];
        setPayment(
          payments.find(
            (entry) =>
              entry.tranId === tranId &&
              (!found || entry.orderId === found._id),
          ) ?? null,
        );
      }
      setLoaded(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const isPaid = order?.paymentStatus === "paid";
  const isRefundPending =
    order?.paymentStatus === "refund_pending" ||
    (isPaid && order?.status === "cancelled");
  const isPendingPayment =
    order?.status === "pending" && order?.paymentStatus === "unpaid";

  // Success returns can race the webhook: silently recheck (bounded)
  // until the order leaves pending/unpaid, then stop.
  const orderStatus = order?.status;
  const orderPaymentStatus = order?.paymentStatus;
  useEffect(() => {
    if (outcome !== "success" || !isPendingPayment) return;
    let cancelled = false;
    let attempts = 0;
    const tranId = new URLSearchParams(window.location.search).get("tranId");
    if (!tranId) return;

    const timer = setInterval(() => {
      attempts += 1;
      if (attempts > POLL_MAX_ATTEMPTS) {
        clearInterval(timer);
        return;
      }
      listMyOrders()
        .then((orders) => {
          if (cancelled) return;
          const found =
            orders.find((entry) => entry.tranId === tranId) ?? null;
          if (found) setOrder(found);
        })
        .catch(() => {
          /* transient: keep the processing state, next tick retries */
        });
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
    // Re-arm only when the backend state itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome, loaded, orderStatus, orderPaymentStatus]);

  const canRetry = outcome !== "success" && Boolean(order) && isPendingPayment;

  const handleRetry = async () => {
    if (!order || retryingRef.current) return;
    retryingRef.current = true;
    setRetrying(true);
    try {
      // Reuses the still-open Stripe session server-side; no new order.
      const { gatewayUrl } = await payOrder(order._id);
      window.location.assign(gatewayUrl);
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "Could not restart payment. Try again.",
      );
      retryingRef.current = false;
      setRetrying(false);
    }
  };

  const handleRecheck = () => {
    setLoaded(false);
    setReloadKey((key) => key + 1);
  };

  let title: string;
  let body: string;
  let Icon = TriangleAlert;
  let iconClass = "bg-sand text-muted-foreground";

  if (!loaded) {
    title =
      outcome === "success"
        ? "Payment is processing"
        : outcome === "fail"
          ? "Checking your payment"
          : "Checking your order";
    body =
      outcome === "success"
        ? "We’re waiting for Stripe to confirm your payment. This page will show the confirmed status once the server receives it."
        : "We’re checking the latest status from the server.";
  } else if (loadError) {
    title = "We couldn’t verify this payment";
    body = loadError;
  } else if (!hasReference) {
    title =
      outcome === "fail"
        ? "Payment Failed"
        : outcome === "cancel"
          ? "Payment Cancelled"
          : "Payment not confirmed";
    body = "This link is missing its payment reference, so we can’t look up the order. Your orders page always shows the latest status.";
  } else if (!order) {
    title =
      outcome === "fail"
        ? "Payment Failed"
        : outcome === "cancel"
          ? "Payment Cancelled"
          : "Payment not confirmed";
    body = "We couldn’t find this order under your account. Sign in as the buyer who placed it to see its status.";
  } else if (isRefundPending) {
    title = "Payment received; refund pending";
    body = "The harvest sold out before your order could be confirmed. Your order is marked for a refund.";
  } else if (isPaid) {
    title = "Payment Successful!";
    body = "Your pre-order is confirmed. We will update its status here as the harvest moves toward picking and delivery.";
    Icon = CheckCircle2;
    iconClass = "bg-brand-100 text-brand-900";
  } else if (order.status === "failed") {
    title = "Payment Failed";
    body = "The server could not confirm this payment. Nothing was confirmed for this order — check My Orders for the latest status.";
    Icon = TriangleAlert;
  } else if (order.status === "cancelled") {
    title = "Payment Cancelled";
    body = "This order was cancelled before payment completed (for example, the Checkout session expired). It was not charged as a completed payment.";
    Icon = XCircle;
  } else if (outcome === "success") {
    title = "Payment is processing";
    body = "We’re waiting for Stripe to confirm your payment. This page rechecks automatically — you can also check again or open My Orders.";
    Icon = Loader2;
    iconClass = "bg-sand text-muted-foreground [&_svg]:animate-spin [&_svg]:motion-reduce:animate-none";
  } else if (outcome === "cancel") {
    title = "Checkout cancelled";
    body = "You left Stripe Checkout before paying. Your order is still pending and unpaid — retry below to reopen Checkout, or wait for the session to expire.";
    Icon = XCircle;
  } else {
    title = "Payment didn’t complete";
    body = "This payment was not confirmed. Your order is still pending and unpaid — retry below if the harvest is still open.";
    Icon = TriangleAlert;
  }

  const amount = payment?.amount ?? order?.totalAmount;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center md:py-24">
      <span
        className={`flex size-14 items-center justify-center rounded-full ${iconClass}`}
      >
        <Icon aria-hidden className="size-6" strokeWidth={1.7} />
      </span>
      <div aria-live="polite">
        <h1 className="font-display mt-5 text-2xl font-semibold text-brand-900">{title}</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{body}</p>
      </div>

      {!loaded ? (
        <Skeleton className="mt-8 h-32 w-full rounded-2xl" aria-label="Loading your order" />
      ) : order ? (
        <div className="mt-8 w-full rounded-2xl border border-line bg-white p-5 text-left">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-ink">{order.batchTitle}</p>
            <StatusBadge status={order.status} />
          </div>
          <dl className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <div className="flex justify-between gap-4"><dt>Crop</dt><dd className="text-right font-medium text-ink">{order.cropName}</dd></div>
            <div className="flex justify-between gap-4"><dt>Quantity</dt><dd className="tabular-nums">{order.quantityKg} kg</dd></div>
            {amount !== undefined ? (
              <div className="flex justify-between gap-4">
                <dt>Amount</dt>
                <dd className="tabular-nums">
                  {formatBdt(amount)}
                  {payment?.currency ? ` (${payment.currency})` : ""}
                </dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-4">
              <dt>Payment status</dt>
              <dd><StatusBadge status={payment?.status ?? order.paymentStatus} /></dd>
            </div>
            <div className="flex justify-between gap-4"><dt>Harvest date</dt><dd>{formatDate(order.harvestDate)}</dd></div>
            <div className="flex justify-between gap-4"><dt>Transaction</dt><dd className="font-mono text-xs break-all">{order.tranId}</dd></div>
          </dl>
        </div>
      ) : (
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          {hasReference ? (
            <>
              Sign in as the buyer to see this order.{" "}
              <button
                type="button"
                onClick={handleRecheck}
                className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline hover:underline-offset-4"
              >
                <RefreshCw aria-hidden className="size-3" />
                Check again
              </button>
            </>
          ) : (
            "Open My Orders to see your latest order status."
          )}
        </p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {canRetry ? (
          <Button
            type="button"
            onClick={handleRetry}
            disabled={retrying}
            className="h-10 gap-1.5 px-4"
          >
            {retrying ? (
              <>
                <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                Processing…
              </>
            ) : outcome === "cancel" ? (
              "Try payment again"
            ) : (
              "Retry payment"
            )}
          </Button>
        ) : null}
        <Button
          render={<Link href="/dashboard/user/orders" />}
          variant={canRetry ? "outline" : "default"}
          className="h-10 px-4"
        >
          View my orders
        </Button>
        {order?.batchId ? (
          <Button render={<Link href={`/batches/${order.batchId}`} />} variant="outline" className="h-10 px-4">
            Back to batch
          </Button>
        ) : (
          <Button render={<Link href="/batches" />} variant="outline" className="h-10 px-4">
            Browse harvests
          </Button>
        )}
      </div>
    </div>
  );
}
