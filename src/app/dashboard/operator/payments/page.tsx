"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/auth-client";
import Link from "next/link";
import { CreditCard, RefreshCw, TriangleAlert } from "lucide-react";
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
import { listOperatorPayments, type PaymentRecordStatus } from "@/lib/api";
import { useLocale, useTranslations } from "next-intl";
import { INTL_LOCALES } from "@/i18n/config";

const FILTERS: { key: string; value: PaymentRecordStatus | undefined }[] = [
  { key: "allPaymentsFilter", value: undefined },
  { key: "pendingFilter", value: "PENDING" },
  { key: "validFilter", value: "VALID" },
  { key: "failedFilter", value: "FAILED" },
  { key: "cancelledFilter", value: "CANCELLED" },
];

type PaymentsResult = Awaited<ReturnType<typeof listOperatorPayments>>;

export default function OperatorPaymentsPage() {
  const t = useTranslations("operatorDashboard");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const numberLocale = INTL_LOCALES[locale as keyof typeof INTL_LOCALES].number;
  const dateLocale = INTL_LOCALES[locale as keyof typeof INTL_LOCALES].date;
  const [status, setStatus] = useState<PaymentRecordStatus | undefined>(undefined);
  const [result, setResult] = useState<PaymentsResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await listOperatorPayments(status);
        if (!cancelled) {
          setResult(data);
          setError(null);
        }
      } catch {
        if (!cancelled) {
          setError(t("couldNotLoadPayments"));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, status, session?.user.id, isPending, session, t]);

  const chooseFilter = (value: PaymentRecordStatus | undefined) => {
    if (value === status) return;
    setResult(null);
    setError(null);
    setStatus(value);
  };

  const loading = result === null && !error;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title={t("payments")}
        description={t("paymentsDescription")}
        actions={
          result ? (
            <div className="rounded-xl border border-line bg-card px-4 py-2.5 text-right">
              <p className="text-[11px] font-medium text-muted-foreground">{t("totalValidRevenue")}</p>
              <p className="font-display text-lg leading-none font-semibold text-brand-900 tabular-nums">
                {formatBdt(result.totalValidRevenue, numberLocale)}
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
              key={filter.key}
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
              {t(filter.key)}
            </button>
          );
        })}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        {loading ? (
          <div aria-busy="true" aria-label={t("loadingPayments")} className="p-4 md:p-5">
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
              {t("paymentsDidNotLoad")}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              {t("tryAgain")}
            </Button>
          </div>
        ) : result && result.payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title={status ? t("noPaymentsWithStatus", { status: status === "VALID" ? t("validStatus") : status === "PENDING" ? t("pendingStatus") : status === "FAILED" ? t("failedStatus") : t("cancelledStatus") }) : t("noPaymentsReceived")}
            description={
              status
                ? t("noPaymentsMatchFilter")
                : t("paymentsWillAppear")
            }
            action={
              status ? (
                <Button variant="outline" onClick={() => chooseFilter(undefined)} className="h-9 text-[13px]">
                  {t("showAllPayments")}
                </Button>
              ) : (
                <Button render={<Link href="/dashboard/operator/my-batches" />} className="h-9 text-[13px]">
                  {t("viewMyHarvests")}
                </Button>
              )
            }
          />
        ) : result ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">{t("paymentsTableCaption")}</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">{t("transactionId")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("buyer")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{tCommon("crop")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{tCommon("amount")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("provider")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{tCommon("status")}</TableHead>
                    <TableHead className="pr-5 text-xs text-muted-foreground">{tCommon("date")}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.payments.map((payment) => (
                    <TableRow key={payment._id}>
                      <TableCell className="pl-5 font-mono text-xs text-muted-foreground">{payment.tranId}</TableCell>
                      <TableCell className="max-w-40 truncate text-sm text-ink">{payment.buyerEmail}</TableCell>
                      <TableCell className="text-sm text-ink">{payment.cropName}</TableCell>
                      <TableCell className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">{formatBdt(payment.amount, numberLocale)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{t("stripeCheckout")}</TableCell>
                      <TableCell><StatusBadge status={payment.status} /></TableCell>
                      <TableCell className="pr-5 text-sm whitespace-nowrap text-muted-foreground tabular-nums">{formatDateTime(payment.createdAt, dateLocale)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 p-4 md:hidden">
              {result.payments.map((payment) => (
                <li key={payment._id} className="rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex min-w-0 gap-1.5 text-[11px] text-muted-foreground">
                      <span className="shrink-0 text-muted-foreground/70">{t("transactionIdShort")}</span>
                      <span className="truncate font-mono">{payment.tranId}</span>
                    </p>
                    <StatusBadge status={payment.status} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-ink tabular-nums">
                    {formatBdt(payment.amount, numberLocale)}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">{payment.cropName}</span>
                  </p>
                  <div className="mt-1 space-y-0.5 text-[11px] text-muted-foreground">
                    <p className="flex min-w-0 gap-1.5">
                      <span className="shrink-0 text-muted-foreground/70">{t("buyer")}</span>
                      <span className="truncate">{payment.buyerEmail}</span>
                    </p>
                    <p className="flex gap-1.5">
                      <span className="text-muted-foreground/70">{t("provider")}</span>
                      <span>{t("stripeCheckout")}</span>
                    </p>
                    <p className="flex gap-1.5 tabular-nums">
                      <span className="text-muted-foreground/70">{tCommon("date")}</span>
                      <span>{formatDateTime(payment.createdAt, dateLocale)}</span>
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
