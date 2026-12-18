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
import { formatBdt, formatDateTime } from "@/lib/dashboard/format";
import { ApiError, listMyPayments, type PaymentRecord } from "@/lib/api";

export default function BuyerPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    (async () => {
      try {
        const data = await listMyPayments();
        if (!cancelled) {
          setPayments(data);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof ApiError
              ? loadError.message
              : "Could not load your payments.",
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, session?.user.id, isPending, session]);

  const loading = payments === null && !error;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title="Payment history"
        description="Every payment attempt linked to your pre-orders, exactly as the gateway reported it."
      />

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div aria-busy="true" aria-label="Loading payments" className="p-4 md:p-5">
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
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-44 max-w-full" />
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
              Payments didn&rsquo;t load
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={() => setReloadKey((k) => k + 1)} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : payments && payments.length === 0 ? (
          <EmptyState
            icon={CreditCard}
            title="No payments yet"
            description="When you pay for a pre-order, the attempt will be recorded here — valid, failed or cancelled."
            action={
              <Button render={<Link href="/dashboard/user/orders" />} className="h-9 text-[13px]">
                View my orders
              </Button>
            }
          />
        ) : payments ? (
          <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">Your payment history</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">Crop</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Amount</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Transaction ID</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Method</TableHead>
                    <TableHead className="text-xs text-muted-foreground">Status</TableHead>
                    <TableHead className="pr-5 text-xs text-muted-foreground">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment._id}>
                      <TableCell className="pl-5 text-sm font-medium text-ink">{payment.cropName}</TableCell>
                      <TableCell className="text-sm font-semibold whitespace-nowrap text-ink tabular-nums">{formatBdt(payment.amount)}</TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">{payment.tranId}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{payment.cardType ?? "—"}</TableCell>
                      <TableCell><StatusBadge status={payment.status} /></TableCell>
                      <TableCell className="pr-5 text-sm whitespace-nowrap text-muted-foreground tabular-nums">{formatDateTime(payment.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <ul className="grid gap-3 p-4 md:hidden">
              {payments.map((payment) => (
                <li key={payment._id} className="rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-ink">{payment.cropName}</p>
                    <StatusBadge status={payment.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatBdt(payment.amount)}
                    {payment.cardType ? ` · ${payment.cardType}` : ""}
                  </p>
                  <p className="mt-1 flex min-w-0 gap-1.5 text-[11px] text-muted-foreground">
                    <span className="shrink-0 text-muted-foreground/70">Tran ID</span>
                    <span className="truncate font-mono">{payment.tranId}</span>
                  </p>
                  <p className="flex gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                    <span className="text-muted-foreground/70">Date</span>
                    <span>{formatDateTime(payment.createdAt)}</span>
                  </p>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>
    </div>
  );
}
