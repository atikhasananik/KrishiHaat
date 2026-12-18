"use client";

import { useEffect, useState } from "react";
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
import {
  ApiError,
  listAdminPayments,
  type PaymentRecordStatus,
} from "@/lib/api";

const FILTERS: { label: string; value: PaymentRecordStatus | undefined }[] = [
  { label: "All", value: undefined },
  { label: "VALID", value: "VALID" },
  { label: "FAILED", value: "FAILED" },
  { label: "CANCELLED", value: "CANCELLED" },
];

export default function AdminTransactionsPage() {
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
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof ApiError
              ? loadError.message
              : "Could not load transactions.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, status, session?.user.id, isPending, session]);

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
        title="Transactions"
        description="Every payment attempt on the platform — the audit ledger behind all revenue figures."
        actions={
          payments ? (
            <div className="rounded-xl border border-line bg-white px-4 py-2.5 text-right">
              <p className="text-[11px] font-medium text-muted-foreground">Total valid revenue</p>
              <p className="font-display text-lg leading-none font-semibold text-brand-900 tabular-nums">
                {formatBdt(payments.totalValidRevenue)}
              </p>
            </div>
          ) : undefined
        }
      />

      <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Filter by payment status">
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
          <div aria-busy="true" aria-label="Loading transactions" className="space-y-3 p-5">
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="h-4 w-36 max-w-full" />
                <Skeleton className="hidden h-4 w-24 sm:block" />
                <Skeleton className="ml-auto h-5 w-16 rounded-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-[#fdecea]">
              <TriangleAlert aria-hidden className="size-5 text-[#b3261e]" strokeWidth={1.7} />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              Transactions didn&rsquo;t load
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : payments && payments.payments.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title={status ? `No ${status} payments` : "No transactions yet"}
            description={
              status
                ? "Nothing matches this filter."
                : "Payments appear here as soon as buyers check out."
            }
            action={
              status ? (
                <Button variant="outline" onClick={() => chooseFilter(undefined)} className="h-9 text-[13px]">
                  Show all
                </Button>
              ) : undefined
            }
          />
        ) : payments ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">All payment transactions</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">Transaction ID</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Buyer</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Operator</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Crop</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Amount</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Method</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Status</TableHead>
                    <TableHead className="pr-5 text-xs text-muted-foreground">Date</TableHead>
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
                      <TableCell className="text-sm text-muted-foreground">{payment.cardType ?? "—"}</TableCell>
                      <TableCell><StatusBadge status={payment.status} /></TableCell>
                      <TableCell className="pr-5 text-sm whitespace-nowrap text-muted-foreground tabular-nums">{formatDateTime(payment.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 p-4 md:hidden">
              {payments.payments.map((payment) => (
                <li key={payment._id} className="rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-mono text-xs text-muted-foreground">{payment.tranId}</p>
                    <StatusBadge status={payment.status} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-ink tabular-nums">
                    {formatBdt(payment.amount)}
                    <span className="ml-2 text-xs font-normal text-muted-foreground">{payment.cropName}</span>
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {payment.buyerEmail} → {payment.operatorEmail}
                  </p>
                  <p className="text-[11px] text-muted-foreground tabular-nums">{formatDateTime(payment.createdAt)}</p>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}
