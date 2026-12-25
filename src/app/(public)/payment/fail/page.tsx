import type { Metadata } from "next";
import { PaymentResult } from "@/components/payment/payment-result";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("payments");
  return buildPageMetadata({
    title: t("failMetadataTitle"),
    description: t("metadataDescription"),
    path: "/payment/fail",
    noIndex: true,
  });
}

export default function PaymentFailPage() {
  return <PaymentResult outcome="fail" />;
}
