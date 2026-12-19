import {
  CalendarRange,
  ClipboardCheck,
  FlaskConical,
  Leaf,
  MapPin,
  Package,
  Scale,
  ShoppingBasket,
  Store,
  Sun,
  Wheat,
  type LucideIcon,
} from "lucide-react";

/**
 * Suggested prompts for Krishi AI.
 *
 * These are entry points into the conversation, not claims: marketplace
 * answers are grounded in the backend's live open-batch context, and the
 * assistant is instructed to say plainly when nothing suitable is open.
 */
export interface SuggestedPrompt {
  label: string;
  prompt: string;
  icon: LucideIcon;
}

export const WELCOME_SUGGESTIONS: SuggestedPrompt[] = [
  {
    label: "How can I improve rice production?",
    prompt: "How can I improve rice production?",
    icon: Wheat,
  },
  {
    label: "Which crops are suitable for this season?",
    prompt: "Which crops are suitable for this season?",
    icon: Sun,
  },
  {
    label: "How does harvest pre-ordering work?",
    prompt: "How does harvest pre-ordering work?",
    icon: ShoppingBasket,
  },
  {
    label: "Find available harvest batches near me.",
    prompt: "Find available harvest batches near me.",
    icon: MapPin,
  },
];

/** Contextual chips shown once a conversation is under way. */
export const CONTEXTUAL_SUGGESTIONS: SuggestedPrompt[] = [
  {
    label: "Identify common rice diseases",
    prompt: "How can I identify common rice diseases?",
    icon: Leaf,
  },
  {
    label: "Tomato fertilizer schedule",
    prompt: "What is a suitable fertilizer schedule for tomatoes?",
    icon: FlaskConical,
  },
  {
    label: "Store harvested vegetables",
    prompt: "How should I store harvested vegetables?",
    icon: Package,
  },
  {
    label: "How does KrishiHaat work?",
    prompt: "How does KrishiHaat work?",
    icon: Store,
  },
  {
    label: "Pre-order a harvest batch",
    prompt: "How can I pre-order a harvest batch?",
    icon: ShoppingBasket,
  },
  {
    label: "What does available quantity mean?",
    prompt: "What does available quantity mean?",
    icon: Scale,
  },
  {
    label: "Plan a seasonal harvest",
    prompt: "How should I plan a seasonal harvest?",
    icon: CalendarRange,
  },
  {
    label: "Checks before pre-ordering",
    prompt: "What information should I check before pre-ordering?",
    icon: ClipboardCheck,
  },
];
