"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError } from "@/lib/api/client";
import type { ChatService } from "@/lib/ai-assistant/chat-service";
import {
  deleteServerConversation,
  groqChatService,
} from "@/lib/ai-assistant/groq-chat-service";
import {
  loadConversations,
  saveConversations,
} from "@/lib/ai-assistant/storage";
import {
  createId,
  deriveConversationTitle,
  MAX_CHAT_HISTORY_MESSAGES,
  MAX_CHAT_MESSAGE_LENGTH,
  type ChatMessage,
  type Conversation,
} from "@/lib/ai-assistant/types";

const ERROR_MESSAGE =
  "Something went wrong while getting a reply. Please check your connection and try again.";

/** Friendly bubble copy per backend failure (server messages pass through for 502). */
function friendlyErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "Your session has expired. Please log in again to continue.";
    }
    if (error.status === 429) {
      return "Krishi AI is receiving messages too quickly right now. Please wait a moment and try again.";
    }
    if (error.status === 502) {
      return error.message || ERROR_MESSAGE;
    }
    if (error.status === 400) {
      return "Please check your message and try again.";
    }
  }
  return ERROR_MESSAGE;
}

interface UseKrishiAiChatOptions {
  /** Defaults to the real backend transport (`groqChatService`). */
  service?: ChatService;
}

/**
 * Conversation state for Krishi AI.
 *
 * Owns the conversation list, the active conversation, and the
 * send/retry/delete flows. Transport is delegated to a `ChatService`
 * (the Express backend); each send carries the recent history so the
 * backend can answer with context while staying stateless.
 * A null `activeConversationId` represents a fresh, unsent chat (the
 * welcome state); the conversation record is created on the first message.
 */
export function useKrishiAiChat({ service = groqChatService }: UseKrishiAiChatOptions = {}) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isResponding, setIsResponding] = useState(false);

  // localStorage is client-only; load after mount so server-prerendered HTML
  // matches the first client render (no hydration tree error) and so
  // loadConversations() never runs on the server.
  // localStorage is client-only; load after mount so server-prerendered HTML
  // matches the first client render (no hydration tree error).
  useEffect(() => {
    const saved = loadConversations();
    setConversations(saved); // eslint-disable-line react-hooks/set-state-in-effect
    setActiveConversationId(saved[0]?.id ?? null);
  }, []);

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
  const activeMessages = useMemo(
    () => activeConversation?.messages ?? [],
    [activeConversation],
  );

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

      // Wire history snapshot: prior non-error messages + this user turn,
      // capped to the most recent context window the backend accepts.
      const priorMessages = activeMessages.filter((m) => m.status !== "error");
      const existingUserMessage = options?.existingUserMessageId
        ? priorMessages.find((m) => m.id === options.existingUserMessageId)
        : undefined;
      const userMessage: ChatMessage = existingUserMessage ?? {
        id: options?.existingUserMessageId ?? createId(),
        conversationId,
        role: "user",
        content: text,
        timestamp: now,
      };
      const alreadyInHistory = priorMessages.some((m) => m.id === userMessage.id);
      // Defensive wire sanitisation: restored/legacy localStorage history
      // must never trip server validation (empty or >2000-char stored
      // messages, or a transcript not ending in a user turn). UI state is
      // untouched — this only shapes the request copy.
      const historyInput: { role: ChatMessage["role"]; content: string }[] = [
        ...priorMessages,
        ...(alreadyInHistory ? [] : [userMessage]),
      ]
        .map((m) => ({
          role: m.role,
          content: m.content.trim().slice(0, MAX_CHAT_MESSAGE_LENGTH),
        }))
        .filter((m) => m.content.length > 0)
        .slice(-MAX_CHAT_HISTORY_MESSAGES);
      while (historyInput.length > 0 && historyInput[historyInput.length - 1].role !== "user") {
        historyInput.pop();
      }

      const seq = ++requestSeqRef.current;
      setIsResponding(true);

      if (!options?.existingUserMessageId) {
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
        const result = await serviceRef.current.send(historyInput, conversationId);
        if (seq !== requestSeqRef.current) return; // superseded (new chat / retry)
        appendAssistantMessage(conversationId, {
          id: createId(),
          conversationId,
          role: "assistant",
          content: result.reply,
          timestamp: new Date().toISOString(),
          intent: result.intent,
          batches: result.batches,
          ...(result.crops ? { crops: result.crops } : {}),
          ...(result.suggestions ? { suggestions: result.suggestions } : {}),
          ...(result.totalAvailableKg !== undefined
            ? { totalAvailableKg: result.totalAvailableKg }
            : {}),
        });
      } catch (error) {
        if (seq !== requestSeqRef.current) return;
        appendAssistantMessage(conversationId, {
          id: createId(),
          conversationId,
          role: "assistant",
          content: friendlyErrorMessage(error),
          timestamp: new Date().toISOString(),
          status: "error",
        });
      } finally {
        if (seq === requestSeqRef.current) {
          setIsResponding(false);
        }
      }
    },
    [activeConversationId, activeMessages, appendAssistantMessage, isResponding],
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
    requestSeqRef.current += 1; // cancel any in-flight reply
    setIsResponding(false);
    setActiveConversationId(null);
  }, []);

  const openConversation = useCallback((id: string) => {
    requestSeqRef.current += 1;
    setIsResponding(false);
    setActiveConversationId(id);
  }, []);

  /**
   * Replaces local state with the logged-in user's server-saved history
   * (ADR-007). Called by the page after `GET /ai/conversations` succeeds;
   * an empty server list keeps any local legacy chats untouched.
   */
  const hydrateConversations = useCallback((serverConversations: Conversation[]) => {
    requestSeqRef.current += 1;
    setIsResponding(false);
    setConversations(serverConversations);
    setActiveConversationId(serverConversations[0]?.id ?? null);
  }, []);

  const deleteConversation = useCallback(
    (id: string) => {
      void deleteServerConversation(id);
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
    hydrateConversations,
  };
}

export type KrishiAiChat = ReturnType<typeof useKrishiAiChat>;
