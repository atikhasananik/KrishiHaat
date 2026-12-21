import { apiFetch, queryString } from "./client";
import type { CropCategory } from "./crops";
import type { BatchStatus } from "./batches";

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
  reviewed?: boolean;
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

/** Stripe Checkout hand-off returned by order creation / payment retry. */
export interface CheckoutResult {
  gatewayUrl: string;
  sessionId: string;
}

export function createOrder(input: CreateOrderInput) {
  return apiFetch<{ order: Order } & CheckoutResult>("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listMyOrders(status?: OrderStatus) {
  return apiFetch<Order[]>(`/orders/my${queryString({ status })}`);
}

/** One own order, owner-scoped server-side by token email (404 if not owned). */
export function getMyOrder(id: string) {
  return apiFetch<Order>(`/orders/${id}`);
}

export function payOrder(id: string) {
  return apiFetch<CheckoutResult>(`/orders/${id}/pay`, {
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
  return apiFetch<{
    batchStatus: BatchStatus;
    summary: BatchOrderSummary;
    orders: Order[];
  }>(`/batches/${batchId}/orders`);
}

/** Deliver exactly one order (operator of a dispatched harvest only). */
export function deliverOrder(id: string) {
  return apiFetch<Order>(`/orders/${id}/deliver`, { method: "PATCH" });
}

/** Deliver every eligible order of one dispatched harvest. */
export function deliverAllOrders(batchId: string) {
  return apiFetch<{ batchId: string; updatedCount: number }>(
    "/orders/deliver-all",
    { method: "PATCH", body: JSON.stringify({ batchId }) },
  );
}

/** One own payment receipt — only paid orders can produce one. */
export interface ReceiptItem {
  productName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  subtotal: number;
}

export interface OrderReceipt {
  receiptNumber: string;
  orderId: string;
  orderDate: string;
  paymentDate: string | null;
  paymentStatus: "paid";
  paymentMethod: string;
  transactionId: string;
  orderStatus: string;
  buyer: {
    name: string;
    email: string;
    phone: string;
  };
  delivery: {
    address: string;
    district: string;
  };
  farmName: string;
  batchTitle: string;
  items: ReceiptItem[];
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  currency: string;
}

export function getOrderReceipt(orderId: string) {
  return apiFetch<OrderReceipt>(`/orders/${orderId}/receipt`);
}
