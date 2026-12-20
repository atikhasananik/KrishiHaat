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

/** Public verification status mapped from the internal payment record. */
export type VerifySessionStatus = "paid" | "pending" | "failed" | "expired";

export interface VerifySessionResult {
  status: VerifySessionStatus;
  paymentId: string;
  orderId: string;
  tranId: string;
  amount: number;
  currency: string;
}

/**
 * Ask the backend to re-read the Checkout Session from Stripe and confirm
 * the payment (same idempotent finalizer as the webhook). The browser
 * only supplies the session ID from the success URL — it never proves
 * payment itself.
 */
export function verifyPaymentSession(sessionId: string) {
  return apiFetch<VerifySessionResult>(
    `/payments/verify-session${queryString({ session_id: sessionId })}`,
  );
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
