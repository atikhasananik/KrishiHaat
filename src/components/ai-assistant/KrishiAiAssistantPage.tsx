"use client";

import * as React from "react";
import { MessageSquarePlus, Sprout, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useKrishiAiChat } from "@/hooks/useKrishiAiChat";
import { KrishiAiComposer } from "./KrishiAiComposer";
import { KrishiAiHistory } from "./KrishiAiHistory";
import { KrishiAiMessageList } from "./KrishiAiMessageList";
import { CONTEXTUAL_SUGGESTIONS } from "./suggestions";

/**
 * The `/ai-assistant` page chat (P-05): a simple full-page version of the
 * floating Krishi AI widget, reusing the same hook and components.
 * Frontend-only — replies come from the development mock provider until
 * the backend endpoint lands.
 */
export function KrishiAiAssistantPage() {
  const {
    conversations,
    activeConversationId,
    activeMessages,
    isResponding,
    sendMessage,
    retryMessage,
    startNewConversation,
    openConversation,
    deleteConversation,
    clearActiveConversation,
  } = useKrishiAiChat();

  const [draft, setDraft] = React.useState("");
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const focusComposer = () => {
    window.requestAnimationFrame(() => textareaRef.current?.focus());
  };

  const handleSendDraft = () => {
    const text = draft.trim();
    if (!text || isResponding) return;
    setDraft("");
    void sendMessage(text);
    focusComposer();
  };

  const handleSuggestionSelect = (prompt: string) => {
    if (isResponding) return;
    void sendMessage(prompt);
    focusComposer();
  };

  const handleNewChat = () => {
    startNewConversation();
    setDraft("");
    focusComposer();
  };

  const historyList = (
    <KrishiAiHistory
      conversations={conversations}
      activeConversationId={activeConversationId}
      onSelect={openConversation}
      onNewChat={handleNewChat}
      onDelete={deleteConversation}
    />
  );

  return (
    <div className="grid items-stretch gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* Desktop conversation history sidebar. */}
      <aside
        aria-label="Conversation history"
        className="hidden overflow-hidden rounded-2xl border border-line bg-white lg:block"
      >
        {historyList}
      </aside>

      {/* Mobile/tablet history: collapsed until opened. */}
      <details className="overflow-hidden rounded-2xl border border-line bg-white lg:hidden">
        <summary className="flex min-h-11 cursor-pointer items-center px-4 py-3 text-sm font-medium text-ink focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none">
          Previous chats
        </summary>
        <div className="h-72 border-t border-line">{historyList}</div>
      </details>

      {/* Chat card. */}
      <div className="flex h-[min(720px,calc(100dvh-14rem))] min-h-[480px] flex-col overflow-hidden rounded-2xl border border-line bg-cream">
        <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3 sm:px-5">
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-900 text-cream"
          >
            <Sprout className="size-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[15px] font-semibold text-ink">
              Krishi AI
              <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-medium text-brand-900">
                Preview
              </span>
            </p>
            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span aria-hidden className="size-2 rounded-full bg-leaf" />
              Available
            </p>
          </div>
          {activeMessages.length > 0 ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={clearActiveConversation}
              aria-label="Clear current conversation"
              className="size-9 shrink-0 text-muted-foreground hover:bg-[#fdecea] hover:text-[#b3261e] focus-visible:ring-brand-700"
            >
              <Trash2 aria-hidden className="size-4" />
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleNewChat}
            className="h-9 gap-1.5 px-3 text-brand-900 hover:bg-brand-100 focus-visible:ring-brand-700 lg:hidden"
          >
            <MessageSquarePlus aria-hidden className="size-4" />
            New chat
          </Button>
        </div>

        <KrishiAiMessageList
          messages={activeMessages}
          isResponding={isResponding}
          onSuggestionSelect={handleSuggestionSelect}
          onRetry={retryMessage}
        />

        {activeMessages.length > 0 && !isResponding ? (
          <div
            className="flex gap-2 overflow-x-auto border-t border-line bg-cream px-3 py-2 [scrollbar-width:none] sm:px-4"
            role="group"
            aria-label="Suggested questions"
          >
            {CONTEXTUAL_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion.label}
                type="button"
                onClick={() => handleSuggestionSelect(suggestion.prompt)}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-line bg-white px-3 text-[13px] font-medium whitespace-nowrap text-ink transition-colors duration-150 hover:border-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
              >
                <suggestion.icon aria-hidden className="size-3.5 text-brand-700" />
                {suggestion.label}
              </button>
            ))}
          </div>
        ) : null}

        <KrishiAiComposer
          value={draft}
          onChange={setDraft}
          onSend={handleSendDraft}
          isResponding={isResponding}
          textareaRef={textareaRef}
        />
      </div>
    </div>
  );
}
