import { Badge } from "@/components/ui/badge";
import { humanizeStatus } from "@/lib/dashboard/format";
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

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const key = status.toLowerCase();
  return (
    <Badge
      variant="secondary"
      className={cn(
        "h-5 rounded-md px-2 font-medium whitespace-nowrap",
        STATUS_STYLES[key] ?? "bg-muted text-muted-foreground",
        className,
      )}
    >
      {humanizeStatus(status)}
    </Badge>
  );
}
