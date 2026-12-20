import { apiFetch, queryString } from "./client";
import type { CropCategory } from "./crops";

export type PaymentRecordStatus = "PENDING" | "VALID" | "FAILED" | "CANCELLED";

export interface PaymentRecord {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  provider: "stripe";
  amount: number;
  amountMinor?: number;
  currency: string;
  status: PaymentRecordStatus;
  stripeCheckoutSessionId?: string;
  stripePaymentIntentId?: string;
  stripeReviewRequired?: boolean;
  stripeReviewReason?: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  category: CropCategory;
  createdAt: string;
  updatedAt?: string;
}

export function listMyPayments() {
  return apiFetch<PaymentRecord[]>("/payments/my");
}

/** One own payment attempt, owner-scoped server-side by token email. */
export function getMyPayment(paymentId: string) {
  return apiFetch<PaymentRecord>(`/payments/${paymentId}`);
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
