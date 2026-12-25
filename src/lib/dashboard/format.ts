/** Shared display formatting for dashboard surfaces. */

/** Initials fallback for avatars ("Md Rahim Uddin" → "MR"). */
export function getInitials(name: string): string {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();
  return initials || "?";
}

/**
 * Locale-aware display formatting (ADR-018). Callers pass
 * INTL_LOCALES[locale] from @/i18n/config; defaults preserve the
 * original English output. Amounts/calculations never change — only
 * grouping, digits script, and date words localize.
 */
export function formatBdt(amount: number, numberLocale = "en-BD"): string {
  const formatted = new Intl.NumberFormat(numberLocale, {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `৳${formatted}`;
}

export function formatKg(kg: number, numberLocale = "en-BD"): string {
  return `${new Intl.NumberFormat(numberLocale).format(kg)} kg`;
}

export function formatDate(
  value: string | Date | null | undefined,
  dateLocale = "en-GB",
): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(dateLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(
  value: string | Date | null | undefined,
  dateLocale = "en-GB",
): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(dateLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/** First name for greetings; falls back to a neutral word. */
export function firstName(name?: string | null): string {
  return name?.trim().split(/\s+/)[0] || "there";
}

/** "refund_pending" → "Refund pending". */
export function humanizeStatus(status: string): string {
  const words = status.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
