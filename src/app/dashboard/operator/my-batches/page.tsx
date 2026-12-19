"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Plus, RefreshCw, Search, ShieldAlert, Sprout, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { BatchesTable } from "@/components/dashboard/operator/my-batches/batches-table";
import {
  CancelBatchDialog,
  DeleteBatchDialog,
  EditBatchDialog,
} from "@/components/dashboard/operator/my-batches/batch-dialogs";
import { useSession } from "@/lib/auth/auth-client";
import {
  ApiError,
  CROP_CATEGORIES,
  deleteBatch,
  listMyBatches,
  transitionBatchStatus,
  type Batch,
  type BatchPage,
  type BatchStatus,
  type CropCategory,
} from "@/lib/api";

const DEFAULT_LIMIT = 9;
const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest first" },
  { value: "createdAt:asc", label: "Oldest first" },
  { value: "harvestDate:asc", label: "Harvest soonest" },
  { value: "pricePerKg:asc", label: "Price: low to high" },
  { value: "pricePerKg:desc", label: "Price: high to low" },
  { value: "title:asc", label: "Name: A to Z" },
] as const;

function messageFor(error: unknown, fallback: string) {
  return error instanceof ApiError ? error.message : fallback;
}

export default function OperatorHarvestsPage() {
  const { data: session } = useSession();
  const verified = !!session?.user.isVerified;
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "";
  const category = searchParams.get("category") ?? "";
  const sortByParam = searchParams.get("sortBy") ?? "createdAt";
  const sortOrderParam = searchParams.get("sortOrder") ?? "desc";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(
    60,
    Math.max(1, Number(searchParams.get("limit")) || DEFAULT_LIMIT),
  );
  const sortValue = `${sortByParam}:${sortOrderParam}`;
  const validSortValue = SORT_OPTIONS.some((option) => option.value === sortValue)
    ? sortValue
    : "createdAt:desc";

  const [searchInput, setSearchInput] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setSearchInput(search);
  }

  const [data, setData] = useState<BatchPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editing, setEditing] = useState<Batch | null>(null);
  const [deleting, setDeleting] = useState<Batch | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [cancelling, setCancelling] = useState<Batch | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);

  const fetchKey = `${searchParams.toString()}#${reloadKey}`;
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const loading = loadedKey !== fetchKey;

  const updateParams = useCallback(
    (
      changes: Record<string, string | null>,
      mode: "push" | "replace" = "push",
    ) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      }
      if (next.get("page") === "1") next.delete("page");
      if (next.get("limit") === String(DEFAULT_LIMIT)) next.delete("limit");
      if (
        next.get("sortBy") === "createdAt" &&
        next.get("sortOrder") === "desc"
      ) {
        next.delete("sortBy");
        next.delete("sortOrder");
      }

      const query = next.toString();
      const url = query ? `${pathname}?${query}` : pathname;
      const current = searchParams.toString();
      if (url === (current ? `${pathname}?${current}` : pathname)) return;
      if (mode === "replace") router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => {
      updateParams({ search: trimmed || null, page: null }, "replace");
    }, 350);
    return () => clearTimeout(timer);
    // The URL callback includes the canonical filter values.
  }, [searchInput, search, updateParams]);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    (async () => {
      try {
        const result = await listMyBatches({
          search: search || undefined,
          status: status ? (status as BatchStatus) : undefined,
          category: (category || undefined) as CropCategory | undefined,
          page,
          limit,
          sortBy: sortByParam as "createdAt" | "harvestDate" | "pricePerKg" | "title",
          sortOrder: sortOrderParam === "asc" ? "asc" : "desc",
        });
        if (!cancelled) {
          setData(result);
          setError(null);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(messageFor(loadError, "Could not load your harvests."));
        }
      } finally {
        if (!cancelled) setLoadedKey(fetchKey);
      }
    })();
    return () => {
      cancelled = true;
    };
    // fetchKey includes every URL/filter state and manual reload.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchKey]);

  const refresh = () => setReloadKey((key) => key + 1);

  const clearAll = () => {
    router.push(pathname, { scroll: false });
  };

  const retry = () => {
    setError(null);
    setReloadKey((key) => key + 1);
  };

  const hasFilters = !!(search || status || category);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await deleteBatch(deleting._id);
      toast.success("Harvest deleted");
      setDeleting(null);
      refresh();
    } catch (deleteError) {
      toast.error(messageFor(deleteError, "Could not delete the harvest."));
    } finally {
      setDeleteBusy(false);
    }
  };

  const applyStatus = async (batch: Batch, status: BatchStatus) => {
    try {
      await transitionBatchStatus(batch._id, status);
      toast.success(
        status === "dispatched"
          ? "Marked as dispatched"
          : status === "delivered"
            ? "Marked as delivered"
            : "Harvest cancelled",
      );
      refresh();
    } catch (statusError) {
      toast.error(messageFor(statusError, "Could not update the harvest."));
    }
  };

  const confirmCancel = async () => {
    if (!cancelling) return;
    setCancelBusy(true);
    try {
      await transitionBatchStatus(cancelling._id, "cancelled");
      toast.success("Harvest cancelled");
      setCancelling(null);
      refresh();
    } catch (cancelError) {
      toast.error(messageFor(cancelError, "Could not cancel the harvest."));
    } finally {
      setCancelBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl">
      <DashboardPageHeader
        title="My harvests"
        description="Every harvest you have published, with its live stock and pre-orders."
        actions={
          verified ? (
            <Button render={<Link href="/dashboard/operator/add-batch" />} className="h-9 gap-1.5 text-[13px]">
              <Plus aria-hidden className="size-3.5" />
              Add harvest
            </Button>
          ) : (
            <Button disabled title="Available after verification" className="h-9 gap-1.5 text-[13px]">
              <Plus aria-hidden className="size-3.5" />
              Add harvest
            </Button>
          )
        }
      />

      {!verified ? (
        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-harvest/35 bg-harvest/10 px-4 py-3.5 text-sm text-[#5c4700]">
          <ShieldAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <p className="leading-relaxed">
            <span className="font-semibold">Verification pending.</span> An
            admin reviews farmer accounts before harvests can be published.
          </p>
        </div>
      ) : null}

      <div className="mt-6 space-y-3 rounded-2xl border border-line bg-white p-3 md:p-4">
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search harvest or crop"
            aria-label="Search your harvests"
            className="h-10 rounded-lg border-line bg-white pl-9 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={status || "all"}
            onValueChange={(value) =>
              updateParams({
                status: !value || value === "all" ? null : value,
                page: null,
              })
            }
          >
            <SelectTrigger className="h-9 w-36 bg-white" aria-label="Filter by status">
              <SelectValue placeholder="All statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["open", "dispatched", "delivered", "cancelled"].map((option) => (
                <SelectItem key={option} value={option}>
                  {option[0].toUpperCase() + option.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={category || "all"}
            onValueChange={(value) =>
              updateParams({
                category: !value || value === "all" ? null : value,
                page: null,
              })
            }
          >
            <SelectTrigger className="h-9 w-40 bg-white" aria-label="Filter by category">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {CROP_CATEGORIES.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={validSortValue}
            onValueChange={(value) => {
              const [nextSortBy, nextSortOrder] = (value ?? "createdAt:desc").split(":");
              updateParams({
                sortBy: nextSortBy === "createdAt" ? null : nextSortBy,
                sortOrder:
                  nextSortBy === "createdAt" && nextSortOrder === "desc"
                    ? null
                    : nextSortOrder,
                page: null,
              });
            }}
          >
            <SelectTrigger className="h-9 w-44 bg-white" aria-label="Sort harvests">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasFilters ? (
            <Button
              variant="ghost"
              onClick={clearAll}
              className="h-9 px-2 text-[13px] text-muted-foreground"
            >
              Clear filters
            </Button>
          ) : null}

          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
            {loading ? "Loading…" : data ? `${data.total} harvests` : ""}
          </span>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
        {loading ? (
          <div aria-busy="true" aria-label="Loading harvests" className="p-4 md:p-5">
            <div className="grid gap-3 md:hidden" aria-hidden="true">
              {[0, 1, 2].map((row) => (
                <div key={row} className="space-y-2.5 rounded-xl border border-line p-3">
                  <Skeleton className="h-3.5 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))}
            </div>
            <div className="hidden space-y-3 md:block">
            {[0, 1, 2].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-48 max-w-full" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="hidden h-2 w-28 rounded-full sm:block" />
              </div>
            ))}
            </div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-[#fdecea]">
              <TriangleAlert aria-hidden className="size-5 text-[#b3261e]" strokeWidth={1.7} />
            </span>
            <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
              Your harvests didn&rsquo;t load
            </h2>
            <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{error}</p>
            <Button variant="outline" onClick={retry} className="mt-5 h-9 gap-1.5 text-[13px]">
              <RefreshCw aria-hidden className="size-3.5" />
              Try again
            </Button>
          </div>
        ) : data && data.batches.length === 0 ? (
          <EmptyState
            icon={Sprout}
            title={
              hasFilters
                ? "No harvests match"
                : verified
                  ? "No harvests published yet"
                  : "Publishing unlocks after verification"
            }
            description={
              hasFilters
                ? "Try clearing the search or choosing a different status or category."
                : verified
                  ? "Publish an upcoming harvest with its crop, date, price and quantity so buyers can pre-order."
                  : "Once an admin verifies your farm account, your first harvest can go live."
            }
            action={
              hasFilters ? (
                <Button variant="outline" onClick={clearAll} className="h-9 text-[13px]">
                  Clear filters
                </Button>
              ) : verified ? (
                <Button render={<Link href="/dashboard/operator/add-batch" />} className="h-9 gap-1.5 text-[13px]">
                  <Plus aria-hidden className="size-3.5" />
                  Add harvest
                </Button>
              ) : undefined
            }
          />
        ) : data ? (
          <>
            <BatchesTable
              batches={data.batches}
              onEdit={setEditing}
              onCancel={setCancelling}
              onDelete={setDeleting}
              onStatusChange={applyStatus}
            />
            {data.totalPages > 1 ? (
              <nav
                aria-label="Harvest pages"
                className="flex items-center justify-center gap-3 border-t border-line px-4 py-3"
              >
                <Button
                  variant="outline"
                  disabled={!data.hasPrevPage}
                  onClick={() =>
                    updateParams({ page: String(Math.max(1, data.page - 1)) })
                  }
                  className="h-9 text-[13px]"
                >
                  Previous
                </Button>
                <span className="text-xs text-muted-foreground tabular-nums">
                  Page {data.page} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  disabled={!data.hasNextPage}
                  onClick={() =>
                    updateParams({ page: String(data.page + 1) })
                  }
                  className="h-9 text-[13px]"
                >
                  Next
                </Button>
              </nav>
            ) : null}
          </>
        ) : null}
      </div>

      <EditBatchDialog
        batch={editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          refresh();
        }}
      />

      <DeleteBatchDialog
        batch={deleting}
        busy={deleteBusy}
        onClose={() => setDeleting(null)}
        onConfirm={() => void confirmDelete()}
      />

      <CancelBatchDialog
        batch={cancelling}
        busy={cancelBusy}
        onClose={() => setCancelling(null)}
        onConfirm={() => void confirmCancel()}
      />
    </div>
  );
}
