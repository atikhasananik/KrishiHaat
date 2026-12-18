import type { LucideIcon } from "lucide-react";
import { CircleDashed } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Empty states are an invitation to act (DESIGN-DIRECTION §17):
 * line icon in a brand-100 circle, one plain statement, one action.
 * Never error styling for mere emptiness.
 */
export function EmptyState({
  icon: Icon = CircleDashed,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-12 text-center",
        className,
      )}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-brand-100">
        <Icon aria-hidden className="size-5 text-brand-900" strokeWidth={1.7} />
      </span>
      <h3 className="font-display mt-4 text-base font-semibold text-brand-900">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
