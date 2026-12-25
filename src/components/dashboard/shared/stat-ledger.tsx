import type { LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

export interface StatLedgerItem {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon?: LucideIcon;
  /** Larger figure for the one headline metric in the strip. */
  emphasis?: boolean;
}

/**
 * The dashboard's signature figure strip: one white surface divided by
 * hairlines instead of four floating identical cards. Columns: 2 on
 * mobile, 4 from md. Every figure must come from real data.
 */
export function StatLedger({
  items,
  className,
  label,
}: {
  items: StatLedgerItem[];
  className?: string;
  label?: string;
}) {
  const t = useTranslations("dashboard");
  return (
    <section
      aria-label={label ?? t("keyFigures")}
      className={cn(
        "overflow-hidden rounded-2xl border border-line bg-card",
        className,
      )}
    >
      <dl className="grid grid-cols-2 gap-px bg-line md:grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-card p-5 md:p-6">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                {Icon ? <Icon aria-hidden className="size-3.5" /> : null}
                {item.label}
              </dt>
              <dd
                className={cn(
                  "font-display mt-2 leading-none font-semibold tracking-[-0.01em] text-brand-900 tabular-nums",
                  item.emphasis ? "text-3xl" : "text-2xl",
                )}
              >
                {item.value}
              </dd>
              {item.hint ? (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                  {item.hint}
                </p>
              ) : null}
            </div>
          );
        })}
      </dl>
    </section>
  );
}
