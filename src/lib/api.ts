import { authClient } from "@/lib/auth/auth-client";

const SERVER_ORIGIN = (
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");

/** Express REST origin. The client never touches MongoDB directly. */
export const API_BASE_URL = `${SERVER_ORIGIN}/api/v1`;

/** Normalised failure from the API envelope. */
export class ApiError extends Error {
  readonly status: number;
  readonly errors?: Record<string, string>;

  constructor(
    status: number,
    message: string,
    errors?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

interface CachedToken {
  token: string;
  expiresAt: number;
}

// In memory only: a JWT is never written to localStorage (AUTHENTICATION §4).
let cachedToken: CachedToken | null = null;

function readExpiry(token: string): number | null {
  try {
    const base64 = token
      .split(".")[1]
      ?.replace(/-/g, "+")
      .replace(/_/g, "/");
    if (!base64) return null;
    const payload = JSON.parse(atob(base64)) as { exp?: unknown };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

async function getToken(force = false): Promise<string> {
  if (
    !force &&
    cachedToken &&
    cachedToken.expiresAt - 30_000 > Date.now()
  ) {
    return cachedToken.token;
  }

  const { data, error } = await authClient.token();
  const token = data?.token;
  if (error || !token) {
    throw new ApiError(401, "Your session expired. Please sign in again.");
  }

  cachedToken = {
    token,
    expiresAt: readExpiry(token) ?? Date.now() + 10 * 60_000,
  };
  return token;
}

export function clearApiToken() {
  cachedToken = null;
}

/**
 * Single client fetch entry point: attaches the short-lived Bearer JWT,
 * refetches once on 401 and retries once, then unwraps the envelope.
 */
export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const send = async (forceToken: boolean) => {
    const token = await getToken(forceToken);
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${token}`);
    if (init.body && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    return fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  };

  let response = await send(false);
  if (response.status === 401) {
    cachedToken = null;
    response = await send(true);
  }

  const payload = (await response.json().catch(() => null)) as {
    message?: string;
    errors?: Record<string, string>;
    data?: unknown;
  } | null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message ?? "Something went wrong. Please try again.",
      payload?.errors,
    );
  }

  return payload?.data as T;
}

// ---------------------------------------------------------------- crops

export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

export type CropCategory = (typeof CROP_CATEGORIES)[number];

export interface Crop {
  _id: string;
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface CropInput {
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive?: boolean;
}

export function listActiveCrops() {
  return apiFetch<Crop[]>("/crops");
}

export function listAdminCrops() {
  return apiFetch<Crop[]>("/admin/crops");
}

export function createCrop(input: CropInput) {
  return apiFetch<Crop>("/crops", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateCrop(id: string, input: Partial<CropInput>) {
  return apiFetch<Crop>(`/crops/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteCrop(id: string) {
  return apiFetch<{ deleted: boolean }>(`/crops/${id}`, { method: "DELETE" });
}

// ------------------------------------------------------------- harvests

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
}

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
  totalPages: number;
}

export interface BrowseParams {
  search?: string;
  category?: string;
  district?: string;
  sort?: "price-asc" | "price-desc" | "harvest-asc";
  page?: number;
  limit?: number;
}

function queryString(params: object) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [
    string,
    string | number | undefined,
  ][]) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}

export function browseBatches(params: BrowseParams = {}) {
  return apiFetch<BatchPage>(`/batches${queryString(params)}`);
}

export function getBatch(id: string) {
  return apiFetch<Batch>(`/batches/${id}`);
}

export function listMyBatches() {
  return apiFetch<Batch[]>("/operator/batches");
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

export function listAdminBatches(status?: BatchStatus) {
  return apiFetch<Batch[]>(`/admin/batches${queryString({ status })}`);
}

// ----------------------------------------------------------------- users

export type PlatformRole = "user" | "operator" | "admin";

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: PlatformRole;
  phone: string | null;
  district: string | null;
  farmName: string | null;
  isVerified: boolean;
  createdAt: string | null;
}

export function listUsers(role?: PlatformRole) {
  return apiFetch<PlatformUser[]>(`/admin/users${queryString({ role })}`);
}

export function setOperatorVerified(id: string, isVerified: boolean) {
  return apiFetch<PlatformUser>(`/admin/users/${id}/verify`, {
    method: "PATCH",
    body: JSON.stringify({ isVerified }),
  });
}

// ----------------------------------------------------------------- stats

export interface AdminStats {
  totalUsers: number;
  totalFarmers: number;
  totalBuyers: number;
  totalHarvests: number;
  pendingApprovals: number;
}

export interface OperatorStats {
  totalHarvests: number;
  openHarvests: number;
  totalKgListed: number;
  totalKgSold: number;
}

export function getAdminStats() {
  return apiFetch<AdminStats>("/admin/stats");
}

export function getOperatorStats() {
  return apiFetch<OperatorStats>("/operator/stats");
}


