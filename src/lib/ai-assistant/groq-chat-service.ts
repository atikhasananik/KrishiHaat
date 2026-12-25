import { apiFetch } from "@/lib/api/client";
import type { ChatService } from "./chat-service";
import {
  createId,
  isAiBatchResult,
  isAiCropResult,
  type ChatIntent,
  type ChatMessageInput,
  type Conversation,
  type ServerConversation,
  type SendChatResult,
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

function parseChatIntent(value: string): ChatIntent {
  // Unknown/newer intents degrade gracefully instead of discarding the reply.
  return CHAT_INTENTS.has(value) ? (value as ChatIntent) : "general_conversation";
}

function validBatches(value: unknown) {
  return Array.isArray(value) ? value.filter(isAiBatchResult) : [];
}

function validCrops(value: unknown) {
  return Array.isArray(value) ? value.filter(isAiCropResult) : [];
}

function validSuggestions(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const suggestions = value.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0,
  );
  return suggestions.length > 0 ? suggestions.slice(0, 3) : undefined;
}

function validTotalAvailableKg(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}

/**
 * Real Krishi AI transport (login required, ADR-007): POSTs conversation
 * history to our own Express backend with the shared `apiFetch` entry point
 * (Bearer JWT attached, one 401-refetch). The browser never calls the AI
 * provider directly and no API key exists on the client. Successful
 * exchanges are persisted server-side under the caller's account.
 */
class GroqChatService implements ChatService {
  async send(
    messages: ChatMessageInput[],
    conversationId: string,
  ): Promise<SendChatResult> {
    const data = await apiFetch<{
      reply: string;
      intent: string;
      batches: unknown;
      crops?: unknown;
      suggestions?: unknown;
      totalAvailableKg?: unknown;
    }>("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ conversationId, messages }),
    });

    if (typeof data?.reply !== "string" || !data.reply.trim()) {
      throw new Error("Krishi AI returned an empty response.");
    }
    // One malformed card must not discard the reply and every other card:
    // keep the valid records, drop only the invalid ones.
    const crops = validCrops(data.crops);
    const suggestions = validSuggestions(data.suggestions);
    const totalAvailableKg = validTotalAvailableKg(data.totalAvailableKg);
    return {
      reply: data.reply,
      intent: parseChatIntent(data.intent),
      batches: validBatches(data.batches),
      ...(crops.length > 0 ? { crops } : {}),
      ...(suggestions ? { suggestions } : {}),
      ...(totalAvailableKg !== undefined ? { totalAvailableKg } : {}),
    };
  }
}

export const groqChatService: ChatService = new GroqChatService();

function toClientConversation(dto: ServerConversation): Conversation {
  return {
    id: dto.conversationId,
    title: dto.title,
    messages: dto.messages.map((m) => ({
      id: createId(),
      conversationId: dto.conversationId,
      role: m.role,
      content: m.content,
      timestamp: m.createdAt || dto.updatedAt,
      ...(m.intent ? { intent: m.intent } : {}),
      ...(m.batches?.length ? { batches: validBatches(m.batches) } : {}),
      ...(m.crops?.length ? { crops: validCrops(m.crops) } : {}),
      ...(validSuggestions(m.suggestions)
        ? { suggestions: validSuggestions(m.suggestions) }
        : {}),
      ...(validTotalAvailableKg(m.totalAvailableKg) !== undefined
        ? { totalAvailableKg: m.totalAvailableKg }
        : {}),
    })),
    createdAt: dto.messages[0]?.createdAt ?? dto.updatedAt,
    updatedAt: dto.updatedAt,
  };
}

/** Saved conversations for the logged-in user, newest first (server truth). */
export async function fetchServerConversations(): Promise<Conversation[]> {
  const data = await apiFetch<ServerConversation[]>("/ai/conversations");
  return (data ?? []).map(toClientConversation);
}

/** Best-effort server delete; local state is already updated by the caller. */
export async function deleteServerConversation(conversationId: string): Promise<void> {
  try {
    await apiFetch("/ai/conversations/" + encodeURIComponent(conversationId), {
      method: "DELETE",
    });
  } catch {
    // Local removal already happened; a stale server copy is overwritten
    // harmlessly if the same conversation is ever re-sent.
  }
}
