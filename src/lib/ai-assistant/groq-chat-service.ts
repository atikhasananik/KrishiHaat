import { apiFetch } from "@/lib/api/client";
import type { ChatService } from "./chat-service";
import {
  createId,
  isAiBatchResult,
  type ChatIntent,
  type ChatMessageInput,
  type Conversation,
  type ServerConversation,
  type SendChatResult,
} from "./types";

function parseChatIntent(value: string): ChatIntent {
  if (value === "product_search" || value === "general_agriculture") {
    return value;
  }
  throw new Error("Krishi AI returned invalid batch results.");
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
    }>("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ conversationId, messages }),
    });

    if (typeof data?.reply !== "string" || !data.reply.trim()) {
      throw new Error("Krishi AI returned an empty response.");
    }
    const intent = parseChatIntent(data.intent);
    if (!Array.isArray(data.batches) || !data.batches.every(isAiBatchResult)) {
      throw new Error("Krishi AI returned invalid batch results.");
    }
    return {
      reply: data.reply,
      intent,
      batches: data.batches,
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
      ...(m.batches?.every(isAiBatchResult) ? { batches: m.batches } : {}),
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
