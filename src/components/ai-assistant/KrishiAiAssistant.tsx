"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Sprout, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useIsMobile } from "@/hooks/use-mobile";
import { useKrishiAiChat } from "@/hooks/useKrishiAiChat";
import { KrishiAiComposer } from "./KrishiAiComposer";
import { KrishiAiHeader } from "./KrishiAiHeader";
import { KrishiAiHistory } from "./KrishiAiHistory";
import { KrishiAiMessageList } from "./KrishiAiMessageList";
import { CONTEXTUAL_SUGGESTIONS } from "./suggestions";

const PANEL_ID = "krishi-ai-panel";

/**
 * Krishi AI — floating assistant entry point and chat panel.
 *
 * Mounted once in the public layout. Desktop/tablet: anchored panel above
 * the launcher with an in-panel history drawer. Mobile: full-screen panel
 * with history in a Sheet. Open/close is a single purpose-bound Motion
 * transition (instant under reduced motion, DESIGN-DIRECTION §22).
 */
export function KrishiAiAssistant() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion() ?? false;
  const isMobile = useIsMobile();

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

  const [open, setOpen] = React.useState(false);
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [draft, setDraft] = React.useState("");

  const launcherRef = React.useRef<HTMLButtonElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);

  const focusComposer = React.useCallback(() => {
    window.requestAnimationFrame(() => textareaRef.current?.focus());
  }, []);

  const closePanel = React.useCallback(() => {
    setOpen(false);
    setHistoryOpen(false);
    window.requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  // Focus management on open: composer on wider screens; the close button
  // first on phones so the on-screen keyboard doesn't pop uninvited.
  React.useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      if (window.matchMedia("(min-width: 640px)").matches) {
        textareaRef.current?.focus();
      } else {
        closeButtonRef.current?.focus();
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Escape closes and returns focus to the launcher.
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePanel();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closePanel]);

  // The full-screen mobile panel locks background scroll.
  React.useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 639px)").matches) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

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
    setHistoryOpen(false);
    setDraft("");
    focusComposer();
  };

  const handleSelectConversation = (id: string) => {
    openConversation(id);
    setHistoryOpen(false);
    focusComposer();
  };

  const historyList = (
    <KrishiAiHistory
      conversations={conversations}
      activeConversationId={activeConversationId}
      onSelect={handleSelectConversation}
      onNewChat={handleNewChat}
      onDelete={deleteConversation}
      onClose={isMobile ? () => setHistoryOpen(false) : undefined}
    />
  );

  // The dedicated /ai-assistant page hosts the chat itself; don't duplicate
  // it with the floating widget there.
  if (pathname === "/ai-assistant") return null;

  return (
    <TooltipProvider delay={250}>
      {/* Launcher — stacked above BackToTopButton (right-5 bottom-5, size-11). */}
      <motion.div
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0.15 : 0.3, ease: "easeOut" }}
        className="fixed right-5 bottom-[4.75rem] z-40 lg:right-6 lg:bottom-[5.25rem]"
      >
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                size="icon-lg"
                ref={launcherRef}
                onClick={() => (open ? closePanel() : setOpen(true))}
                aria-label={open ? "Close Krishi AI chat" : "Ask Krishi AI"}
                aria-expanded={open}
                aria-controls={PANEL_ID}
                aria-haspopup="dialog"
                className="relative size-14 rounded-full bg-brand-900 text-cream shadow-lg shadow-brand-950/25 ring-1 ring-ink/10 hover:bg-brand-950 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:ring-offset-2"
              />
            }
          >
            {open ? (
              <X aria-hidden className="size-6" />
            ) : (
              <>
                <Sprout aria-hidden className="size-6" />
                <span
                  aria-hidden
                  className="absolute top-0.5 right-0.5 size-3 rounded-full bg-leaf ring-2 ring-cream"
                />
              </>
            )}
          </TooltipTrigger>
          <TooltipContent side="left">{open ? "Close chat" : "Ask Krishi AI"}</TooltipContent>
        </Tooltip>
      </motion.div>

      <AnimatePresence>
        {open ? (
          <motion.section
            id={PANEL_ID}
            role="dialog"
            aria-modal={isMobile}
            aria-label="Krishi AI assistant"
            initial={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 14, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 10, scale: 0.98 }
            }
            transition={{ duration: reduceMotion ? 0.15 : 0.28, ease: "easeOut" }}
            className="fixed inset-0 z-40 flex h-[100dvh] flex-col overflow-hidden bg-cream text-ink shadow-2xl shadow-brand-950/25 ring-1 ring-ink/10 origin-bottom-right sm:inset-auto sm:right-6 sm:bottom-40 sm:h-[min(640px,calc(100dvh-11rem))] sm:w-[min(92vw,420px)] sm:rounded-2xl lg:right-6"
          >
            <KrishiAiHeader
              historyOpen={historyOpen}
              canClear={activeMessages.length > 0}
              onToggleHistory={() => setHistoryOpen((value) => !value)}
              onNewChat={handleNewChat}
              onClearConversation={clearActiveConversation}
              onMinimize={closePanel}
              onClose={closePanel}
              closeButtonRef={closeButtonRef}
            />

            <div className="relative flex min-h-0 flex-1 flex-col">
              <KrishiAiMessageList
                messages={activeMessages}
                isResponding={isResponding}
                onSuggestionSelect={handleSuggestionSelect}
                onRetry={retryMessage}
              />

              {/* Desktop/tablet: history drawer inside the panel. */}
              {!isMobile && historyOpen ? (
                <motion.aside
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: reduceMotion ? 0.12 : 0.22, ease: "easeOut" }}
                  aria-label="Conversation history"
                  className="absolute inset-y-0 left-0 z-10 w-[min(78%,280px)] border-r border-line shadow-xl shadow-brand-950/10"
                >
                  {historyList}
                </motion.aside>
              ) : null}
            </div>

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

            {/* Mobile: history as a left Sheet over the full-screen panel. */}
            {isMobile ? (
              <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
                <SheetContent
                  side="left"
                  showCloseButton={false}
                  className="w-[85vw] max-w-xs bg-white p-0"
                >
                  <SheetTitle className="sr-only">Conversation history</SheetTitle>
                  <SheetDescription className="sr-only">
                    Your saved Krishi AI conversations on this device.
                  </SheetDescription>
                  {historyList}
                </SheetContent>
              </Sheet>
            ) : null}
          </motion.section>
        ) : null}
      </AnimatePresence>
    </TooltipProvider>
  );
}
