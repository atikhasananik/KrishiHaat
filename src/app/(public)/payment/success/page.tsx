import type { Metadata } from "next";
import { PaymentResult } from "@/components/payment/payment-result";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("payments");
  return buildPageMetadata({
    title: t("successMetadataTitle"),
    description: t("metadataDescription"),
    path: "/payment/success",
    noIndex: true,
  });
}

export default function PaymentSuccessPage() {
  return <PaymentResult outcome="success" />;
}
