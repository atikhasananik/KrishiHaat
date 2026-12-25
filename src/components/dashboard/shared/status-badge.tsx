import { Badge } from "@/components/ui/badge";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

/**
 * One status map everywhere (DESIGN-DIRECTION §2): colour is always
 * paired with the text label, never carries meaning alone.
 */
const STATUS_STYLES: Record<string, string> = {
  // Positive / settled
  open: "bg-brand-100 text-brand-900",
  confirmed: "bg-brand-100 text-brand-900",
  paid: "bg-brand-100 text-brand-900",
  delivered: "bg-brand-100 text-brand-900",
  valid: "bg-brand-100 text-brand-900",
  validated: "bg-brand-100 text-brand-900",
  active: "bg-brand-100 text-brand-900",
  verified: "bg-brand-100 text-brand-900",
  // Waiting
  pending: "bg-warning-soft text-warning",
  unpaid: "bg-warning-soft text-warning",
  // In transit
  dispatched: "bg-info-soft text-info",
  // Terminal failure
  cancelled: "bg-destructive-soft text-destructive",
  failed: "bg-destructive-soft text-destructive",
  inactive: "bg-destructive-soft text-destructive",
  unverified: "bg-warning-soft text-warning",
  // Distinct refund state (never confused with failed)
  refund_pending: "bg-refund-soft text-refund",
};

const STATUS_KEYS: Record<string, string> = {
  open: "open",
  sold_out: "soldOut",
  confirmed: "confirmed",
  paid: "paid",
  delivered: "delivered",
  valid: "valid",
  validated: "validated",
  active: "active",
  verified: "verified",
  pending: "pending",
  unpaid: "unpaid",
  dispatched: "dispatched",
  cancelled: "cancelled",
  failed: "failed",
  inactive: "inactive",
  unverified: "unverified",
  refund_pending: "refundPending",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status.toLowerCase();
  const t = useTranslations("common");
  return (
    <Badge
      variant="secondary"
      className={cn(
        "h-5 rounded-md px-2 font-medium whitespace-nowrap",
        STATUS_STYLES[key] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {STATUS_KEYS[key] ? t(STATUS_KEYS[key]) : status.replace(/_/g, " ")}
    </Badge>
  );
}
