import type { OrderReceipt } from "@/lib/api";
import { formatBdt, formatDateTime } from "@/lib/dashboard/format";

export function ReceiptDocument({ receipt }: { receipt: OrderReceipt }) {
  return (
    <section className="receipt-sheet max-w-sm mx-auto p-0 bg-white border border-brand-200 shadow-2xl overflow-hidden">
      {/* Header */}
      <header className="bg-brand-950 p-6 text-white">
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
        <div className="flex items-center gap-3">
          <span className="text-sm text-brand-300">Receipt no.</span>
          <span className="font-mono text-xs font-medium text-brand-200 uppercase tracking-widest">
            {receipt.receiptNumber}
          </span>
          <span className="bg-brand-700/60 px-2 py-0.5 rounded text-[10px] font-medium text-brand-100 border border-brand-500/40">
            Paid
          </span>
        </div>
      </header>

      {/* Buyer information */}
      <section className="p-4 border-b border-brand-200 bg-cream/60">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          Buyer
        </h2>
        <dl className="grid gap-1.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Name</dt>
            <dd className="font-medium text-ink">{receipt.buyer.name}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Email</dt>
            <dd className="font-medium text-ink break-all">{receipt.buyer.email}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Phone</dt>
            <dd className="font-medium text-ink">{receipt.buyer.phone}</dd>
          </div>
        </dl>
      </section>

      {/* Order information */}
      <section className="p-4 border-b border-brand-200">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          Order
        </h2>
        <dl className="grid gap-1.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Order ID</dt>
            <dd className="font-mono text-xs font-medium text-ink">
              {receipt.orderId}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Order date</dt>
            <dd className="font-medium text-ink">{formatDateTime(receipt.orderDate)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Payment date</dt>
            <dd className="font-medium text-ink">{formatDateTime(receipt.paymentDate)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Payment method</dt>
            <dd className="font-medium text-ink">{receipt.paymentMethod}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Transaction ID</dt>
            <dd className="font-mono text-xs font-medium text-ink break-all">
              {receipt.transactionId}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Farm</dt>
            <dd className="font-medium text-ink">{receipt.farmName}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Harvest</dt>
            <dd className="font-medium text-ink">{receipt.batchTitle}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Status</dt>
            <dd className="font-medium text-brand-900">
              {receipt.orderStatus.charAt(0).toUpperCase() + receipt.orderStatus.slice(1)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Items table */}
      <section className="p-4 border-b border-brand-200">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          Items
        </h2>
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-muted-foreground border-b border-brand-200">
              <th className="text-left pb-1.5 font-medium">Product</th>
              <th className="text-right pb-1.5 font-medium">Quantity</th>
              <th className="text-right pb-1.5 font-medium">Unit price</th>
              <th className="text-right pb-1.5 font-medium">Subtotal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-200">
            {receipt.items.map((item) => (
              <tr key={item.productName}>
                <td className="pb-2 text-ink">{item.productName}</td>
                <td className="pb-2 text-right text-muted-foreground tabular-nums">
                  {item.quantity} {item.unit}
                </td>
                <td className="pb-2 text-right text-muted-foreground tabular-nums">
                  {formatBdt(item.unitPrice)}
                </td>
                <td className="pb-2 text-right font-medium text-ink tabular-nums">
                  {formatBdt(item.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Payment summary */}
      <section className="p-4 border-t border-brand-200 bg-brand-50">
        <h2 className="font-display text-xs font-semibold text-brand-900 uppercase tracking-wider mb-3">
          Payment summary
        </h2>
        <dl className="grid gap-1.5 text-sm">
          <div className="flex justify-between gap-4 border-b border-brand-200 pb-1.5 last:border-0">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="text-right font-medium text-ink tabular-nums">{formatBdt(receipt.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-brand-200 pb-1.5 last:border-0">
            <dt className="text-muted-foreground">Delivery charge</dt>
            <dd className="text-right font-medium text-ink tabular-nums">{formatBdt(receipt.deliveryCharge)}</dd>
          </div>
          <div className="flex justify-between gap-4 pt-1.5 border-t border-brand-200 first:border-0">
            <dt className="font-display text-sm font-bold text-brand-900">Total paid</dt>
            <dd className="text-right font-display text-sm font-bold text-brand-900 tabular-nums">
              {formatBdt(receipt.totalAmount)}
            </dd>
          </div>
          <div className="flex justify-between gap-4 text-[11px] text-muted-foreground mt-2">
            <dt>Currency</dt>
            <dd className="text-right">{receipt.currency}</dd>
          </div>
        </dl>
      </section>

      {/* Footer */}
      <footer className="p-4 text-center border-t border-brand-200 bg-cream/60">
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
