/**
 * Krishi AI chat types (frontend-only phase).
 *
 * Provider-agnostic by design: the shape mirrors the documented
 * `POST /api/v1/ai/chat` contract (API-SPEC §5) so a real backend service
 * can replace the mock provider without touching the UI. No provider name,
 * API key, or endpoint is referenced here.
 */

export type ChatRole = "user" | "assistant";

export type ChatMessageStatus = "sending" | "error";

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: ChatRole;
  content: string;
  /** ISO 8601 timestamp. */
  timestamp: string;
  status?: ChatMessageStatus;
}

export interface Conversation {
  id: string;
  /** Derived from the first user message; shown in history. */
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface SendChatInput {
  message: string;
  conversationId?: string;
}

export interface SendChatResult {
  reply: string;
  conversationId: string;
}

/** Maximum message length, aligned with API-SPEC §5 (1..2000 chars). */
export const MAX_CHAT_MESSAGE_LENGTH = 2000;

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function deriveConversationTitle(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  return trimmed.length > 42 ? `${trimmed.slice(0, 42)}…` : trimmed || "New conversation";
}
