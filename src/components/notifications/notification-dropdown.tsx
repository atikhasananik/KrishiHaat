"use client";

import Link from "next/link";
import { ArrowRight, Inbox, RefreshCw } from "lucide-react";
import type { Notification } from "@/lib/api";
import {
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { NotificationItem } from "./notification-item";

/** Only same-origin relative paths are safe link targets (never //host). */
function isSafeInternalPath(link: string | null): link is string {
  return !!link && link.startsWith("/") && !link.startsWith("//");
}

/**
 * The bell's popup panel: recent notifications with unread treatment,
 * loading/empty/error states, per-item activation (mark read + navigate),
 * and an optional "View all" footer link. Data and polling live in
 * NotificationBell; this component is presentational.
 */
export function NotificationDropdown({
  items,
  loading,
  error,
  onRetry,
  onActivate,
  viewAllHref,
}: {
  items: Notification[] | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onActivate: (notification: Notification) => void;
  viewAllHref?: string;
}) {
  return (
    <DropdownMenuContent
      align="end"
      sideOffset={8}
      className="w-[22rem] max-w-[calc(100vw-2rem)] p-2"
    >
      {/* Base UI's GroupLabel requires a Menu.Group ancestor. */}
      <DropdownMenuGroup>
        <DropdownMenuLabel className="px-2.5 py-1.5 text-sm font-semibold text-ink">
          Notifications
        </DropdownMenuLabel>
      </DropdownMenuGroup>
      <DropdownMenuSeparator className="bg-line" />

      <div className="max-h-[60vh] overflow-y-auto">
        {loading && items === null ? (
          <div className="space-y-2 px-1 py-2" aria-hidden>
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex gap-3 px-1.5 py-1">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2 py-1">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="px-2.5 py-6 text-center">
            <p className="text-sm text-muted-foreground">{error}</p>
            <DropdownMenuItem
              onClick={onRetry}
              className="mt-3 justify-center font-medium text-brand-900"
            >
              <RefreshCw aria-hidden className="size-4" />
              Try again
            </DropdownMenuItem>
          </div>
        ) : !items || items.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-8 text-center">
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-full bg-brand-100"
            >
              <Inbox className="size-5 text-brand-900" strokeWidth={1.7} />
            </span>
            <p className="mt-3 text-sm font-medium text-ink">
              You&apos;re all caught up
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Order, payment, and harvest updates will appear here.
            </p>
          </div>
        ) : (
          <div role="presentation" className="space-y-1">
            {items.map((notification) => {
              const href = isSafeInternalPath(notification.link)
                ? notification.link
                : null;
              return (
                <div key={notification._id}>
                  <DropdownMenuItem
                    render={
                      href ? <Link href={href} /> : <button type="button" />
                    }
                    onClick={() => onActivate(notification)}
                    className="cursor-pointer p-0 focus:bg-accent"
                  >
                    <NotificationItem
                      notification={notification}
                      className="w-full"
                    />
                  </DropdownMenuItem>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {viewAllHref ? (
        <>
          <DropdownMenuSeparator className="bg-line" />
          <DropdownMenuItem
            render={<Link href={viewAllHref} />}
            className="cursor-pointer justify-between px-2.5 py-2 text-sm font-medium text-brand-900"
          >
            View all notifications
            <ArrowRight aria-hidden className="size-4" />
          </DropdownMenuItem>
        </>
      ) : null}
    </DropdownMenuContent>
  );
}
