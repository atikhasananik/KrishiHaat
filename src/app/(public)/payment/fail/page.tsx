import type { Metadata } from "next";
import { PaymentResult } from "@/components/payment/payment-result";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Payment Failed",
  description: "Your KrishiHaat pre-order payment result.",
  path: "/payment/fail",
  noIndex: true,
});

export default function PaymentFailPage() {
  return <PaymentResult outcome="fail" />;
}
