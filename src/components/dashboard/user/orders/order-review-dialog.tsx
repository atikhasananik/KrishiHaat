"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createReview, type Order } from "@/lib/api";

const MIN_COMMENT_LENGTH = 10;
const MAX_COMMENT_LENGTH = 500;

export function OrderReviewDialog({
  order,
  onClose,
  onSubmitted,
}: {
  order: Order | null;
  onClose: () => void;
  onSubmitted: (orderId: string) => void;
}) {
  return (
    <Dialog
      open={order !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {order ? (
        <ReviewDialogForm
          key={order._id}
          order={order}
          onClose={onClose}
          onSubmitted={onSubmitted}
        />
      ) : null}
    </Dialog>
  );
}

function ReviewDialogForm({
  order,
  onClose,
  onSubmitted,
}: {
  order: Order;
  onClose: () => void;
  onSubmitted: (orderId: string) => void;
}) {
  const t = useTranslations("dashboard");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors: Record<string, string> = {};
    const trimmedComment = comment.trim();
    if (rating < 1 || rating > 5) {
      nextErrors.rating = t("chooseRating");
    }
    if (trimmedComment.length < MIN_COMMENT_LENGTH) {
      nextErrors.comment = t("reviewMinCharacters", { count: MIN_COMMENT_LENGTH });
    } else if (trimmedComment.length > MAX_COMMENT_LENGTH) {
      nextErrors.comment = t("reviewMaxCharacters", { count: MAX_COMMENT_LENGTH });
    }
    setFieldErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await createReview({
        orderId: order._id,
        rating,
        comment: trimmedComment,
      });
      onSubmitted(order._id);
      toast.success(t("reviewSaved"));
    } catch {
      setFormError(t("couldNotSaveReview"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t("writeReview")}</DialogTitle>
            <DialogDescription>
              {t("shareExperience", {
                batch: order.batchTitle,
                farm: order.farmName,
              })}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={submit} className="space-y-5">
            <fieldset
              aria-describedby={
                fieldErrors.rating ? "review-rating-error" : undefined
              }
            >
              <legend className="mb-2 text-sm font-medium text-ink">
                {t("yourRating")}
              </legend>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <label
                    key={value}
                    className="cursor-pointer rounded-sm p-1 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-700"
                  >
                    <input
                      className="sr-only"
                      type="radio"
                      name={`rating-${order._id}`}
                      value={value}
                      checked={rating === value}
                      onChange={() => setRating(value)}
                      aria-label={t(value === 1 ? "oneStar" : "stars", {
                        count: value,
                      })}
                    />
                    <Star
                      aria-hidden
                      className={`size-7 text-brand-700 ${value <= rating ? "fill-brand-700" : "fill-transparent"}`}
                    />
                  </label>
                ))}
                <span className="ml-2 text-sm text-muted-foreground">
                  {rating > 0
                    ? t("ratingOf", { rating })
                    : t("selectRating")}
                </span>
              </div>
              {fieldErrors.rating ? (
                <p id="review-rating-error" className="mt-1 text-xs text-danger-700">
                  {fieldErrors.rating}
                </p>
              ) : null}
            </fieldset>

            <div className="space-y-2">
              <Label htmlFor="review-comment">{t("yourReview")}</Label>
              <Textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                maxLength={MAX_COMMENT_LENGTH}
                rows={4}
                aria-invalid={Boolean(fieldErrors.comment)}
                aria-describedby={
                  fieldErrors.comment
                    ? "review-comment-error review-comment-count"
                    : "review-comment-count"
                }
                placeholder={t("reviewPlaceholder")}
              />
              <div className="flex items-start justify-between gap-3">
                {fieldErrors.comment ? (
                  <p
                    id="review-comment-error"
                    className="text-xs text-danger-700"
                  >
                    {fieldErrors.comment}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {t("reviewMinCharacters", { count: MIN_COMMENT_LENGTH })}
                  </p>
                )}
                <p
                  id="review-comment-count"
                  className="shrink-0 text-xs text-muted-foreground"
                >
                  {comment.length}/{MAX_COMMENT_LENGTH}
                </p>
              </div>
            </div>

            {formError ? (
              <p role="alert" className="text-sm text-danger-700">
                {formError}
              </p>
            ) : null}

            <DialogFooter className="-mx-4 -mb-4 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={onClose}
              >
                {t("cancel")}
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? t("saving") : t("saveReview")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
  );
}
