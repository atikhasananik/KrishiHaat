import type { Metadata } from "next";
import { KrishiAiAssistantPage } from "@/components/ai-assistant/KrishiAiAssistantPage";

export const metadata: Metadata = {
  title: "Krishi AI Assistant",
  description:
    "Krishi AI, your intelligent agricultural companion. Ask about crops, farming practices, harvest planning, and how harvest pre-ordering works on KrishiHaat.",
};

/**
 * P-05 `/ai-assistant`: the only entry point to Krishi AI (the floating
 * widget was removed by owner direction). Frontend-only for now —
 * simulated replies; the backend endpoint and login gate land later.
 */
export default function AiAssistantPage() {
  return <KrishiAiAssistantPage />;
}
