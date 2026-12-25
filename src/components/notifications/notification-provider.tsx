"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ApiError,
  deleteNotification,
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type Notification,
} from "@/lib/api";
import { useSession } from "@/lib/auth/auth-client";

const POLL_INTERVAL_MS = 10_000;
const PAGE_SIZE = 20;

export interface NotificationsState {
  /** Latest notifications (newest first), or null before the first fetch. */
  items: Notification[] | null;
  unreadCount: number;
  loading: boolean;
  error: string | null;
  /** Refetch the latest list + count now (silent on failure). */
  refresh: () => Promise<void>;
  markRead: (notification: Notification) => Promise<void>;
  markAllRead: () => Promise<void>;
  remove: (notification: Notification) => Promise<void>;
}

const LOGGED_OUT_VALUE: NotificationsState = {
  items: null,
  unreadCount: 0,
  loading: false,
  error: null,
  refresh: async () => {},
  markRead: async () => {},
  markAllRead: async () => {},
  remove: async () => {},
};

export const NotificationContext =
  createContext<NotificationsState>(LOGGED_OUT_VALUE);

/**
 * Mounts the single shared notification store + polling loop for the
 * whole app (navbar bell, dropdown, and the future notifications page
 * all read from here, so they can never diverge or double-poll).
 *
 * The store is keyed by user ID: it renders nothing fetch-capable for
 * visitors, and signing out (or switching accounts) unmounts the inner
 * store — stopping polling and discarding state — so no late response
 * can surface another user's data.
 */
export function NotificationProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const userId = session?.user?.id;

  if (isPending || !userId) {
    return (
      <NotificationContext.Provider value={LOGGED_OUT_VALUE}>
        {children}
      </NotificationContext.Provider>
    );
  }
  return <NotificationStore key={userId}>{children}</NotificationStore>;
}

function NotificationStore({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Notification[] | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inFlightRef = useRef(false);
  const hasLoadedRef = useRef(false);

  /**
   * One lightweight request refreshes list + unread count together
   * (the list envelope carries unreadCount). Failures are silent after
   * the first successful load so background polling never toasts or
   * blanks existing content; the error surfaces only when there is
   * nothing to show yet.
   */
  const fetchLatest = useCallback(async () => {
    if (inFlightRef.current) return; // prevent overlapping polls
    inFlightRef.current = true;
    if (!hasLoadedRef.current) setLoading(true);
    try {
      const page = await listNotifications("all", 1, PAGE_SIZE);
      hasLoadedRef.current = true;
      setItems(page.notifications);
      setUnreadCount(page.unreadCount);
      setError(null);
    } catch (fetchError) {
      if (!hasLoadedRef.current) {
        setError(
          fetchError instanceof ApiError
            ? fetchError.message
            : "Could not load notifications.",
        );
      }
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, []);

  // Poll every 10s while visible, refetch immediately on tab focus /
  // visibility return. Fetching lives in timer/listener callbacks
  // (never synchronous in the effect body). Cleanup stops everything.
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible") void fetchLatest();
    };
    const initial = setTimeout(tick, 0);
    const interval = setInterval(tick, POLL_INTERVAL_MS);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void fetchLatest();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("focus", tick);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("focus", tick);
    };
  }, [fetchLatest]);

  const refresh = useCallback(async () => {
    // Manual refresh (dropdown open, retry, post-mutation resync) must
    // not be skipped because a poll happens to be in flight.
    inFlightRef.current = false;
    await fetchLatest();
  }, [fetchLatest]);

  /** Optimistic mark-as-read; a failed write re-syncs from the server. */
  const markRead = useCallback(
    async (notification: Notification) => {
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
      try {
        await markNotificationRead(notification._id);
      } catch {
        await refresh();
      }
    },
    [refresh],
  );

  const markAllRead = useCallback(async () => {
    setItems((current) =>
      current ? current.map((item) => ({ ...item, isRead: true })) : current,
    );
    setUnreadCount(0);
    try {
      await markAllNotificationsRead();
    } catch {
      await refresh();
    }
  }, [refresh]);

  /** Optimistic delete; a failed write re-syncs from the server. */
  const remove = useCallback(
    async (notification: Notification) => {
      setItems((current) =>
        current ? current.filter((item) => item._id !== notification._id) : current,
      );
      if (!notification.isRead) {
        setUnreadCount((count) => Math.max(0, count - 1));
      }
      try {
        await deleteNotification(notification._id);
      } catch {
        await refresh();
      }
    },
    [refresh],
  );

  return (
    <NotificationContext.Provider
      value={{ items, unreadCount, loading, error, refresh, markRead, markAllRead, remove }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
