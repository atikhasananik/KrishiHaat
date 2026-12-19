"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  RefreshCw,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import { listMyOrders, type Order } from "@/lib/api";

type Outcome = "success" | "fail" | "cancel";

const COPY: Record<Outcome, { title: string; body: string }> = {
  success: {
    title: "Payment confirmed",
    body: "Your pre-order is confirmed. We will update its status here as the harvest moves toward picking and delivery.",
  },
  fail: {
    title: "Payment didn’t complete",
    body: "This order was not confirmed. If the harvest is still open, place a new order from its batch page.",
  },
  cancel: {
    title: "Checkout not completed",
    body: "Your order is still waiting for payment confirmation. Reopen Checkout from My Orders to continue, or wait for the session to expire.",
  },
};

const SUCCESS_PENDING_COPY = {
  title: "Payment is processing",
  body: "We’re waiting for Stripe to confirm your payment. This page will show the order status once the server receives confirmation.",
};

const SUCCESS_REFUND_COPY = {
  title: "Payment received; refund pending",
  body: "The harvest sold out before your order could be confirmed. Your order is marked for a refund.",
};

const SUCCESS_FAILED_COPY = {
  title: "Payment not confirmed",
  body: "The server has not confirmed this payment. Check My Orders for the latest order status.",
};

/** Lands here after Stripe Checkout redirects the browser back with ?tranId=. */
export function PaymentResult({ outcome }: { outcome: Outcome }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const tranId = new URLSearchParams(window.location.search).get("tranId");
    let cancelled = false;
    (async () => {
      try {
        const orders = tranId ? await listMyOrders() : [];
        if (!cancelled) {
          setOrder(orders.find((entry) => entry.tranId === tranId) ?? null);
        }
      } catch {
        if (!cancelled) setOrder(null);
      } finally {
        if (!cancelled) setLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const copy =
    outcome !== "success" || !loaded
      ? outcome === "success"
        ? SUCCESS_PENDING_COPY
        : COPY[outcome]
      : order?.paymentStatus === "paid"
        ? order.status === "cancelled"
          ? SUCCESS_REFUND_COPY
          : COPY.success
        : order?.status === "failed"
          ? SUCCESS_FAILED_COPY
          : SUCCESS_PENDING_COPY;
  const isConfirmed =
    outcome === "success" &&
    loaded &&
    order?.paymentStatus === "paid" &&
    order.status !== "cancelled";
  const Icon = isConfirmed
    ? CheckCircle2
    : outcome === "cancel"
      ? XCircle
      : TriangleAlert;

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center px-4 py-16 text-center md:py-24">
      <span
        className={`flex size-14 items-center justify-center rounded-full ${
          isConfirmed ? "bg-brand-100" : "bg-sand"
        }`}
      >
        <Icon
          aria-hidden
          className={`size-6 ${isConfirmed ? "text-brand-900" : "text-muted-foreground"}`}
          strokeWidth={1.7}
        />
      </span>
      <h1 className="font-display mt-5 text-2xl font-semibold text-brand-900">{copy.title}</h1>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">{copy.body}</p>

      {!loaded ? (
        <Skeleton className="mt-8 h-28 w-full rounded-2xl" aria-label="Loading your order" />
      ) : order ? (
        <div className="mt-8 w-full rounded-2xl border border-line bg-white p-5 text-left">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-ink">{order.batchTitle}</p>
            <StatusBadge status={order.status} />
          </div>
          <dl className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <div className="flex justify-between"><dt>Quantity</dt><dd className="tabular-nums">{order.quantityKg} kg</dd></div>
            <div className="flex justify-between"><dt>Amount</dt><dd className="tabular-nums">{formatBdt(order.totalAmount)}</dd></div>
            <div className="flex justify-between"><dt>Harvest date</dt><dd>{formatDate(order.harvestDate)}</dd></div>
            <div className="flex justify-between"><dt>Transaction</dt><dd className="font-mono text-xs">{order.tranId}</dd></div>
          </dl>
        </div>
      ) : (
        <p className="mt-6 text-xs text-muted-foreground">
          Sign in as the buyer to see this order.{" "}
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline hover:underline-offset-4"
          >
            <RefreshCw aria-hidden className="size-3" />
            Check again
          </button>
        </p>
      )}

      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <Button render={<Link href="/dashboard/user/orders" />} className="h-10 px-4">
          View my orders
        </Button>
        <Button render={<Link href="/batches" />} variant="outline" className="h-10 px-4">
          Browse harvests
        </Button>
      </div>
    </div>
  );
}
