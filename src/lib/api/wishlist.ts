import { apiFetch, queryString } from "./client";
import type { Batch } from "./batches";

/**
 * One saved-batch entry. `batch` is resolved live server-side from the
 * batches collection (never a stored copy); null means the harvest was
 * deleted after saving and should render as unavailable.
 */
export interface WishlistEntry {
  _id: string;
  batchId: string;
  batch: Batch | null;
  createdAt: string;
  updatedAt: string;
}

export interface WishlistPage {
  wishlist: WishlistEntry[];
  total: number;
  count: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface WishlistSaveResult {
  batchId: string;
  saved: boolean;
  alreadySaved?: boolean;
}

/** Personal wishlist only: identity comes from the token server-side. */
export function listWishlist(page = 1, limit = 20) {
  return apiFetch<WishlistPage>(
    `/wishlist${queryString({ page, limit })}`,
  );
}

export function getWishlistCount() {
  return apiFetch<{ count: number }>("/wishlist/count");
}

export function getWishlistStatus(batchId: string) {
  return apiFetch<{ batchId: string; saved: boolean }>(
    `/wishlist/${batchId}/status`,
  );
}

/** Idempotent server-side: duplicate saves return alreadySaved=true. */
export function saveToWishlist(batchId: string) {
  return apiFetch<WishlistSaveResult>(`/wishlist/${batchId}`, {
    method: "POST",
  });
}

export function removeFromWishlist(batchId: string) {
  return apiFetch<WishlistSaveResult>(`/wishlist/${batchId}`, {
    method: "DELETE",
  });
}
