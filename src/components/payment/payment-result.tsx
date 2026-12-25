"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  ReceiptText,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { formatBdt, formatDate, formatKg } from "@/lib/dashboard/format";
import {
  listMyOrders,
  listMyPayments,
  payOrder,
  verifyPaymentSession,
  type Order,
  type PaymentRecord,
  type VerifySessionStatus,
} from "@/lib/api";
import { INTL_LOCALES } from "@/i18n/config";

type Outcome = "success" | "fail" | "cancel";

/** Orders-list recheck cadence (fallback when no session_id is present). */
const ORDERS_POLL_INTERVAL_MS = 4000;
const ORDERS_POLL_MAX_ATTEMPTS = 15;
/** Backend verify-session cadence on the success return (~30s window). */
const VERIFY_POLL_INTERVAL_MS = 2000;
const VERIFY_POLL_MAX_ATTEMPTS = 15;

function isTerminalVerifyStatus(status: VerifySessionStatus): boolean {
  return status === "paid" || status === "failed" || status === "expired";
}

/**
 * Post-Stripe landing page (`?tranId=` from the backend-configured
 * success/cancel URLs). The redirect itself is never proof of payment:
 * every state below is derived from the buyer's own orders/payments
 * fetched from the API (owner-scoped by JWT), and the success copy only
 * appears once the server reports the order paid.
 */
export function PaymentResult({ outcome }: { outcome: Outcome }) {
  const t = useTranslations("payments");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const formats = INTL_LOCALES[locale === "bn" ? "bn" : "en"];
  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<PaymentRecord | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [hasReference, setHasReference] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const retryingRef = useRef(false);
  const [pollExhausted, setPollExhausted] = useState(false);
  const [verifyUnavailable, setVerifyUnavailable] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const verifyingRef = useRef(false);

  /** Refresh order/payment facts after a terminal verification result. */
  const refreshFacts = async () => {
    const tranId = new URLSearchParams(window.location.search).get("tranId");
    if (!tranId) return;
    const [ordersResult, paymentsResult] = await Promise.allSettled([
      listMyOrders(),
      listMyPayments(),
    ]);
    if (ordersResult.status === "fulfilled") {
      const found =
        ordersResult.value.find((entry) => entry.tranId === tranId) ?? null;
      setOrder(found);
      const payments =
        paymentsResult.status === "fulfilled" ? paymentsResult.value : [];
      setPayment(
        payments.find(
          (entry) =>
            entry.tranId === tranId && (!found || entry.orderId === found._id),
        ) ?? null,
      );
    }
  };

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
        setLoadError(true);
      } else {
        const found =
          ordersResult.value.find((entry) => entry.tranId === tranId) ?? null;
        setOrder(found);
        setLoadError(false);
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

  // Success returns can race the webhook. With a session_id present, the
  // backend verify endpoint re-reads the session from Stripe and runs the
  // same finalizer as the webhook — poll it (bounded, non-overlapping)
  // until it reports a terminal state. Without one (older links), fall
  // back to re-reading own orders until the webhook lands.
  const orderStatus = order?.status;
  const orderPaymentStatus = order?.paymentStatus;
  useEffect(() => {
    if (outcome !== "success" || !isPendingPayment) return;
    const params = new URLSearchParams(window.location.search);
    const tranId = params.get("tranId");
    if (!tranId) return;
    if (params.get("session_id")) return; // verify effect below owns this

    let cancelled = false;
    let attempts = 0;
    const timer = setInterval(() => {
      attempts += 1;
      if (attempts > ORDERS_POLL_MAX_ATTEMPTS) {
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
    }, ORDERS_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
    // Re-arm only when the backend state itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcome, loaded, orderStatus, orderPaymentStatus]);

  useEffect(() => {
    if (outcome !== "success" || !isPendingPayment) return;
    const sessionId = new URLSearchParams(window.location.search).get(
      "session_id",
    );
    if (!sessionId) return;
    const checkoutSessionId: string = sessionId;

    let cancelled = false;
    let attempts = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const schedule = () => {
      if (cancelled) return;
      if (attempts >= VERIFY_POLL_MAX_ATTEMPTS) {
        setPollExhausted(true);
        return;
      }
      timer = setTimeout(() => void tick(), VERIFY_POLL_INTERVAL_MS);
    };

    async function tick() {
      if (cancelled) return;
      attempts += 1;
      try {
        const result = await verifyPaymentSession(checkoutSessionId);
        if (cancelled) return;
        setVerifyUnavailable(false);
        if (isTerminalVerifyStatus(result.status)) {
          await refreshFacts();
          return;
        }
        schedule();
      } catch {
        // Network/server error is not a failed payment: stay processing
        // and surface the manual recheck instead of concluding failure.
        if (!cancelled) setVerifyUnavailable(true);
        schedule();
      }
    };

    void tick();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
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
    } catch {
      toast.error(t("couldNotRestart"));
      retryingRef.current = false;
      setRetrying(false);
    }
  };

  const handleRecheck = () => {
    setLoaded(false);
    setReloadKey((key) => key + 1);
  };

  /** One manual verify attempt (pending after the polling window / error). */
  const handleVerifyNow = async () => {
    const sessionId = new URLSearchParams(window.location.search).get(
      "session_id",
    );
    if (!sessionId || verifyingRef.current) return;
    verifyingRef.current = true;
    setVerifying(true);
    try {
      const result = await verifyPaymentSession(sessionId);
      setVerifyUnavailable(false);
      if (isTerminalVerifyStatus(result.status)) {
        setPollExhausted(false);
        await refreshFacts();
      }
    } catch {
      setVerifyUnavailable(true);
      toast.error(t("couldNotVerifyNow"));
    } finally {
      verifyingRef.current = false;
      setVerifying(false);
    }
  };

  let title: string;
  let body: string;
  let Icon = TriangleAlert;
  let iconClass = "bg-sand text-muted-foreground";

  if (!loaded) {
    title =
      outcome === "success"
        ? t("processing")
        : outcome === "fail"
          ? t("checkingPayment")
          : t("checkingOrder");
    body =
      outcome === "success"
        ? t("waitingForStripe")
        : t("checkingLatest");
  } else if (loadError) {
    title = t("couldNotVerify");
    body = t("couldNotVerifyBody");
  } else if (!hasReference) {
    title =
      outcome === "fail"
        ? t("paymentFailed")
        : outcome === "cancel"
          ? t("paymentCancelled")
          : t("paymentNotConfirmed");
    body = t("missingReference");
  } else if (!order) {
    title =
      outcome === "fail"
        ? t("paymentFailed")
        : outcome === "cancel"
          ? t("paymentCancelled")
          : t("paymentNotConfirmed");
    body = t("orderNotFound");
  } else if (isRefundPending) {
    title = t("refundPending");
    body = t("refundExplanation");
  } else if (isPaid) {
    title = t("paymentSuccessful");
    body = t("orderConfirmed");
    Icon = CheckCircle2;
    iconClass = "bg-brand-100 text-brand-900";
  } else if (order.status === "failed") {
    title = t("paymentFailed");
    body = t("paymentFailedExplanation");
    Icon = TriangleAlert;
  } else if (order.status === "cancelled") {
    title = t("paymentCancelled");
    body = t("cancelledBeforePayment");
    Icon = XCircle;
  } else if (outcome === "success") {
    title = t("processing");
    body = t("successWaiting");
    Icon = Loader2;
    iconClass = "bg-sand text-muted-foreground [&_svg]:animate-spin [&_svg]:motion-reduce:animate-none";
  } else if (outcome === "cancel") {
    title = t("checkoutCancelled");
    body = t("leftCheckout");
    Icon = XCircle;
  } else {
    title = t("didNotComplete");
    body = t("notConfirmed");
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
        <Skeleton className="mt-8 h-32 w-full rounded-2xl" aria-label={t("loadingOrder")} />
      ) : order ? (
        <div className="mt-8 w-full rounded-2xl border border-line bg-card p-5 text-left">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-semibold text-ink">{order.batchTitle}</p>
            <StatusBadge status={order.status} />
          </div>
          <dl className="mt-3 space-y-1.5 text-sm text-muted-foreground">
            <div className="flex justify-between gap-4"><dt>{t("crop")}</dt><dd className="text-right font-medium text-ink">{order.cropName}</dd></div>
            <div className="flex justify-between gap-4"><dt>{tCommon("quantity")}</dt><dd className="tabular-nums">{formatKg(order.quantityKg, formats.number)}</dd></div>
            {amount !== undefined ? (
              <div className="flex justify-between gap-4">
                <dt>{tCommon("amount")}</dt>
                <dd className="tabular-nums">
                  {formatBdt(amount, formats.number)}
                  {payment?.currency ? ` (${payment.currency})` : ""}
                </dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between gap-4">
              <dt>{tCommon("paymentStatus")}</dt>
              <dd><StatusBadge status={payment?.status ?? order.paymentStatus} /></dd>
            </div>
            <div className="flex justify-between gap-4"><dt>{t("harvestDateLabel")}</dt><dd>{formatDate(order.harvestDate, formats.date)}</dd></div>
            <div className="flex justify-between gap-4"><dt>{t("transaction")}</dt><dd className="font-mono text-xs break-all">{order.tranId}</dd></div>
          </dl>
        </div>
      ) : (
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          {hasReference ? (
            <>
              {t("signInToSeeOrder")}{" "}
              <button
                type="button"
                onClick={handleRecheck}
                className="inline-flex items-center gap-1 font-medium text-brand-700 hover:underline hover:underline-offset-4"
              >
                <RefreshCw aria-hidden className="size-3" />
                {t("checkAgain")}
              </button>
            </>
          ) : (
            t("openMyOrders")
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
                {t("processing")}
              </>
            ) : outcome === "cancel" ? (
              t("tryPaymentAgain")
            ) : (
              t("retryPayment")
            )}
          </Button>
        ) : null}
        {outcome === "success" && isPendingPayment && (pollExhausted || verifyUnavailable) ? (
          <Button
            type="button"
            variant="outline"
            onClick={handleVerifyNow}
            disabled={verifying}
            className="h-10 gap-1.5 px-4"
          >
            {verifying ? (
              <>
                <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                {t("checking")}
              </>
            ) : (
              <>
                <RefreshCw aria-hidden className="size-4" />
                {t("checkPaymentStatus")}
              </>
            )}
          </Button>
        ) : null}
        <Button
          render={<Link href="/dashboard/user/orders" />}
          variant={canRetry ? "outline" : "default"}
          className="h-10 px-4"
        >
          {t("viewMyOrders")}
        </Button>
        {isPaid && order ? (
          <Button
            className="h-10 px-4"
            render={
              <Link href={`/dashboard/user/orders/${order._id}/receipt`} />
            }
          >
            <ReceiptText className="size-4 mr-2" />
            {t("printReceipt")}
          </Button>
        ) : null}
        {order?.batchId ? (
          <Button render={<Link href={`/batches/${order.batchId}`} />} variant="outline" className="h-10 px-4">
            {t("backToBatch")}
          </Button>
        ) : (
          <Button render={<Link href="/batches" />} variant="outline" className="h-10 px-4">
            {t("browseHarvests")}
          </Button>
        )}
      </div>
    </div>
  );
}
