/**
 * Krishi AI chat types.
 *
 * The wire shape mirrors `POST /api/v1/ai/chat` (API-SPEC §5): the client
 * sends conversation history (`user`/`assistant` only — the system prompt
 * is server-owned) and receives a reply plus validated public batch results.
 * No provider name, API key, or endpoint is referenced in UI code.
 */

import type { BatchCardData } from "@/lib/api";

export type ChatRole = "user" | "assistant";
export type ChatIntent =
  | "product_search"
  | "crop_search"
  | "farm_search"
  | "marketplace_discovery"
  | "general_agriculture"
  | "platform_help"
  | "general_conversation"
  | "identity"
  | "unclear";

/** One crop with live open-batch availability (mirrors server AiCropResult). */
export interface AiCropResult {
  name: string;
  category: string;
  image: string;
  batchCount: number;
  totalAvailableKg: number;
  cheapestPricePerKg: number;
}

export interface AiBatchResult extends BatchCardData {
  status: "open";
}

export type ChatMessageStatus = "sending" | "error";

export interface ChatMessage {
  id: string;
  conversationId: string;
  role: ChatRole;
  content: string;
  /** ISO 8601 timestamp. */
  timestamp: string;
  status?: ChatMessageStatus;
  intent?: ChatIntent;
  batches?: AiBatchResult[];
  crops?: AiCropResult[];
  suggestions?: string[];
  totalAvailableKg?: number;
}

export interface Conversation {
  id: string;
  /** Derived from the first user message; shown in history. */
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

/** One message in the wire history sent to the backend. */
export interface ChatMessageInput {
  role: ChatRole;
  content: string;
}

export interface SendChatResult {
  reply: string;
  intent: ChatIntent;
  batches: AiBatchResult[];
  crops?: AiCropResult[];
  suggestions?: string[];
  totalAvailableKg?: number;
}

/** Wire shape of a persisted conversation from `GET /ai/conversations`. */
export interface ServerConversationMessage {
  role: ChatRole;
  content: string;
  createdAt: string;
  intent?: ChatIntent;
  batches?: AiBatchResult[];
  crops?: AiCropResult[];
  suggestions?: string[];
  totalAvailableKg?: number;
}

export interface ServerConversation {
  conversationId: string;
  title: string;
  updatedAt: string;
  messages: ServerConversationMessage[];
}

/** Maximum message length, aligned with API-SPEC §5 (1..2000 chars). */
export const MAX_CHAT_MESSAGE_LENGTH = 2000;

/** How many recent messages are sent as context with each request. */
export const MAX_CHAT_HISTORY_MESSAGES = 20;

export function createId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function deriveConversationTitle(
  text: string,
  emptyFallback: string,
): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  return trimmed.length > 42 ? `${trimmed.slice(0, 42)}…` : trimmed || emptyFallback;
}

export function isAiCropResult(value: unknown): value is AiCropResult {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const crop = value as Record<string, unknown>;
  return (
    typeof crop.name === "string" &&
    crop.name.length > 0 &&
    typeof crop.category === "string" &&
    typeof crop.image === "string" &&
    Number.isFinite(crop.batchCount) &&
    Number.isFinite(crop.totalAvailableKg) &&
    Number.isFinite(crop.cheapestPricePerKg)
  );
}

export function isAiBatchResult(value: unknown): value is AiBatchResult {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }
  const batch = value as Record<string, unknown>;
  return (
    typeof batch._id === "string" &&
    /^[a-f\d]{24}$/i.test(batch._id) &&
    typeof batch.title === "string" &&
    typeof batch.cropName === "string" &&
    typeof batch.category === "string" &&
    typeof batch.image === "string" &&
    typeof batch.district === "string" &&
    typeof batch.harvestDate === "string" &&
    Number.isFinite(batch.totalKg) &&
    Number.isFinite(batch.availableKg) &&
    Number.isFinite(batch.pricePerKg) &&
    Number.isFinite(batch.minOrderKg) &&
    Number.isFinite(batch.deliveryCharge) &&
    typeof batch.farmName === "string" &&
    Number.isFinite(batch.averageRating) &&
    Number.isFinite(batch.totalReviews) &&
    batch.soldOut === false &&
    batch.status === "open"
  );
}
