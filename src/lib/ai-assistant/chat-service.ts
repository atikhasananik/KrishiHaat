import type { ChatMessageInput, SendChatResult } from "./types";

/**
 * Chat transport seam. The UI and the conversation hook depend only on this
 * interface; the implementation (`groq-chat-service.ts`) talks to this
 * app's own Express backend (login required, ADR-007), which is the only
 * place the Groq SDK and its API key exist.
 */
export interface ChatService {
  send(messages: ChatMessageInput[], conversationId: string): Promise<SendChatResult>;
}
