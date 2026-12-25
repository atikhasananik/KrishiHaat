"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useSession } from "@/lib/auth/auth-client";
import { ReceiptText, RefreshCw, TriangleAlert } from "lucide-react";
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
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { cn } from "@/lib/utils";
import { formatBdt, formatDateTime } from "@/lib/dashboard/format";
import { listAdminPayments, type PaymentRecordStatus } from "@/lib/api";

const FILTERS: {
  label: "all" | "paymentPending" | "paymentValid" | "paymentFailed" | "paymentCancelled";
  value: PaymentRecordStatus | undefined;
}[] = [
  { label: "all", value: undefined },
  { label: "paymentPending", value: "PENDING" },
  { label: "paymentValid", value: "VALID" },
  { label: "paymentFailed", value: "FAILED" },
  { label: "paymentCancelled", value: "CANCELLED" },
];

function paymentFilterKey(status: PaymentRecordStatus) {
  return status === "PENDING"
    ? "paymentPending"
    : status === "VALID"
      ? "paymentValid"
      : status === "FAILED"
        ? "paymentFailed"
        : "paymentCancelled";
}

export default function AdminTransactionsPage() {
  const t = useTranslations("adminDashboard");
  const tCommon = useTranslations("common");
  const [status, setStatus] = useState<PaymentRecordStatus | undefined>(undefined);
  const [payments, setPayments] = useState<Awaited<ReturnType<typeof listAdminPayments>> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await listAdminPayments(status);
        if (!cancelled) {
          setPayments(data);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError(t("couldNotLoadTransactions"));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, status, session?.user.id, isPending, session, t]);

  const chooseFilter = (value: PaymentRecordStatus | undefined) => {
    if (value === status) return;
    setPayments(null);
    setError(null);
    setStatus(value);
  };

  const loading = payments === null && !error;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={t("transactions")}
        description={t("transactionsDescription")}
        actions={
          payments ? (
            <div className="rounded-xl border border-line bg-card px-4 py-2.5 text-right">
              <p className="text-[11px] font-medium text-muted-foreground">{t("totalValidRevenue")}</p>
              <p className="font-display text-lg leading-none font-semibold text-brand-900 tabular-nums">
                {formatBdt(payments.totalValidRevenue)}
              </p>
            </div>
          ) : undefined
        }
      />

      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label={t("filterByPaymentStatus")}>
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
              {filter.label === "all" ? tCommon("all") : t(filter.label)}
            </button>
          );
        })}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        {loading ? (
          <div aria-busy="true" aria-label={t("loadingTransactions")} className="p-4 lg:p-5">
            <div className="grid gap-3 lg:hidden" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2.5 rounded-xl border border-line p-3">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </div>
            <div className="hidden space-y-3 lg:block">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="h-4 w-36 max-w-full" />
                <Skeleton className="hidden h-4 w-24 sm:block" />
                <Skeleton className="ml-auto h-5 w-16 rounded-full" />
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
              {t("transactionsDidNotLoad")}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              {t("tryAgain")}
            </Button>
          </div>
        ) : payments && payments.payments.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={status ? t("noPaymentStatus", { status: t(paymentFilterKey(status)) }) : t("noTransactions")}
            description={
              status
                ? t("noPaymentsForStatusDescription")
                : t("noTransactionsDescription")
            }
            action={
              status ? (
                <Button variant="outline" onClick={() => chooseFilter(undefined)} className="h-9 text-[13px]">
                  {t("showAll")}
                </Button>
              ) : undefined
            }
          />
        ) : payments ? (
          <>
            <div className="hidden lg:block">
              <Table>
                <TableCaption className="sr-only">{t("allTransactions")}</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">{t("transactionId")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("buyer")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("operator")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("crop")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("amount")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("provider")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{tCommon("status")}</TableHead>
                    <TableHead className="pr-5 text-xs text-muted-foreground">{t("date")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.payments.map((payment) => (
                    <TableRow key={payment._id}>
                      <TableCell className="pl-5 font-mono text-xs text-muted-foreground">{payment.tranId}</TableCell>
                      <TableCell className="max-w-36 truncate text-sm text-ink">{payment.buyerEmail}</TableCell>
                      <TableCell className="max-w-36 truncate text-sm text-muted-foreground">{payment.operatorEmail}</TableCell>
                      <TableCell className="text-sm text-ink">{payment.cropName}</TableCell>
                      <TableCell className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">{formatBdt(payment.amount)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{t("stripeCheckout")}</TableCell>
                      <TableCell><StatusBadge status={payment.status} /></TableCell>
                      <TableCell className="pr-5 text-sm whitespace-nowrap text-muted-foreground tabular-nums">{formatDateTime(payment.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 p-4 lg:hidden">
              {payments.payments.map((payment) => (
                <li key={payment._id} className="rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex min-w-0 gap-1.5 text-[11px] text-muted-foreground">
                      <span className="shrink-0 text-muted-foreground/70">{t("transactionIdShort")}</span>
                      <span className="truncate font-mono">{payment.tranId}</span>
                    </p>
                    <StatusBadge status={payment.status} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-ink tabular-nums">
                    {formatBdt(payment.amount)}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">{payment.cropName}</span>
                  </p>
                  <div className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
                    <p className="flex min-w-0 gap-1.5">
                      <span className="shrink-0 text-muted-foreground/70">{t("buyer")}</span>
                      <span className="truncate">{payment.buyerEmail}</span>
                    </p>
                    <p className="flex min-w-0 gap-1.5">
                      <span className="shrink-0 text-muted-foreground/70">{t("operator")}</span>
                      <span className="truncate">{payment.operatorEmail}</span>
                    </p>
                    <p className="flex gap-1.5">
                      <span className="text-muted-foreground/70">{t("provider")}</span>
                      <span>{t("stripeCheckout")}</span>
                    </p>
                    <p className="flex gap-1.5 tabular-nums">
                      <span className="text-muted-foreground/70">{t("date")}</span>
                      <span>{formatDateTime(payment.createdAt)}</span>
                    </p>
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
