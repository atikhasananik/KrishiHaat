import { apiFetch, queryString } from "./client";
import type { CropCategory } from "./crops";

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
