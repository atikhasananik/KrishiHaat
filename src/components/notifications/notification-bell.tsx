"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useNotifications } from "@/hooks/use-notifications";
import { useSession } from "@/lib/auth/auth-client";
import { NotificationBadge } from "./notification-badge";
import { NotificationDropdown } from "./notification-dropdown";

const DROPDOWN_PAGE_SIZE = 10;

/**
 * Navbar/dashboard notification bell. All data comes from the shared
 * NotificationProvider store (10s polling + focus/visibility refetch),
 * so the badge and dropdown stay current with the dropdown closed —
 * opening it only triggers an immediate refresh for good measure.
 * Renders nothing for visitors or while the session loads; the
 * provider stops polling on sign-out.
 *
 * The Express API is the security boundary: every fetch is scoped to
 * the authenticated recipient server-side regardless of what this
 * component renders.
 */
export function NotificationBell({ viewAllHref }: { viewAllHref?: string }) {
  const { data: session, isPending } = useSession();
  if (isPending || !session?.user?.id) return null;
  return <NotificationBellInner viewAllHref={viewAllHref} />;
}

function NotificationBellInner({ viewAllHref }: { viewAllHref?: string }) {
  const t = useTranslations("notifications");
  const { items, unreadCount, loading, error, refresh, markRead, markAllRead, remove } =
    useNotifications();
  const [open, setOpen] = useState(false);

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (nextOpen) void refresh();
    },
    [refresh],
  );

  const label = unreadCount
    ? t("unreadCount", { count: unreadCount })
    : t("title");

  return (
    <DropdownMenu open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative size-11 text-ink hover:bg-brand-100/70 hover:text-brand-900"
          />
        }
        aria-label={label}
      >
        <Bell aria-hidden className="size-5" strokeWidth={1.8} />
        <NotificationBadge count={unreadCount} />
      </DropdownMenuTrigger>
      <NotificationDropdown
        items={items ? items.slice(0, DROPDOWN_PAGE_SIZE) : null}
        unreadCount={unreadCount}
        loading={loading}
        error={error}
        onRetry={() => void refresh()}
        onActivate={(notification) => void markRead(notification)}
        onMarkAllRead={() => void markAllRead()}
        onDelete={(notification) => void remove(notification)}
        viewAllHref={viewAllHref}
      />
    </DropdownMenu>
  );
}
