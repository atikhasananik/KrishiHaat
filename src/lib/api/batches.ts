import { apiFetch, publicFetch, queryString, uploadImageTo } from "./client";
import type { CropCategory } from "./crops";

export function uploadBatchImage(file: File) {
  return uploadImageTo("/batches/upload-image", file);
}

export const BATCH_STATUSES = [
  "open",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

export type BatchStatus = (typeof BATCH_STATUSES)[number];

export interface Batch {
  _id: string;
  cropId: string;
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
  soldKg: number;
  soldOut: boolean;
  averageRating?: number;
  totalReviews?: number;
}

export type BatchCardData = Pick<
  Batch,
  | "_id"
  | "title"
  | "cropName"
  | "category"
  | "image"
  | "district"
  | "harvestDate"
  | "totalKg"
  | "availableKg"
  | "pricePerKg"
  | "minOrderKg"
  | "deliveryCharge"
  | "farmName"
  | "soldOut"
  | "averageRating"
  | "totalReviews"
>;

export interface BatchInput {
  cropId: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
}

export interface BatchPage {
  batches: Batch[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface BrowseParams {
  search?: string;
  category?: string;
  district?: string;
  sort?: "price-asc" | "price-desc" | "harvest-asc";
  availableOnly?: boolean;
  page?: number;
  limit?: number;
}

export type OperatorBatchSortBy =
  | "createdAt"
  | "harvestDate"
  | "pricePerKg"
  | "title";

export interface OperatorBatchParams {
  search?: string;
  status?: BatchStatus;
  category?: CropCategory;
  page?: number;
  limit?: number;
  sortBy?: OperatorBatchSortBy;
  sortOrder?: "asc" | "desc";
}

export function browseBatches(params: BrowseParams = {}) {
  return publicFetch<BatchPage>(`/batches${queryString(params)}`);
}

export function getBatch(id: string) {
  return publicFetch<Batch>(`/batches/${id}`);
}

export function listMyBatches(params: OperatorBatchParams = {}) {
  return apiFetch<BatchPage>(`/operator/batches${queryString(params)}`);
}

export function createBatch(input: BatchInput) {
  return apiFetch<Batch>("/batches", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateBatch(id: string, input: Partial<BatchInput>) {
  return apiFetch<Batch>(`/batches/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteBatch(id: string) {
  return apiFetch<{ deleted: boolean }>(`/batches/${id}`, {
    method: "DELETE",
  });
}

export function listAdminBatches(status?: string) {
  return apiFetch<Batch[]>(`/admin/batches${queryString({ status })}`);
}

export function transitionBatchStatus(id: string, status: BatchStatus) {
  return apiFetch<{ batch: Batch }>(`/batches/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
