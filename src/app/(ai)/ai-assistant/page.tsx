import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { KrishiAiAssistantPage } from "@/components/ai-assistant/KrishiAiAssistantPage";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("aiAssistant");
  return buildPageMetadata({
    title: t("metadataTitle"),
    description: t("metadataDescription"),
    path: "/ai-assistant",
    // Chat history is account-scoped and login is required — keep it out of search.
    noIndex: true,
  });
}

/**
 * P-05 `/ai-assistant`: the only entry point to Krishi AI (the floating
 * widget was removed by owner direction). Frontend-only for now —
 * simulated replies; the backend endpoint and login gate land later.
 */
export default function AiAssistantPage() {
  return <KrishiAiAssistantPage />;
}
