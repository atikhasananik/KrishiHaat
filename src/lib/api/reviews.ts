import { apiFetch, publicFetch, queryString } from "./client";

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  reviewerDisplayName: string;
  verifiedPurchase: true;
  createdAt: string;
}

export interface ReviewPage {
  reviews: Review[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
}

export interface CreateReviewInput {
  orderId: string;
  rating: number;
  comment: string;
}

export function createReview(input: CreateReviewInput) {
  return apiFetch<Review>("/reviews", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listBatchReviews(
  batchId: string,
  page = 1,
  limit = 5,
) {
  return publicFetch<ReviewPage>(
    `/reviews/batch/${batchId}${queryString({ page, limit })}`,
  );
}
