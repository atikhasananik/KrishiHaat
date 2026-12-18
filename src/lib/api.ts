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
 * `jsonBody` controls the default JSON content type (FormData uploads
 * must leave it off so the browser sets the multipart boundary).
 */
async function sendAuthed(
  path: string,
  init: RequestInit,
  forceToken: boolean,
  jsonBody: boolean,
) {
  const token = await getToken(forceToken);
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (jsonBody && init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: "include",
  });
}

async function unwrap<T>(response: Response): Promise<T> {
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

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  let response = await sendAuthed(path, init, false, true);
  if (response.status === 401) {
    cachedToken = null;
    response = await sendAuthed(path, init, true, true);
  }
  if (response.status === 401) {
    // Persistent 401 on a protected page: drop the dead session and go
    // to login once (with returnTo) instead of leaving pages empty.
    clearApiToken();
    if (
      typeof window !== "undefined" &&
      window.location.pathname.startsWith("/dashboard")
    ) {
      const returnTo = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      window.location.replace(`/login?returnTo=${returnTo}`);
    }
  }
  return unwrap<T>(response);
}

/** Unauthenticated fetch for public catalog endpoints (crops/batches). */
async function publicFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
  });
  return unwrap<T>(response);
}

/** Multipart image upload to our server (which proxies to ImgBB). */
async function uploadImageTo(path: string, file: File) {
  // Fresh FormData per attempt: a body consumed by a 401'd request must
  // never be re-sent as-is on the retry.
  const makeForm = () => {
    const form = new FormData();
    form.append("image", file);
    return form;
  };
  let response = await sendAuthed(
    path,
    { method: "POST", body: makeForm() },
    false,
    false,
  );
  if (response.status === 401) {
    cachedToken = null;
    response = await sendAuthed(
      path,
      { method: "POST", body: makeForm() },
      true,
      false,
    );
  }
  return unwrap<{ url: string }>(response);
}

export function uploadBatchImage(file: File) {
  return uploadImageTo("/batches/upload-image", file);
}

export function uploadProfileImage(file: File) {
  return uploadImageTo("/users/upload-image", file);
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
  return publicFetch<Crop[]>("/crops");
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
  return publicFetch<BatchPage>(`/batches${queryString(params)}`);
}

export function getBatch(id: string) {
  return publicFetch<Batch>(`/batches/${id}`);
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
  isSuperAdmin: boolean;
  phone: string | null;
  district: string | null;
  farmName: string | null;
  isVerified: boolean;
  createdAt: string | null;
}

export interface UsersList {
  users: PlatformUser[];
  currentUserIsSuperAdmin: boolean;
}

export function listUsers(role?: PlatformRole) {
  return apiFetch<UsersList>(`/admin/users${queryString({ role })}`);
}

export function setOperatorVerified(id: string, isVerified: boolean) {
  return apiFetch<PlatformUser>(`/admin/users/${id}/verify`, {
    method: "PATCH",
    body: JSON.stringify({ isVerified }),
  });
}

/** Super-admin-only role change (ADR-005); server enforces all guards. */
export function changeUserRole(id: string, role: PlatformRole) {
  return apiFetch<PlatformUser>(`/admin/users/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

// ----------------------------------------------------------------- stats

export interface AdminStats {
  totalUsers: number;
  totalFarmers: number;
  totalBuyers: number;
  totalOrders: number;
  totalHarvests: number;
  pendingApprovals: number;
  totalRevenue: number;
}

export interface OperatorStats {
  totalHarvests: number;
  openHarvests: number;
  totalKgListed: number;
  totalKgSold: number;
  totalRevenue: number;
}

export interface UserStats {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  pendingOrders: number;
  totalKgPurchased: number;
  totalSpent: number;
}

export interface RevenueByCategory {
  category: string;
  revenue: number;
  orders: number;
}

export function getAdminStats() {
  return apiFetch<AdminStats>("/admin/stats");
}

export function getOperatorStats() {
  return apiFetch<OperatorStats>("/operator/stats");
}

export function getUserStats() {
  return apiFetch<UserStats>("/user/stats");
}

export function getRevenueChart() {
  return apiFetch<RevenueByCategory[]>("/admin/revenue-chart");
}

// ---------------------------------------------------------- orders/payments

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "dispatched",
  "delivered",
  "failed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderPaymentStatus = "unpaid" | "paid" | "refund_pending";

export interface Order {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  category: CropCategory;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  operatorName: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  tranId: string;
  createdAt: string;
}

export interface CreateOrderInput {
  batchId: string;
  quantityKg: number;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
}

export function createOrder(input: CreateOrderInput) {
  return apiFetch<{ order: Order; gatewayUrl: string }>("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listMyOrders(status?: OrderStatus) {
  return apiFetch<Order[]>(`/orders/my${queryString({ status })}`);
}

export function payOrder(id: string) {
  return apiFetch<{ gatewayUrl: string }>(`/orders/${id}/pay`, {
    method: "POST",
  });
}

export interface BatchOrderSummary {
  totalOrders: number;
  totalKgSold: number;
  kgLeft: number;
  revenue: number;
}

export function listBatchOrders(batchId: string) {
  return apiFetch<{ summary: BatchOrderSummary; orders: Order[] }>(
    `/batches/${batchId}/orders`,
  );
}

export function transitionBatchStatus(id: string, status: BatchStatus) {
  return apiFetch<{ batch: Batch; cascadedOrders: number }>(
    `/batches/${id}/status`,
    { method: "PATCH", body: JSON.stringify({ status }) },
  );
}

export type PaymentRecordStatus = "VALID" | "FAILED" | "CANCELLED";

export interface PaymentRecord {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  status: PaymentRecordStatus;
  cardType?: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  category: CropCategory;
  createdAt: string;
}

export function listMyPayments() {
  return apiFetch<PaymentRecord[]>("/payments/my");
}

export function listAdminPayments(status?: PaymentRecordStatus) {
  return apiFetch<{ payments: PaymentRecord[]; totalValidRevenue: number }>(
    `/admin/payments${queryString({ status })}`,
  );
}

export function listOperatorPayments(status?: PaymentRecordStatus) {
  return apiFetch<{ payments: PaymentRecord[]; totalValidRevenue: number }>(
    `/operator/payments${queryString({ status })}`,
  );
}


