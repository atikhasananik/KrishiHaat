import type { ReactNode } from "react";

/** Hairline-divided label/value rows used by account and profile cards. */
export function DetailList({
  items,
  className,
}: {
  items: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={className}>
      {items.map((item) => (
        <div
          key={item.label}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line py-3 last:border-b-0"
        >
          <dt className="text-xs font-medium text-muted-foreground">
            {item.label}
          </dt>
          <dd className="min-w-0 text-right text-sm font-medium break-words text-ink">
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
