import type { Metadata } from "next";
import { KrishiAiAssistantPage } from "@/components/ai-assistant/KrishiAiAssistantPage";

export const metadata: Metadata = {
  title: "Krishi AI Assistant",
  description:
    "Krishi AI, your intelligent agricultural companion. Ask about crops, farming practices, harvest planning, and how harvest pre-ordering works on KrishiHaat.",
};

/**
 * P-05 `/ai-assistant` page: simple full-page Krishi AI chat.
 * Frontend-only for now (simulated replies); the backend endpoint and
 * login gate land in a later phase. The navbar already links here.
 */
export default function AiAssistantPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 pt-10 pb-16 sm:px-6 lg:px-8">
      <header className="mb-6 max-w-2xl">
        <p className="text-sm font-medium text-brand-700">AI assistant</p>
        <h1 className="font-display mt-1 text-3xl font-semibold text-brand-950 sm:text-4xl">
          Krishi AI
        </h1>
        <p className="mt-2 text-base leading-6 text-muted-foreground">
          Your intelligent agricultural companion. Ask about crops, farming
          practices, harvest planning, or how pre-ordering works on KrishiHaat.
        </p>
      </header>

      <KrishiAiAssistantPage />
    </section>
  );
}
