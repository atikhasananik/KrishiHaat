import { publicFetch } from "@/lib/api/client";
import type { ChatService } from "./chat-service";
import type { ChatMessageInput } from "./types";

/**
 * Real Krishi AI transport: POSTs conversation history to our own Express
 * backend (`POST /api/v1/ai/chat`, public for guests; see API-SPEC §5).
 * The browser never calls the AI provider directly and no API key exists
 * on the client. Failures surface as ApiError (status + friendly server
 * message) via the shared `publicFetch` entry point.
 */
class GroqChatService implements ChatService {
  async send(messages: ChatMessageInput[]) {
    const data = await publicFetch<{ reply: string }>("/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });

    if (typeof data?.reply !== "string" || !data.reply.trim()) {
      throw new Error("Krishi AI returned an empty response.");
    }
    return { reply: data.reply };
  }
}

export const groqChatService: ChatService = new GroqChatService();
