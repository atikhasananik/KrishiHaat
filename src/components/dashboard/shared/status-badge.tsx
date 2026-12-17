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
  pending: "bg-sand text-[#7a5a00]",
  unpaid: "bg-sand text-[#7a5a00]",
  // In transit
  dispatched: "bg-[#e3ecfa] text-[#1d4e89]",
  // Terminal failure
  cancelled: "bg-[#fdecea] text-[#b3261e]",
  failed: "bg-[#fdecea] text-[#b3261e]",
  inactive: "bg-[#fdecea] text-[#b3261e]",
  unverified: "bg-sand text-[#7a5a00]",
  // Distinct refund state (never confused with failed)
  refund_pending: "bg-[#f0e5fa] text-[#5b21b6]",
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
