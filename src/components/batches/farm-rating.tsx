import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function FarmRating({
  averageRating = 0,
  totalReviews = 0,
  className,
}: {
  averageRating?: number;
  totalReviews?: number;
  className?: string;
}) {
  if (totalReviews === 0) {
    return (
      <p className={cn("min-h-5 text-xs text-muted-foreground", className)}>
        No reviews yet
      </p>
    );
  }

  return (
    <p
      role="img"
      aria-label={`Farm rating ${averageRating.toFixed(1)} out of 5 from ${totalReviews} ${totalReviews === 1 ? "review" : "reviews"}`}
      className={cn(
        "flex min-h-5 items-center gap-1 text-xs text-muted-foreground",
        className,
      )}
    >
      <Star
        aria-hidden
        className="size-3.5 fill-brand-700 text-brand-700"
        strokeWidth={1.8}
      />
      <span className="font-semibold text-brand-900">
        {averageRating.toFixed(1)}
      </span>
      <span>
        ({totalReviews} {totalReviews === 1 ? "review" : "reviews"})
      </span>
    </p>
  );
}
