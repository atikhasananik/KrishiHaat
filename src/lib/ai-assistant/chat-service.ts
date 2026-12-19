import type { SendChatInput, SendChatResult } from "./types";

/**
 * Chat service seam.
 *
 * The UI and the conversation hook depend only on this interface.
 * Phase 1 injects the development-only `MockChatService`
 * (see ./mock-chat-service). A later backend phase injects a service backed
 * by `lib/api.ts` calling this app's own server endpoint — the browser never
 * calls an AI provider directly, and no secret ever reaches the client.
 */
export interface ChatService {
  send(input: SendChatInput): Promise<SendChatResult>;
}
