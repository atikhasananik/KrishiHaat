import type { Metadata } from "next";
import { PaymentResult } from "@/components/payment/payment-result";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Payment Successful",
  description: "Your KrishiHaat pre-order payment result.",
  path: "/payment/success",
  noIndex: true,
});

export default function PaymentSuccessPage() {
  return <PaymentResult outcome="success" />;
}
