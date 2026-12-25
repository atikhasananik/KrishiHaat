"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { PackageSearch, RefreshCw, Search, TriangleAlert } from "lucide-react";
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
import { BatchCard } from "@/components/batches/batch-card";
import { EmptyState } from "@/components/dashboard/shared/empty-state";
import { cn } from "@/lib/utils";
import { districtMessageKey, DISTRICTS } from "@/lib/districts";
import {
  browseBatches,
  CROP_CATEGORIES,
  type BatchPage,
  type BrowseParams,
} from "@/lib/api";

const SORTS: { key: string; value: NonNullable<BrowseParams["sort"]> | "latest" }[] = [
  { key: "newestFirst", value: "latest" },
  { key: "priceLowHigh", value: "price-asc" },
  { key: "priceHighLow", value: "price-desc" },
  { key: "harvestSoonest", value: "harvest-asc" },
];

const CATEGORY_KEYS: Record<string, string> = {
  Fruit: "fruit",
  Vegetable: "vegetable",
  "Rice & Grain": "riceGrain",
  Fish: "fish",
  "Honey & Dairy": "honeyDairy",
  Spice: "spice",
};

const DEFAULT_LIMIT = 9;

/**
 * The URL is the single source of truth for every filter: the fetch is
 * keyed on the query string, and controls write back to it (search with
 * a debounce + replace so typing doesn't flood history; discrete filters
 * with push so back/forward restores each state). Defaults are omitted
 * from the URL to keep it readable and shareable.
 */
export function BatchesBrowser() {
  const t = useTranslations("batches");
  const tForms = useTranslations("forms");
  const tCommon = useTranslations("common");
  const tCrops = useTranslations("crops");
  const tDistricts = useTranslations("districts");
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const search = searchParams.get("search") ?? "";
  const category = searchParams.get("category") ?? undefined;
  const district = searchParams.get("district") ?? "";
  const sort = searchParams.get("sort") ?? "latest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const limit = Math.min(
    60,
    Math.max(1, Number(searchParams.get("limit")) || DEFAULT_LIMIT),
  );

  // Local echo for the search input; the URL value wins on navigation.
  // Synced during render (React's "adjust state on prop change" pattern)
  // so back/forward updates the input without an effect.
  const [searchInput, setSearchInput] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setSearchInput(search);
  }

  const [data, setData] = useState<BatchPage | null>(null);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  // Loading is derived: a query state is "loading" until a fetch for
  // exactly that state has finished (no setState inside the effect).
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
      // Keep the URL minimal: defaults never appear.
      if (next.get("page") === "1") next.delete("page");
      if (next.get("sort") === "latest") next.delete("sort");
      if (next.get("limit") === String(DEFAULT_LIMIT)) next.delete("limit");

      const query = next.toString();
      const url = query ? `${pathname}?${query}` : pathname;
      const current = searchParams.toString();
      if (url === (current ? `${pathname}?${current}` : pathname)) return;

      if (mode === "replace") router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  // Debounced search → URL (replace: typing must not spam history).
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === search) return;
    const timer = setTimeout(() => {
      updateParams({ search: trimmed || null, page: null }, "replace");
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  // Fetch keyed on the URL: one request per distinct query state.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await browseBatches({
          search: search || undefined,
          category: category || undefined,
          district: district || undefined,
          sort: sort === "latest" ? undefined : (sort as BrowseParams["sort"]),
          page,
          limit,
        });
        if (!cancelled) {
          setData(result);
          setError(false);
        }
      } catch {
        if (!cancelled) {
          setError(true);
        }
      } finally {
        if (!cancelled) setLoadedKey(fetchKey);
      }
    })();
    return () => {
      cancelled = true;
    };
    // fetchKey covers every URL-driven input; the parsed values below are
    // read from the same query string.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchKey]);

  const clearAll = () => {
    router.push(pathname, { scroll: false });
  };

  const retry = () => {
    setError(false);
    setReloadKey((key) => key + 1);
  };

  const hasFilters = !!(search || category || district);
  const sortValue = SORTS.some((option) => option.value === sort) ? sort : "latest";

  return (
    <div>
      <div className="mt-8 space-y-3">
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={tForms("searchBatches")}
            aria-label={tForms("searchHarvestLabel")}
            className="h-11 rounded-lg border-line bg-card pl-9 text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            aria-pressed={!category}
            onClick={() => updateParams({ category: null, page: null })}
            className={cn(
              "h-8 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none",
              !category
                ? "border-primary bg-primary text-white"
                : "border-line bg-card text-muted-foreground hover:border-brand-700/40 hover:text-brand-900",
            )}
          >
            {tForms("allCrops")}
          </button>
          {CROP_CATEGORIES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={category === option}
              onClick={() =>
                updateParams({
                  category: category === option ? null : option,
                  page: null,
                })
              }
              className={cn(
                "h-8 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none",
                category === option
                  ? "border-primary bg-primary text-white"
                  : "border-line bg-card text-muted-foreground hover:border-brand-700/40 hover:text-brand-900",
              )}
            >
              {tCrops(CATEGORY_KEYS[option])}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={district || "all"}
            onValueChange={(value) =>
              updateParams({
                district: !value || value === "all" ? null : value,
                page: null,
              })
            }
          >
            <SelectTrigger className="h-9 w-44 bg-card" aria-label={tForms("filterByDistrict")}>
              <SelectValue placeholder={tForms("allDistricts")}>
                {district ? tDistricts(districtMessageKey(district)) : tForms("allDistricts")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{tForms("allDistricts")}</SelectItem>
              {DISTRICTS.map((option) => (
                <SelectItem key={option} value={option}>
                  {tDistricts(districtMessageKey(option))}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={sortValue}
            onValueChange={(value) =>
              updateParams({ sort: value === "latest" ? null : value, page: null })
            }
          >
            <SelectTrigger className="h-9 w-44 bg-card" aria-label={tForms("sortHarvests")}>
              <SelectValue>
                {tForms(SORTS.find((option) => option.value === sortValue)?.key ?? "newestFirst")}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORTS.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {tForms(option.key)}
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
              {tCommon("clearFilters")}
            </Button>
          ) : null}

          <span className="ml-auto text-xs text-muted-foreground tabular-nums">
            {loading ? tCommon("loading") : data ? t("resultCount", { count: data.total }) : ""}
          </span>
        </div>
      </div>

      {error ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-line bg-card px-6 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-destructive-soft">
            <TriangleAlert aria-hidden className="size-5 text-destructive" strokeWidth={1.7} />
          </span>
          <h2 className="font-display mt-4 text-base font-semibold text-brand-900">
            {t("harvestsFailed")}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-muted-foreground">{t("couldNotLoad")}</p>
          <Button variant="outline" onClick={retry} className="mt-5 h-9 gap-1.5 text-[13px]">
            <RefreshCw aria-hidden className="size-3.5" />
            {tCommon("tryAgain")}
          </Button>
        </div>
      ) : loading || !data ? (
        <div
          aria-busy="true"
          aria-label={tForms("loadingHarvests")}
          className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div key={item} className="overflow-hidden rounded-2xl border border-line bg-card">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-2 p-5">
                <Skeleton className="h-3 w-24" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-32" />
                <Skeleton className="h-2 w-full rounded-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : data.batches.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-line bg-card">
          <EmptyState
            icon={PackageSearch}
            title={t("noOpenHarvests")}
            description={t("clearSearchHint")}
            action={
              <Button variant="outline" onClick={clearAll} className="h-9 text-[13px]">
                {tCommon("clearFilters")}
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.batches.map((batch) => (
              <BatchCard key={batch._id} batch={batch} />
            ))}
          </div>

          {data.totalPages > 1 ? (
            <nav
              aria-label={t("paginationLabel")}
              className="mt-8 flex items-center justify-center gap-3"
            >
              <Button
                variant="outline"
                disabled={!data.hasPrevPage}
                onClick={() =>
                  updateParams({ page: String(Math.max(1, data.page - 1)) })
                }
                className="h-9 text-[13px]"
              >
                {tCommon("previous")}
              </Button>
              <span className="text-xs text-muted-foreground tabular-nums">
                {tCommon("page", { page: data.page, total: data.totalPages })}
              </span>
              <Button
                variant="outline"
                disabled={!data.hasNextPage}
                onClick={() => updateParams({ page: String(data.page + 1) })}
                className="h-9 text-[13px]"
              >
                {tCommon("next")}
              </Button>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
