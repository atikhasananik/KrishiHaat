import type { LucideIcon } from "lucide-react";
import {
  BadgeCheck,
  CircleCheck,
  CreditCard,
  Heart,
  PackageCheck,
  ShoppingBag,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import type { Notification, NotificationType } from "@/lib/api";
import { useLocale, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const TYPE_ICON: Record<NotificationType, LucideIcon> = {
  ORDER_PLACED: ShoppingBag,
  ORDER_CONFIRMED: CircleCheck,
  PAYMENT_SUCCESS: CreditCard,
  ORDER_DISPATCHED: Truck,
  ORDER_DELIVERED: PackageCheck,
  REVIEW_RECEIVED: Star,
  BATCH_APPROVED: BadgeCheck,
  BATCH_REJECTED: XCircle,
  WISHLIST_SAVED: Heart,
};

/** "3 minutes ago", "yesterday"… — Intl.RelativeTimeFormat (locale-aware). */
export function formatRelativeTime(value: string, locale = "en"): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 60 * 60 * 24 * 365],
    ["month", 60 * 60 * 24 * 30],
    ["week", 60 * 60 * 24 * 7],
    ["day", 60 * 60 * 24],
    ["hour", 60 * 60],
    ["minute", 60],
  ];
  const formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, unitSeconds] of units) {
    if (Math.abs(seconds) >= unitSeconds) {
      return formatter.format(Math.round(seconds / unitSeconds), unit);
    }
  }
  return locale.startsWith("bn") ? "এখনই" : "just now";
}

/**
 * One notification row: type icon, title, message, relative time, and a
 * restrained unread treatment (soft brand tint + dot, no extra colors).
 */
export function NotificationItem({
  notification,
  className,
}: {
  notification: Notification;
  className?: string;
}) {
  const t = useTranslations("notifications");
  const locale = useLocale();
  const Icon = TYPE_ICON[notification.type];
  const typeKey: Record<NotificationType, string> = {
    ORDER_PLACED: "orderPlaced",
    ORDER_CONFIRMED: "orderConfirmed",
    PAYMENT_SUCCESS: "paymentSuccess",
    ORDER_DISPATCHED: "orderDispatched",
    ORDER_DELIVERED: "orderDelivered",
    REVIEW_RECEIVED: "reviewReceived",
    BATCH_APPROVED: "batchApproved",
    BATCH_REJECTED: "batchRejected",
    WISHLIST_SAVED: "wishlistSaved",
  };
  const translatedTitle = t(`types.${typeKey[notification.type]}.title`);
  const translatedMessage = t(`types.${typeKey[notification.type]}.message`);
  const unread = !notification.isRead;

  return (
    <div
      className={cn(
        "flex gap-3 rounded-lg px-2.5 py-2.5 transition-colors",
        unread && "bg-brand-100/50",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full",
          unread ? "bg-brand-100 text-brand-900" : "bg-sand text-ink/60",
        )}
      >
        <Icon className="size-4" strokeWidth={1.8} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <p
            className={cn(
              "min-w-0 flex-1 truncate text-sm text-ink",
              unread && "font-semibold",
            )}
          >
            {notification.title && translatedTitle ? translatedTitle : notification.title}
          </p>
          <time
            dateTime={notification.createdAt}
            className="shrink-0 text-[11px] text-muted-foreground"
          >
            {formatRelativeTime(notification.createdAt, locale)}
          </time>
        </div>
        <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-muted-foreground">
          {notification.message && translatedMessage ? translatedMessage : notification.message}
        </p>
      </div>
      {unread ? (
        <span
          aria-label={t("unread")}
          className="mt-2 size-2 shrink-0 rounded-full bg-brand-700"
        />
      ) : null}
    </div>
  );
}
