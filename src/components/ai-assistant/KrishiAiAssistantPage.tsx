"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Menu, PanelLeft, SquarePen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { useKrishiAiChat } from "@/hooks/useKrishiAiChat";
import { cn } from "@/lib/utils";
import { KrishiAiComposer } from "./KrishiAiComposer";
import { KrishiAiHistory } from "./KrishiAiHistory";
import { KrishiAiMessageList } from "./KrishiAiMessageList";
import { KrishiAiWelcome } from "./KrishiAiWelcome";
import { CONTEXTUAL_SUGGESTIONS, WELCOME_SUGGESTIONS } from "./suggestions";

/**
 * `/ai-assistant` (P-05) — ChatGPT-style full-height chat, on the site theme
 * (cream ground, white sidebar, brand-900 primary action, Sora greeting).
 * Empty state centers greeting → composer → suggestions; once chatting,
 * the composer pins to the bottom. Frontend-only: replies come from the
 * development mock provider until the backend endpoint lands.
 */
export function KrishiAiAssistantPage() {
  const reduceMotion = useReducedMotion() ?? false;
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
  const [sidebarOpen, setSidebarOpen] = React.useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = React.useState(false);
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
    setMobileHistoryOpen(false);
    focusComposer();
  };

  const handleSelectConversation = (id: string) => {
    openConversation(id);
    setMobileHistoryOpen(false);
    focusComposer();
  };

  const isEmpty = activeMessages.length === 0 && !isResponding;

  const composer = (
    <KrishiAiComposer
      value={draft}
      onChange={setDraft}
      onSend={handleSendDraft}
      isResponding={isResponding}
      textareaRef={textareaRef}
    />
  );

  const historyList = (onClose?: () => void) => (
    <KrishiAiHistory
      conversations={conversations}
      activeConversationId={activeConversationId}
      onSelect={handleSelectConversation}
      onNewChat={handleNewChat}
      onDelete={deleteConversation}
      onClose={onClose}
    />
  );

  const iconButtonClass =
    "size-9 shrink-0 text-ink hover:bg-brand-100 hover:text-brand-900 focus-visible:ring-brand-700";

  return (
    <div className="flex h-[calc(100dvh-4rem)] min-h-0 w-full bg-cream text-ink">
      {/* Desktop sidebar (collapsible). */}
      {sidebarOpen ? (
        <motion.aside
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.22, ease: "easeOut" }}
          aria-label="Conversation history"
          className="hidden w-[272px] shrink-0 flex-col border-r border-line bg-white lg:flex"
        >
          {historyList()}
        </motion.aside>
      ) : null}

      <section className="flex min-w-0 flex-1 flex-col" aria-label="Krishi AI chat">
        {/* Chat top bar (under the site navbar). */}
        <div className="flex h-12 shrink-0 items-center gap-1.5 px-3 sm:px-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileHistoryOpen(true)}
            aria-label="Open conversation history"
            className={cn(iconButtonClass, "lg:hidden")}
          >
            <Menu aria-hidden className="size-5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen((value) => !value)}
            aria-label={sidebarOpen ? "Hide sidebar" : "Show sidebar"}
            aria-expanded={sidebarOpen}
            className={cn(iconButtonClass, "hidden lg:inline-flex")}
          >
            <PanelLeft aria-hidden className="size-5" />
          </Button>

          <p className="font-display ml-1 flex items-center gap-2 text-[15px] font-semibold text-brand-950">
            Krishi AI
            <span className="rounded-full bg-sand px-2 py-0.5 text-[10px] font-medium text-brand-900">
              Preview
            </span>
          </p>

          <span className="ml-auto flex items-center gap-1.5">
            {activeMessages.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={clearActiveConversation}
                aria-label="Clear current conversation"
                className="size-9 shrink-0 text-muted-foreground hover:bg-[#fdecea] hover:text-[#b3261e] focus-visible:ring-brand-700"
              >
                <Trash2 aria-hidden className="size-[18px]" />
              </Button>
            ) : null}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleNewChat}
              aria-label="New chat"
              className="h-9 gap-1.5 px-2.5 text-brand-900 hover:bg-brand-100 focus-visible:ring-brand-700 sm:px-3"
            >
              <SquarePen aria-hidden className="size-[18px]" />
              <span className="hidden sm:inline">New chat</span>
            </Button>
          </span>
        </div>

        {isEmpty ? (
          /* Empty state: greeting → composer → suggestions, centered. */
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex w-full max-w-3xl flex-col px-4 pt-[14dvh] pb-10 sm:px-6">
              <KrishiAiWelcome />
              <div className="mt-7">{composer}</div>
              <div
                className="mt-5 grid gap-2.5 sm:grid-cols-2"
                role="group"
                aria-label="Suggested questions"
              >
                {WELCOME_SUGGESTIONS.map((suggestion) => {
                  const Icon = suggestion.icon;
                  return (
                    <button
                      key={suggestion.label}
                      type="button"
                      onClick={() => handleSuggestionSelect(suggestion.prompt)}
                      className="flex min-h-11 items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left text-[15px] font-medium text-ink transition-colors duration-150 hover:border-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
                    >
                      <span
                        aria-hidden
                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-900"
                      >
                        <Icon className="size-4" />
                      </span>
                      {suggestion.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <>
            <KrishiAiMessageList
              messages={activeMessages}
              isResponding={isResponding}
              onRetry={retryMessage}
            />

            {activeMessages.length > 0 && !isResponding ? (
              <div className="shrink-0 px-3 sm:px-6">
                <div
                  className="mx-auto flex w-full max-w-3xl gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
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
              </div>
            ) : null}

            <div className="shrink-0 px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
              <div className="mx-auto w-full max-w-3xl">{composer}</div>
            </div>
          </>
        )}
      </section>

      {/* Mobile/tablet history drawer. */}
      <Sheet open={mobileHistoryOpen} onOpenChange={setMobileHistoryOpen}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="w-[85vw] max-w-xs bg-white p-0"
        >
          <SheetTitle className="sr-only">Conversation history</SheetTitle>
          <SheetDescription className="sr-only">
            Your saved Krishi AI conversations on this device.
          </SheetDescription>
          {historyList(() => setMobileHistoryOpen(false))}
        </SheetContent>
      </Sheet>
    </div>
  );
}
