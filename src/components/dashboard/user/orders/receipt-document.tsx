import type { OrderReceipt } from "@/lib/api";
import { formatBdt, formatDateTime } from "@/lib/dashboard/format";

export function ReceiptDocument({ receipt }: { receipt: OrderReceipt }) {
  return (
    <section className="receipt-sheet max-w-sm mx-auto p-0 bg-white border border-line shadow-2xl overflow-hidden">
      {/* Header */}
      <header className="bg-brand-950 px-6 py-6 text-white">
        <div className="flex items-center gap-2.5 mb-3">
          <svg
            aria-hidden
            className="size-6 text-leaf"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
          </svg>
          <span className="font-display text-xl font-bold tracking-tight">
            KrishiHaat
          </span>
        </div>
        <h1 className="font-display text-lg font-semibold uppercase tracking-wider text-brand-100 mb-1">
          Payment Receipt
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-sm text-brand-100/70">Receipt no.</span>
          <span className="font-mono text-xs font-medium text-brand-100 uppercase tracking-widest break-all">
            {receipt.receiptNumber}
          </span>
          <span className="bg-brand-700/60 px-2 py-0.5 rounded text-[10px] font-medium text-brand-100 border border-brand-700/40">
            Paid
          </span>
        </div>
      </header>

      {/* Buyer information */}
      <section className="px-6 py-5 border-b border-line bg-cream/60">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          Buyer
        </h2>
        <dl className="grid gap-1.5 text-sm">
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Name</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.buyer.name}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="min-w-0 text-right font-medium text-ink break-all">{receipt.buyer.email}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.buyer.phone}</dd>
          </div>
        </dl>
      </section>

      {/* Order information */}
      <section className="px-6 py-5 border-b border-line">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          Order
        </h2>
        <dl className="grid gap-1.5 text-sm">
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Order ID</dt>
            <dd className="min-w-0 text-right font-mono text-xs font-medium text-ink break-all">
              {receipt.orderId}
            </dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Order date</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{formatDateTime(receipt.orderDate)}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Payment date</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{formatDateTime(receipt.paymentDate)}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Payment method</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.paymentMethod}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Transaction ID</dt>
            <dd className="min-w-0 text-right font-mono text-xs font-medium text-ink break-all">
              {receipt.transactionId}
            </dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Farm</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.farmName}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Harvest</dt>
            <dd className="min-w-0 text-right font-medium text-ink">{receipt.batchTitle}</dd>
          </div>
          <div className="grid grid-cols-[40%_60%] gap-x-4">
            <dt className="text-muted-foreground">Status</dt>
            <dd className="min-w-0 text-right font-medium text-brand-900">
              {receipt.orderStatus.charAt(0).toUpperCase() + receipt.orderStatus.slice(1)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Items table */}
      <section className="px-6 py-5 border-b border-line">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          Items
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
              <th className="pl-0 pr-1.5 pb-1.5 text-left font-medium">Product</th>
              <th className="px-1.5 pb-1.5 text-right font-medium">Quantity</th>
              <th className="px-1.5 pb-1.5 text-right font-medium">Unit price</th>
              <th className="pl-1.5 pr-0 pb-1.5 text-right font-medium">Subtotal</th>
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
                  {formatBdt(item.unitPrice)}
                </td>
                <td className="pl-1.5 pr-0 py-2 text-right font-medium text-ink tabular-nums whitespace-nowrap">
                  {formatBdt(item.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Payment summary */}
      <section className="px-6 py-5 border-b border-line bg-brand-100/60">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          Payment summary
        </h2>
        <dl className="grid gap-2 text-sm">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="text-right font-medium text-ink tabular-nums">{formatBdt(receipt.subtotal)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted-foreground">Delivery charge</dt>
            <dd className="text-right font-medium text-ink tabular-nums">{formatBdt(receipt.deliveryCharge)}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 border-t border-brand-900/20 pt-2.5">
            <dt className="font-display text-base font-bold text-brand-900">Total paid</dt>
            <dd className="text-right font-display text-base font-bold text-brand-900 tabular-nums">
              {formatBdt(receipt.totalAmount)}
            </dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 text-[11px] text-muted-foreground">
            <dt>Currency</dt>
            <dd className="text-right">{receipt.currency}</dd>
          </div>
        </dl>
      </section>

      {/* Footer */}
      <footer className="px-6 py-5 text-center bg-cream/60">
        <p className="text-xs font-medium text-brand-900 mb-1">
          Thank you for supporting local farmers.
        </p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">
          This is a computer-generated payment receipt from KrishiHaat.
        </p>
      </footer>
    </section>
  );
}
