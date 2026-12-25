import type { OrderReceipt } from "@/lib/api";
import { useLocale, useTranslations } from "next-intl";
import { formatBdt, formatDateTime } from "@/lib/dashboard/format";
import { NavbarLogo } from "@/components/layout/navbar/NavbarLogo";
import { INTL_LOCALES } from "@/i18n/config";

export function ReceiptDocument({ receipt }: { receipt: OrderReceipt }) {
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const formats = INTL_LOCALES[locale === "bn" ? "bn" : "en"];
  return (
    <section className="receipt-sheet receipt-paper max-w-sm mx-auto p-0 bg-card border border-line shadow-2xl overflow-hidden">
      {/* Header */}
      <header className="bg-brand-950 px-6 py-6 text-white">
        <div className="mb-3">
          <NavbarLogo tone="onDark" />
        </div>
        <h1 className="font-display text-lg font-semibold uppercase tracking-wider text-brand-100 mb-1">
          {t("paymentReceipt")}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-sm text-brand-100/70">{t("receiptNo")}</span>
          <span className="font-mono text-xs font-medium text-brand-100 uppercase tracking-widest break-all">
            {receipt.receiptNumber}
          </span>
          <span className="bg-brand-700/60 px-2 py-0.5 rounded text-[10px] font-medium text-brand-100 border border-brand-700/40">
            {t("paid")}
          </span>
        </div>
      </header>

      {/* Buyer information */}
      <section className="px-6 py-5 border-b border-line bg-cream/60">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          {t("buyer")}
        </h2>
        <dl className="grid gap-1.5 text-sm">
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("name")}</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.buyer.name}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("email")}</dt>
            <dd className="min-w-0 text-right font-medium text-ink break-all">{receipt.buyer.email}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("phone")}</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.buyer.phone}</dd>
          </div>
        </dl>
      </section>

      {/* Order information */}
      <section className="px-6 py-5 border-b border-line">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          {t("order")}
        </h2>
        <dl className="grid gap-1.5 text-sm">
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("orderId")}</dt>
            <dd className="min-w-0 text-right font-mono text-xs font-medium text-ink break-all">
              {receipt.orderId}
            </dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("orderDate")}</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{formatDateTime(receipt.orderDate, formats.date)}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("paymentDate")}</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{formatDateTime(receipt.paymentDate, formats.date)}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("paymentMethod")}</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.paymentMethod}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("transactionId")}</dt>
            <dd className="min-w-0 text-right font-mono text-xs font-medium text-ink break-all">
              {receipt.transactionId}
            </dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("farm")}</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.farmName}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("harvest")}</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.batchTitle}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">{t("status")}</dt>
            <dd className="min-w-0 text-right font-medium text-brand-900">
              {tCommon(
                receipt.orderStatus === "refund_pending"
                  ? "refundPending"
                  : receipt.orderStatus,
              )}
            </dd>
          </div>
        </dl>
      </section>

      {/* Items table */}
      <section className="px-6 py-5 border-b border-line">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          {t("items")}
        </h2>
        <table className="w-full table-fixed text-sm border-collapse">
          <colgroup>
            <col className="w-[34%]" />
            <col className="w-[22%]" />
            <col className="w-[22%]" />
            <col className="w-[22%]" />
          </colgroup>
          <thead>
            <tr className="text-muted-foreground border-b border-line">
              <th className="pl-0 pr-1.5 pb-1.5 text-left font-medium">{t("product")}</th>
              <th className="px-1.5 pb-1.5 text-right font-medium">{t("quantity")}</th>
              <th className="px-1.5 pb-1.5 text-right font-medium">{t("unitPrice")}</th>
              <th className="pl-1.5 pr-0 pb-1.5 text-right font-medium">{t("subtotal")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {receipt.items.map((item) => (
              <tr key={item.productName}>
                <td className="pl-0 pr-1.5 py-2 text-ink break-words">{item.productName}</td>
                <td className="px-1.5 py-2 text-right text-muted-foreground tabular-nums whitespace-nowrap">
                  {item.quantity} {item.unit}
                </td>
                <td className="px-1.5 py-2 text-right text-muted-foreground tabular-nums whitespace-nowrap">
                  {formatBdt(item.unitPrice, formats.number)}
                </td>
                <td className="pl-1.5 pr-0 py-2 text-right font-medium text-ink tabular-nums whitespace-nowrap">
                  {formatBdt(item.subtotal, formats.number)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Payment summary */}
      <section className="px-6 py-5 border-b border-line bg-brand-100/60">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          {t("paymentSummary")}
        </h2>
        <dl className="grid gap-2 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">{t("subtotal")}</dt>
            <dd className="text-right font-medium text-ink tabular-nums">{formatBdt(receipt.subtotal, formats.number)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">{t("deliveryCharge")}</dt>
            <dd className="text-right font-medium text-ink tabular-nums">{formatBdt(receipt.deliveryCharge, formats.number)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-brand-900/20 pt-2.5">
            <dt className="font-display text-base font-bold text-brand-900">{t("totalPaid")}</dt>
            <dd className="text-right font-display text-base font-bold text-brand-900 tabular-nums">
              {formatBdt(receipt.totalAmount, formats.number)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 text-[11px] text-muted-foreground">
            <dt>{t("currency")}</dt>
            <dd className="text-right">{receipt.currency}</dd>
          </div>
        </dl>
      </section>

      {/* Footer */}
      <footer className="px-6 py-5 text-center bg-cream/60">
        <p className="text-xs font-medium text-brand-900 mb-1">
          {t("thankYou")}
        </p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          {t("computerReceipt")}
        </p>
      </footer>
    </section>
  );
}
