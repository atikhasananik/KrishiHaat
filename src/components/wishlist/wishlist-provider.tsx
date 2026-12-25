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
  listWishlist,
  removeFromWishlist,
  saveToWishlist,
} from "@/lib/api";
import { useSession } from "@/lib/auth/auth-client";
import { toNavbarUser } from "@/lib/auth/auth-utils";

const PAGE_SIZE = 50;

export interface WishlistState {
  /** Batch IDs the signed-in buyer has saved (empty until loaded). */
  savedIds: ReadonlySet<string>;
  count: number;
  loaded: boolean;
  loading: boolean;
  /** Optimistically toggle; rejects on server failure (state rolled back). */
  toggle: (batchId: string) => Promise<void>;
  /** Optimistically remove a saved batch; rejects on server failure. */
  remove: (batchId: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const EMPTY: WishlistState = {
  savedIds: new Set<string>(),
  count: 0,
  loaded: false,
  loading: false,
  toggle: async () => {},
  remove: async () => {},
  refresh: async () => {},
};

export const WishlistContext = createContext<WishlistState>(EMPTY);

/**
 * Single shared wishlist store for the whole app (batch cards, detail
 * page, sidebar badge, wishlist page all read here, so heart state and
 * count can never diverge). Fetches only for signed-in buyers; the
 * store is keyed by user ID so sign-out/account-switch discards state.
 */
export function WishlistProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending } = useSession();
  const userId =
    session && toNavbarUser(session.user).role === "user"
      ? session.user.id
      : undefined;

  if (isPending || !userId) {
    return (
      <WishlistContext.Provider value={EMPTY}>{children}</WishlistContext.Provider>
    );
  }
  return <WishlistStore key={userId}>{children}</WishlistStore>;
}

function WishlistStore({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<ReadonlySet<string>>(new Set());
  const [count, setCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const inFlightRef = useRef(false);

  const fetchAll = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading(true);
    try {
      // Saved lists are small in practice; page through until the
      // server-reported total is collected so heart state is complete.
      const ids = new Set<string>();
      let page = 1;
      let total = Number.POSITIVE_INFINITY;
      while (ids.size < total) {
        const result = await listWishlist(page, PAGE_SIZE);
        total = result.total;
        for (const entry of result.wishlist) ids.add(entry.batchId);
        if (!result.hasNextPage) break;
        page += 1;
      }
      setSavedIds(ids);
      setCount(total === Number.POSITIVE_INFINITY ? ids.size : total);
      setLoaded(true);
    } catch {
      /* silent: hearts keep last known state; next mount/action retries */
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => void fetchAll(), 0);
    return () => clearTimeout(initial);
  }, [fetchAll]);

  const refresh = useCallback(async () => {
    inFlightRef.current = false;
    await fetchAll();
  }, [fetchAll]);

  const toggle = useCallback(
    async (batchId: string) => {
      const isSaved = savedIds.has(batchId);
      const next = new Set(savedIds);
      if (isSaved) next.delete(batchId);
      else next.add(batchId);
      setSavedIds(next);
      setCount((current) =>
        isSaved ? Math.max(0, current - 1) : current + 1,
      );
      try {
        if (isSaved) await removeFromWishlist(batchId);
        else await saveToWishlist(batchId);
      } catch (error) {
        setSavedIds(savedIds);
        setCount((current) =>
          isSaved ? current + 1 : Math.max(0, current - 1),
        );
        throw error;
      }
    },
    [savedIds],
  );

  const remove = useCallback(
    async (batchId: string) => {
      if (!savedIds.has(batchId)) return;
      const next = new Set(savedIds);
      next.delete(batchId);
      setSavedIds(next);
      setCount((current) => Math.max(0, current - 1));
      try {
        await removeFromWishlist(batchId);
      } catch (error) {
        setSavedIds(savedIds);
        setCount((current) => current + 1);
        throw error;
      }
    },
    [savedIds],
  );

  return (
    <WishlistContext.Provider
      value={{ savedIds, count, loaded, loading, toggle, remove, refresh }}
    >
      {children}
    </WishlistContext.Provider>
  );
}
