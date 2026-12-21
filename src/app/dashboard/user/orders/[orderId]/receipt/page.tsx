import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { OrderReceiptView } from "@/components/dashboard/user/orders/order-receipt-view";

export const metadata: Metadata = buildPageMetadata({
  title: "Payment Receipt",
  description: "Your KrishiHaat payment receipt.",
  path: "/dashboard/user/orders/[orderId]/receipt",
  noIndex: true,
});

export default async function OrderReceiptPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <OrderReceiptView orderId={orderId} />;
}
