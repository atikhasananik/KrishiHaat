"use client";

import { useCallback, useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ApiError,
  getUnreadNotificationCount,
  listNotifications,
  markNotificationRead,
  type Notification,
} from "@/lib/api";
import { useSession } from "@/lib/auth/auth-client";
import { NotificationBadge } from "./notification-badge";
import { NotificationDropdown } from "./notification-dropdown";

const POLL_INTERVAL_MS = 60_000;
const DROPDOWN_PAGE_SIZE = 10;

/**
 * Navbar/dashboard notification bell: unread-count polling (one interval
 * per mounted bell, paused while the tab is hidden), a dropdown of the
 * 10 most recent notifications, and optimistic mark-as-read. Renders
 * nothing for visitors or while the session loads.
 *
 * All fetch/UI state lives in the keyed inner component: signing out
 * unmounts it (clearing count, list, and open state) and signing in as a
 * different account mounts a fresh one, so no late response can ever
 * surface another user's data.
 *
 * The Express API is the security boundary: every fetch is scoped to the
 * authenticated recipient server-side regardless of what this component
 * renders.
 */
export function NotificationBell({ viewAllHref }: { viewAllHref?: string }) {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;

  if (isPending || !userId) return null;
  return <NotificationBellForUser key={userId} viewAllHref={viewAllHref} />;
}

function NotificationBellForUser({ viewAllHref }: { viewAllHref?: string }) {
  const [open, setOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [items, setItems] = useState<Notification[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshCount = useCallback(async () => {
    try {
      const result = await getUnreadNotificationCount();
      setUnreadCount(result.unreadCount);
    } catch {
      /* transient failure: the next poll retries silently */
    }
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await listNotifications("all", 1, DROPDOWN_PAGE_SIZE);
      setItems(page.notifications);
      setUnreadCount(page.unreadCount);
    } catch (loadError) {
      setError(
        loadError instanceof ApiError
          ? loadError.message
          : "Could not load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Unread count: fetch on sign-in, then poll once a minute while the
  // tab is visible. Both listeners die with this component on sign-out.
  // Fetching lives in timer/listener callbacks (never synchronous in the
  // effect body), mirroring payment-result.tsx's polling pattern.
  useEffect(() => {
    let cancelled = false;
    const fetchCount = async () => {
      try {
        const result = await getUnreadNotificationCount();
        if (!cancelled) setUnreadCount(result.unreadCount);
      } catch {
        /* transient failure: the next poll retries silently */
      }
    };
    const tick = () => {
      if (document.visibilityState === "visible") void fetchCount();
    };
    const initial = setTimeout(tick, 0);
    const interval = setInterval(tick, POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("focus", tick);
    return () => {
      cancelled = true;
      clearTimeout(initial);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("focus", tick);
    };
  }, []);

  // Fresh list every time the dropdown opens; event-driven, not an effect.
  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen);
      if (nextOpen) void loadList();
    },
    [loadList],
  );

  /** Optimistic mark-as-read; a failed write re-syncs from the server. */
  const handleActivate = useCallback(
    (notification: Notification) => {
      if (notification.isRead) return;
      setItems((current) =>
        current
          ? current.map((item) =>
              item._id === notification._id
                ? { ...item, isRead: true }
                : item,
            )
          : current,
      );
      setUnreadCount((count) => Math.max(0, count - 1));
      markNotificationRead(notification._id).catch(() => {
        void loadList();
        void refreshCount();
      });
    },
    [loadList, refreshCount],
  );

  const label = unreadCount
    ? `Notifications, ${unreadCount} unread`
    : "Notifications";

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
        items={items}
        loading={loading}
        error={error}
        onRetry={() => void loadList()}
        onActivate={handleActivate}
        viewAllHref={viewAllHref}
      />
    </DropdownMenu>
  );
}
