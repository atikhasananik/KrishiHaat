"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatService } from "@/lib/ai-assistant/chat-service";
import { mockChatService } from "@/lib/ai-assistant/mock-chat-service";
import {
  loadConversations,
  saveConversations,
} from "@/lib/ai-assistant/storage";
import {
  createId,
  deriveConversationTitle,
  MAX_CHAT_MESSAGE_LENGTH,
  type ChatMessage,
  type Conversation,
} from "@/lib/ai-assistant/types";

const ERROR_MESSAGE =
  "Something went wrong while getting a reply. Please check your connection and try again.";

interface UseKrishiAiChatOptions {
  /** Defaults to the development-only mock provider. */
  service?: ChatService;
}

/**
 * Conversation state for Krishi AI (frontend-only phase).
 *
 * Owns the conversation list, the active conversation, and the
 * send/retry/delete flows. Transport is delegated to a `ChatService`, so
 * swapping the mock for the real backend later changes one injection point.
 * A null `activeConversationId` represents a fresh, unsent chat (the
 * welcome state); the conversation record is created on the first message.
 */
export function useKrishiAiChat({ service = mockChatService }: UseKrishiAiChatOptions = {}) {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    () => loadConversations()[0]?.id ?? null,
  );
  const [isResponding, setIsResponding] = useState(false);

  const requestSeqRef = useRef(0);
  const serviceRef = useRef(service);

  useEffect(() => {
    serviceRef.current = service;
  }, [service]);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const activeConversation =
    conversations.find((c) => c.id === activeConversationId) ?? null;
  const activeMessages = activeConversation?.messages ?? [];

  const appendAssistantMessage = useCallback(
    (conversationId: string, message: ChatMessage) => {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? { ...c, messages: [...c.messages, message], updatedAt: message.timestamp }
            : c,
        ),
      );
    },
    [],
  );

  const sendMessage = useCallback(
    async (
      rawText: string,
      options?: { existingUserMessageId?: string; conversationId?: string },
    ) => {
      const text = rawText.trim().slice(0, MAX_CHAT_MESSAGE_LENGTH);
      if (!text || isResponding) return;

      const now = new Date().toISOString();
      const conversationId = options?.conversationId ?? activeConversationId ?? createId();
      const isNewConversation = !options?.conversationId && !activeConversationId;

      const seq = ++requestSeqRef.current;
      setIsResponding(true);

      if (!options?.existingUserMessageId) {
        const userMessage: ChatMessage = {
          id: createId(),
          conversationId,
          role: "user",
          content: text,
          timestamp: now,
        };
        setConversations((prev) => {
          if (isNewConversation) {
            const conversation: Conversation = {
              id: conversationId,
              title: deriveConversationTitle(text),
              messages: [userMessage],
              createdAt: now,
              updatedAt: now,
            };
            return [conversation, ...prev];
          }
          return prev.map((c) =>
            c.id === conversationId
              ? { ...c, messages: [...c.messages, userMessage], updatedAt: now }
              : c,
          );
        });
        setActiveConversationId(conversationId);
      }

      try {
        const result = await serviceRef.current.send({ message: text, conversationId });
        if (seq !== requestSeqRef.current) return; // superseded (new chat / retry)
        appendAssistantMessage(conversationId, {
          id: createId(),
          conversationId: result.conversationId || conversationId,
          role: "assistant",
          content: result.reply,
          timestamp: new Date().toISOString(),
        });
      } catch {
        if (seq !== requestSeqRef.current) return;
        appendAssistantMessage(conversationId, {
          id: createId(),
          conversationId,
          role: "assistant",
          content: ERROR_MESSAGE,
          timestamp: new Date().toISOString(),
          status: "error",
        });
      } finally {
        if (seq === requestSeqRef.current) {
          setIsResponding(false);
        }
      }
    },
    [activeConversationId, appendAssistantMessage, isResponding],
  );

  /** Removes an error bubble and re-asks its preceding user message. */
  const retryMessage = useCallback(
    (errorMessageId: string) => {
      const conversation = conversations.find((c) =>
        c.messages.some((m) => m.id === errorMessageId),
      );
      if (!conversation || isResponding) return;

      const index = conversation.messages.findIndex((m) => m.id === errorMessageId);
      const precedingUser = [...conversation.messages.slice(0, index)]
        .reverse()
        .find((m) => m.role === "user");
      if (!precedingUser) return;

      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversation.id
            ? { ...c, messages: c.messages.filter((m) => m.id !== errorMessageId) }
            : c,
        ),
      );
      void sendMessage(precedingUser.content, {
        existingUserMessageId: precedingUser.id,
        conversationId: conversation.id,
      });
    },
    [conversations, isResponding, sendMessage],
  );

  const startNewConversation = useCallback(() => {
    requestSeqRef.current += 1; // cancel any in-flight mock reply
    setIsResponding(false);
    setActiveConversationId(null);
  }, []);

  const openConversation = useCallback((id: string) => {
    requestSeqRef.current += 1;
    setIsResponding(false);
    setActiveConversationId(id);
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (id === activeConversationId) {
        requestSeqRef.current += 1;
        setIsResponding(false);
        setActiveConversationId(null);
      }
    },
    [activeConversationId],
  );

  const clearActiveConversation = useCallback(() => {
    if (!activeConversationId) return;
    deleteConversation(activeConversationId);
  }, [activeConversationId, deleteConversation]);

  return {
    conversations,
    activeConversation,
    activeConversationId,
    activeMessages,
    isResponding,
    sendMessage,
    retryMessage,
    startNewConversation,
    openConversation,
    deleteConversation,
    clearActiveConversation,
  };
}

export type KrishiAiChat = ReturnType<typeof useKrishiAiChat>;
