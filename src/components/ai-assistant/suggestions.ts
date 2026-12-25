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
  id: "help" | "exploreCrops" | "howItWorks" | "cheapestBatch" | "nearGazipur";
  icon: LucideIcon;
}

export const WELCOME_SUGGESTIONS: SuggestedPrompt[] = [
  {
    id: "help",
    icon: Sparkles,
  },
  {
    id: "exploreCrops",
    icon: Sun,
  },
  {
    id: "howItWorks",
    icon: ShoppingBasket,
  },
  {
    id: "cheapestBatch",
    icon: Scale,
  },
  {
    id: "nearGazipur",
    icon: MapPin,
  },
];
