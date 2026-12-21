"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ApiError, getOrderReceipt, type OrderReceipt } from "@/lib/api";
import { ReceiptDocument } from "./receipt-document";

type ReceiptViewState =
  | { kind: "loading" }
  | { kind: "loaded"; receipt: OrderReceipt }
  | { kind: "notFound" }
  | { kind: "notPaid"; message: string }
  | { kind: "unauthorized" }
  | { kind: "error" };

export function OrderReceiptView({
  orderId,
}: {
  orderId: string;
}) {
  const [state, setState] = useState<ReceiptViewState>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const receipt = await getOrderReceipt(orderId);
        if (!cancelled) {
          setState({ kind: "loaded", receipt });
        }
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiError) {
          switch (error.status) {
            case 404:
              setState({ kind: "notFound" });
              return;
            case 409:
              setState({
                kind: "notPaid",
                message:
                  error.message ||
                  "This order hasn't been paid yet, so there's no receipt to print.",
              });
              return;
            case 401:
            case 403:
              setState({ kind: "unauthorized" });
              return;
            default:
              setState({ kind: "error" });
              return;
          }
        }
        setState({ kind: "error" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const handlePrint = () => {
    window.print();
  };

  const handleRetry = () => {
    setState({ kind: "loading" });
  };

  const messages: Record<ReceiptViewState["kind"], string> = {
    loading: "Loading your receipt…",
    loaded: "",
    notFound: "We couldn't find this order in your account.",
    notPaid: "",
    unauthorized: "You don't have access to this receipt.",
    error: "We couldn't load your receipt. Please try again.",
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div data-print-hide className="flex items-center justify-between mb-6">
        <Link
          href="/dashboard/user/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:underline hover:underline-offset-4"
        >
          <ArrowLeft className="size-4" /> Back to my orders
        </Link>
      </div>

      {state.kind === "loading" ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-muted-foreground">{messages.loading}</p>
        </div>
      ) : state.kind === "notFound" ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-muted-foreground">{messages.notFound}</p>
          <Button
            variant="outline"
            onClick={handleRetry}
            className="mt-5 h-9 gap-1.5 text-[13px]"
          >
            <RefreshCw aria-hidden className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : state.kind === "notPaid" ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-muted-foreground">{state.message}</p>
          <Button
            variant="outline"
            className="mt-5 h-9 gap-1.5 text-[13px]"
            render={<Link href="/dashboard/user/orders" />}
          >
            Back to my orders
          </Button>
        </div>
      ) : state.kind === "unauthorized" ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-muted-foreground">{messages.unauthorized}</p>
          <Button
            variant="outline"
            onClick={handleRetry}
            className="mt-5 h-9 gap-1.5 text-[13px]"
          >
            <RefreshCw aria-hidden className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : state.kind === "error" ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-muted-foreground">{messages.error}</p>
          <Button
            variant="outline"
            onClick={handleRetry}
            className="mt-5 h-9 gap-1.5 text-[13px]"
          >
            <RefreshCw aria-hidden className="size-3.5" />
            Try again
          </Button>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto print:max-w-none print:w-full">
          <ReceiptDocument receipt={state.receipt} />
          <div data-print-hide className="mt-8 flex items-center justify-between gap-3">
            <Button
              onClick={handlePrint}
              className="gap-2"
              aria-label="Print receipt"
            >
              Print receipt
            </Button>
            <Button variant="outline" className="gap-2" render={<Link href="/dashboard/user/orders" />}>
              Back to my orders
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
