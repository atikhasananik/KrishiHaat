import {
  isAiBatchResult,
  isAiCropResult,
  type ChatIntent,
  type Conversation,
} from "./types";

const CHAT_INTENTS: ReadonlySet<string> = new Set([
  "product_search",
  "crop_search",
  "farm_search",
  "marketplace_discovery",
  "general_agriculture",
  "platform_help",
  "general_conversation",
  "identity",
  "unclear",
]);

/**
 * Browser-local conversation persistence for the frontend-only phase.
 *
 * Versioned key with hard caps. Corrupt or unavailable storage degrades to
 * an empty history instead of breaking the widget. Chat text stored here is
 * the visitor's own on-device copy only — it is never sent anywhere in this
 * phase, and it is not a replacement for server-side conversation history.
 */

const STORAGE_KEY = "krishihaat:ai-chat:v1";
export const MAX_STORED_CONVERSATIONS = 20;
const MAX_STORED_MESSAGES_PER_CONVERSATION = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function sanitizeConversation(value: unknown): Conversation | null {
  if (!isRecord(value)) return null;
  if (typeof value.id !== "string" || typeof value.title !== "string") return null;
  if (!Array.isArray(value.messages)) return null;

  const messages = value.messages
    .filter(isRecord)
    .filter(
      (m) =>
        typeof m.id === "string" &&
        typeof m.conversationId === "string" &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        typeof m.timestamp === "string",
    )
    .map((m) => {
      const batches = Array.isArray(m.batches)
        ? m.batches.filter(isAiBatchResult)
        : [];
      const crops = Array.isArray(m.crops)
        ? m.crops.filter(isAiCropResult)
        : [];
      const suggestions = Array.isArray(m.suggestions)
        ? m.suggestions.filter(
            (s): s is string => typeof s === "string" && s.trim().length > 0,
          )
        : [];
      return {
        id: m.id as string,
        conversationId: m.conversationId as string,
        role: m.role as "user" | "assistant",
        content: m.content as string,
        timestamp: m.timestamp as string,
        ...(m.status === "error" ? { status: "error" as const } : {}),
        ...(typeof m.intent === "string" && CHAT_INTENTS.has(m.intent)
          ? { intent: m.intent as ChatIntent }
          : {}),
        ...(batches.length > 0 ? { batches } : {}),
        ...(crops.length > 0 ? { crops } : {}),
        ...(suggestions.length > 0 ? { suggestions: suggestions.slice(0, 3) } : {}),
        ...(typeof m.totalAvailableKg === "number" &&
        Number.isFinite(m.totalAvailableKg)
          ? { totalAvailableKg: m.totalAvailableKg }
          : {}),
      };
    })
    .slice(-MAX_STORED_MESSAGES_PER_CONVERSATION);

  return {
    id: value.id,
    title: value.title,
    messages,
    createdAt: typeof value.createdAt === "string" ? value.createdAt : new Date(0).toISOString(),
    updatedAt: typeof value.updatedAt === "string" ? value.updatedAt : new Date(0).toISOString(),
  };
}

export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeConversation)
      .filter((c): c is Conversation => c !== null)
      .slice(0, MAX_STORED_CONVERSATIONS);
  } catch {
    return [];
  }
}

export function saveConversations(conversations: Conversation[]): void {
  if (typeof window === "undefined") return;
  try {
    const capped = conversations.slice(0, MAX_STORED_CONVERSATIONS).map((c) => ({
      ...c,
      messages: c.messages.slice(-MAX_STORED_MESSAGES_PER_CONVERSATION),
    }));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(capped));
  } catch {
    // Storage full/unavailable (private mode, quota): keep chatting in memory.
  }
}

export function clearStoredConversations(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore — in-memory state is already cleared by the caller.
  }
}
