import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { OrderReceiptView } from "@/components/dashboard/user/orders/order-receipt-view";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("dashboard");
  return buildPageMetadata({
    title: t("receiptMetadataTitle"),
    description: t("receiptMetadataDescription"),
    path: "/dashboard/user/orders/[orderId]/receipt",
    noIndex: true,
  });
}

export default async function OrderReceiptPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <OrderReceiptView orderId={orderId} />;
}
