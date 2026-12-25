"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  ImageOff,
  Loader2,
  RefreshCw,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BatchCard } from "@/components/batches/batch-card";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { StatusBadge } from "@/components/dashboard/shared/status-badge";
import { useWishlist } from "@/hooks/use-wishlist";
import { useSession } from "@/lib/auth/auth-client";
import {
  ApiError,
  listWishlist,
  type WishlistEntry,
} from "@/lib/api";

const PAGE_SIZE = 50;

/** Load every saved entry (lists are small; pages are walked once). */
async function fetchAllEntries(): Promise<WishlistEntry[]> {
  const entries: WishlistEntry[] = [];
  let page = 1;
  let total = Number.POSITIVE_INFINITY;
  while (entries.length < total) {
    const result = await listWishlist(page, PAGE_SIZE);
    total = result.total;
    entries.push(...result.wishlist);
    if (!result.hasNextPage) break;
    page += 1;
  }
  return entries;
}

export default function WishlistPage() {
  const [entries, setEntries] = useState<WishlistEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const { data: session, isPending } = useSession();
  const { savedIds, loaded, remove } = useWishlist();

  useEffect(() => {
    if (isPending || !session) return;
    let cancelled = false;
    fetchAllEntries()
      .then((data) => {
        if (!cancelled) {
          setEntries(data);
          setError(null);
        }
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setError(
            loadError instanceof ApiError
              ? loadError.message
              : "Could not load your wishlist.",
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey, isPending, session?.user.id, session]);

  const loading = entries === null && !error;

  // Once the shared store has loaded, removals made anywhere (card
  // heart, this page) drop the entry here immediately.
  const visible =
    entries === null
      ? null
      : loaded
        ? entries.filter((entry) => savedIds.has(entry.batchId))
        : entries;

  const handleRemove = async (entry: WishlistEntry) => {
    if (removingId) return;
    setRemovingId(entry.batchId);
    try {
      await remove(entry.batchId);
      toast.success("Removed from your wishlist.");
    } catch (removeError) {
      toast.error(
        removeError instanceof ApiError
          ? removeError.message
          : "Could not remove it. Try again.",
      );
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title="Wishlist"
        description="Harvests you saved for later, with their live availability."
        actions={
          <Button render={<Link href="/batches" />} className="h-9 gap-1.5 text-[13px]">
            Explore harvests
            <ArrowRight aria-hidden className="size-3.5" />
          </Button>
        }
      />

      <div className="mt-6">
        {loading ? (
          <div
            aria-busy="true"
            aria-label="Loading wishlist"
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {[0, 1, 2].map((row) => (
              <div
                key={row}
                className="overflow-hidden rounded-2xl border border-line bg-card"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-2.5 p-5">
                  <Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-9 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center rounded-2xl border border-line bg-card px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive-soft">
              <TriangleAlert aria-hidden className="size-5 text-destructive" strokeWidth={1.7} />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              Wishlist didn&rsquo;t load
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button
              variant="outline"
              onClick={() => setReloadKey((key) => key + 1)}
              className="mt-5 h-9 gap-1.5 text-[13px]"
            >
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : visible && visible.length === 0 ? (
          <div className="rounded-2xl border border-line bg-card">
            <EmptyState
              icon={Heart}
              title="No saved harvests yet"
              description="Tap the heart on any harvest to save it here and keep track of fresh produce you want to pre-order later."
              action={
                <Button render={<Link href="/batches" />} className="h-9 gap-1.5 text-[13px]">
                  Explore harvest batches
                  <ArrowRight aria-hidden className="size-3.5" />
                </Button>
              }
            />
          </div>
        ) : visible ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((entry) => (
              <li key={entry._id} className="min-w-0">
                {entry.batch ? (
                  <div className="relative">
                    {entry.batch.status !== "open" && !entry.batch.soldOut ? (
                      <StatusBadge
                        status={entry.batch.status}
                        className="absolute -top-2.5 left-4 z-10 shadow-sm"
                      />
                    ) : null}
                    <BatchCard batch={entry.batch} />
                  </div>
                ) : (
                  <div className="flex h-full flex-col items-center rounded-2xl border border-dashed border-line bg-card px-5 py-10 text-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-sand">
                      <ImageOff aria-hidden className="size-5 text-muted-foreground" strokeWidth={1.7} />
                    </span>
                    <p className="mt-3 text-sm font-semibold text-ink">
                      Harvest unavailable
                    </p>
                    <p className="mt-1 max-w-56 text-xs text-muted-foreground">
                      This saved harvest is no longer listed.
                    </p>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
