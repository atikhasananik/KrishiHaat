import {
  MapPin,
  Scale,
  ShoppingBasket,
  Sparkles,
  Sun,
  type LucideIcon,
} from "lucide-react";

/**
 * Suggested prompts for the empty conversation (greeting stage).
 * Follow-up chips during a conversation come from the server and depend on
 * the detected intent (see `intentSuggestions` in the API service), so the
 * suggestions a user sees change with what they asked. Every prompt here is
 * verified to route to the intended backend handler.
 */
export interface SuggestedPrompt {
  label: string;
  prompt: string;
  icon: LucideIcon;
}

export const WELCOME_SUGGESTIONS: SuggestedPrompt[] = [
  {
    label: "What can you help me with?",
    prompt: "What can you help me with?",
    icon: Sparkles,
  },
  {
    label: "Explore available crops",
    prompt: "Explore available crops.",
    icon: Sun,
  },
  {
    label: "How does KrishiHaat work?",
    prompt: "How does KrishiHaat work?",
    icon: ShoppingBasket,
  },
  {
    label: "Show the cheapest available batch",
    prompt: "Show the cheapest available batch.",
    icon: Scale,
  },
  {
    label: "Find vegetables near Gazipur",
    prompt: "Show vegetables from Gazipur.",
    icon: MapPin,
  },
];
