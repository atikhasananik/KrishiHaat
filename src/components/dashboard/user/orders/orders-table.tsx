import Link from "next/link";
import { useTranslations } from "next-intl";
import { BadgeCheck, Loader2, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RemoteImage } from "@/components/dashboard/shared/remote-image";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { formatBdt, formatDate } from "@/lib/dashboard/format";
import type { Order } from "@/lib/api";

function paymentBadge(order: Order) {
  if (order.paymentStatus === "paid") return <StatusBadge status="paid" />;
  if (order.paymentStatus === "refund_pending")
    return <StatusBadge status="refund_pending" />;
  return <StatusBadge status="unpaid" />;
}

/** Desktop table + mobile cards for the buyer order list (shared data/handlers). */
export function OrdersTable({
  orders,
  payingId,
  onPay,
  onReview,
}: {
  orders: Order[];
  payingId: string | null;
  onPay: (order: Order) => void;
  onReview: (order: Order) => void;
}) {
  const t = useTranslations("dashboard");
  return (
    <>
            <div className="hidden md:block">
              <Table>
                <TableCaption className="sr-only">{t("yourPreorders")}</TableCaption>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-5 text-xs text-muted-foreground">{t("harvest")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("qty")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("total")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("harvestDate")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("order")}</TableHead>
                    <TableHead className="text-xs text-muted-foreground">{t("payment")}</TableHead>
                    <TableHead className="pr-5 text-right text-xs text-muted-foreground">{t("action")}</TableHead>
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
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {order.status === "delivered" &&
                          order.paymentStatus === "paid" ? (
                            order.reviewed ? (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700">
                                <BadgeCheck aria-hidden className="size-4" />
                                {t("reviewed")}
                              </span>
                            ) : (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-[11px]"
                                onClick={() => onReview(order)}
                              >
                                {t("writeReview")}
                              </Button>
                            )
                          ) : order.status === "pending" ? (
                            <Button
                              size="sm"
                              className="h-7 text-[11px]"
                              disabled={payingId === order._id}
                              onClick={() => void onPay(order)}
                            >
                              {payingId === order._id ? (
                                <Loader2 aria-hidden className="animate-spin motion-reduce:animate-none" />
                              ) : null}
                              {t("payNow")}
                            </Button>
                          ) : (
                            <Link
                              href={`/batches/${order.batchId}`}
                              className="text-xs font-medium text-brand-700 px-3 hover:underline hover:underline-offset-4"
                            >
                              {t("viewHarvest")}
                            </Link>
                          )}
                          {order.paymentStatus === "paid" && (
                            <Button
                              size="sm"
                              className="h-7 text-[11px]"
                              render={
                                <Link
                                  href={`/dashboard/user/orders/${order._id}/receipt`}
                                />
                              }
                            >
                              <ReceiptText className="size-3.5 mr-1" />
                              {t("printReceiptShort")}
                            </Button>
                          )}
                        </div>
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
                      <p className="text-[11px] text-muted-foreground tabular-nums">{t("harvestDate")} {formatDate(order.harvestDate)}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[11px] text-muted-foreground">{t("quantity")}</p>
                      <p className="text-sm font-semibold text-ink tabular-nums">{order.quantityKg} kg</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">{t("total")}</p>
                      <p className="text-sm font-semibold text-ink tabular-nums">{formatBdt(order.totalAmount)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <StatusBadge status={order.status} />
                    {paymentBadge(order)}
                    {order.status === "delivered" &&
                    order.paymentStatus === "paid" ? (
                      order.reviewed ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-brand-700">
                          <BadgeCheck aria-hidden className="size-4" />
                          {t("reviewed")}
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="ml-auto h-7 text-[11px]"
                          onClick={() => onReview(order)}
                        >
                          {t("writeReview")}
                        </Button>
                      )
                    ) : order.status === "pending" ? (
                      <Button size="sm" className="ml-auto h-7 text-[11px]" disabled={payingId === order._id} onClick={() => void onPay(order)}>
                        {t("payNow")}
                      </Button>
                    ) : null}
                    {order.paymentStatus === "paid" && (
                      <Button
                        size="sm"
                        className="ml-auto h-7 text-[11px]"
                        render={
                          <Link
                            href={`/dashboard/user/orders/${order._id}/receipt`}
                          />
                        }
                      >
                        <ReceiptText className="size-3.5 mr-1" />
                        {t("printReceiptShort")}
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
    </>
  );
}
