import type { Metadata } from "next";
import { PaymentResult } from "@/components/payment/payment-result";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Payment Cancelled",
  description: "Your KrishiHaat pre-order payment result.",
  path: "/payment/cancel",
  noIndex: true,
});

export default function PaymentCancelPage() {
  return <PaymentResult outcome="cancel" />;
}
