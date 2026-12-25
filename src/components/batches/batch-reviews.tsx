"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { BadgeCheck, Loader2, RefreshCw, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { listBatchReviews, type Review, type ReviewPage } from "@/lib/api";
import { formatDate } from "@/lib/dashboard/format";
import { INTL_LOCALES } from "@/i18n/config";

export function BatchReviews({
  batchId,
  totalReviews,
}: {
  batchId: string;
  totalReviews: number;
}) {
  const t = useTranslations("batches");
  const locale = useLocale();
  const dateLocale = INTL_LOCALES[locale === "bn" ? "bn" : "en"].date;
  const [page, setPage] = useState<ReviewPage | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loadedBatchId, setLoadedBatchId] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState<{
    batchId: string;
    message: string;
  } | null>(null);
  const [moreError, setMoreError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const loading =
    totalReviews > 0 &&
    loadedBatchId !== batchId &&
    loadError?.batchId !== batchId;
  const error = loadError?.batchId === batchId ? loadError.message : null;

  useEffect(() => {
    if (totalReviews === 0) return;

    let cancelled = false;
    void listBatchReviews(batchId)
      .then((result) => {
        if (cancelled) return;
        setPage(result);
        setReviews(result.reviews);
        setLoadedBatchId(batchId);
        setLoadError(null);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadedBatchId(batchId);
          setLoadError({
            batchId,
            message: t("couldNotLoadReviews"),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [batchId, retryKey, t, totalReviews]);

  const loadMore = async () => {
    if (!page?.hasNextPage || loadingMore) return;
    setLoadingMore(true);
    setMoreError(null);
    try {
      const nextPage = await listBatchReviews(
        batchId,
        page.page + 1,
        page.limit,
      );
      setPage(nextPage);
      setReviews((current) => [...current, ...nextPage.reviews]);
    } catch {
      setMoreError(t("couldNotLoadMoreReviews"));
    } finally {
      setLoadingMore(false);
    }
  };

  return (
    <section
      aria-labelledby="batch-reviews-heading"
      className="mt-12 border-t border-line pt-8"
    >
      <h2
        id="batch-reviews-heading"
        className="font-display text-xl font-semibold text-brand-900"
      >
        {t("buyerReviews")}
      </h2>
      {totalReviews === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          {t("noReviewsDescription")}
        </p>
      ) : loading ? (
        <div
          aria-busy="true"
          aria-label={t("loadingReviews")}
          className="mt-4 max-w-3xl space-y-4"
        >
          {[0, 1, 2].map((item) => (
            <div key={item} className="space-y-2 border-b border-line pb-4">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-3/4" />
            </div>
          ))}
        </div>
      ) : error && reviews.length === 0 ? (
        <div className="mt-4 flex max-w-xl flex-wrap items-center gap-3">
          <p role="alert" className="text-sm text-danger-700">
            {error}
          </p>
          <Button
            variant="outline"
            className="h-8 gap-1.5 text-xs"
            onClick={() => {
              setLoadedBatchId(null);
              setLoadError(null);
              setRetryKey((key) => key + 1);
            }}
          >
            <RefreshCw aria-hidden className="size-3.5" />
            {t("tryAgain")}
          </Button>
        </div>
      ) : (
        <div className="mt-4 max-w-3xl">
          <ul className="divide-y divide-line">
            {reviews.map((review) => (
              <li key={review._id} className="py-4 first:pt-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span
                    role="img"
                    aria-label={t("ratingOutOf", { rating: review.rating })}
                    className="inline-flex items-center gap-0.5 text-brand-700"
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        aria-hidden
                        className={`size-3.5 ${index < review.rating ? "fill-brand-700" : "fill-transparent"}`}
                        strokeWidth={1.8}
                      />
                    ))}
                  </span>
                  <span className="text-sm font-medium text-ink">
                    {review.reviewerDisplayName}
                  </span>
                  <time
                    dateTime={review.createdAt}
                    className="text-xs text-muted-foreground"
                  >
                    {formatDate(review.createdAt, dateLocale)}
                  </time>
                  {review.verifiedPurchase ? (
                    <span className="inline-flex items-center gap-1 text-xs text-brand-700">
                      <BadgeCheck aria-hidden className="size-3.5" />
                      {t("verifiedPurchase")}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-ink">
                  {review.comment}
                </p>
              </li>
            ))}
          </ul>

          {moreError ? (
            <p role="alert" className="mt-3 text-sm text-danger-700">
              {moreError}
            </p>
          ) : null}
          {page?.hasNextPage ? (
            <Button
              variant="outline"
              className="mt-4 h-9 gap-1.5 text-[13px]"
              disabled={loadingMore}
              onClick={() => void loadMore()}
            >
              {loadingMore ? (
                <Loader2
                  aria-hidden
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
              ) : null}
              {t("loadMoreReviews")}
            </Button>
          ) : null}
        </div>
      )}
    </section>
  );
}
