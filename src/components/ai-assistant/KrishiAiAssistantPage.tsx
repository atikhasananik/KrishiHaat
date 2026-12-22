"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { PanelLeft, SquarePen, Trash2, Wheat, X } from "lucide-react";
import { useSession } from "@/lib/auth/auth-client";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { useKrishiAiChat } from "@/hooks/useKrishiAiChat";
import { fetchServerConversations } from "@/lib/ai-assistant/groq-chat-service";
import { cn } from "@/lib/utils";
import { KrishiAiComposer } from "./KrishiAiComposer";
import { KrishiAiHistory } from "./KrishiAiHistory";
import { KrishiAiMessageList } from "./KrishiAiMessageList";
import { KrishiAiWelcome } from "./KrishiAiWelcome";
import { WELCOME_SUGGESTIONS } from "./suggestions";

/**
 * `/ai-assistant` (P-05) — ChatGPT-style full-height chat, on the site theme
 * (cream ground, white sidebar, brand-900 primary action, Sora greeting).
 * Empty state centers greeting → composer → suggestions; once chatting,
 * the composer pins to the bottom. Login-only (ADR-007): replies come from
 * the Groq-backed `POST /api/v1/ai/chat` endpoint and chats are saved to
 * the signed-in user's account (server history hydrates this page).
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
    hydrateConversations,
  } = useKrishiAiChat();

  const [draft, setDraft] = React.useState("");
  const [mobileHistoryOpen, setMobileHistoryOpen] = React.useState(false);
  const [historyLoadError, setHistoryLoadError] = React.useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = React.useState(false);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const historyRequestId = React.useRef(0);

  // Login-only access (ADR-007): guests get a login card, admins a notice.
  const { data: session, isPending: sessionPending } = useSession();
  const sessionUser = session?.user;
  const userRole = sessionUser?.role;
  const isAdminAccount = userRole === "admin";
  const canChat = !sessionPending && Boolean(sessionUser) && !isAdminAccount;
  const userEmail = sessionUser?.email;

  // Server history (saved chats) is the source of truth when signed in;
  // an empty server list keeps any local legacy chats untouched.
  const retryServerHistory = async () => {
    const requestId = ++historyRequestId.current;
    setIsLoadingHistory(true);
    setHistoryLoadError(false);
    try {
      const list = await fetchServerConversations();
      if (requestId !== historyRequestId.current) return;
      if (list.length > 0) hydrateConversations(list);
    } catch {
      if (requestId === historyRequestId.current) setHistoryLoadError(true);
    } finally {
      if (requestId === historyRequestId.current) setIsLoadingHistory(false);
    }
  };

  React.useEffect(() => {
    if (!userEmail || isAdminAccount) return;
    const requestId = ++historyRequestId.current;
    fetchServerConversations()
      .then((list) => {
        if (requestId !== historyRequestId.current) return;
        if (list.length > 0) hydrateConversations(list);
        setHistoryLoadError(false);
      })
      .catch(() => {
        if (requestId === historyRequestId.current) setHistoryLoadError(true);
      });
    return () => {
      historyRequestId.current += 1;
    };
  }, [userEmail, isAdminAccount, hydrateConversations]);

  const focusComposer = () => {
    // preventScroll: browser focus-reveal must not fight the list's own
    // scroll positioning (it caused visible page jumping while sending).
    window.requestAnimationFrame(() => textareaRef.current?.focus({ preventScroll: true }));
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

  // The top-bar button opens the drawer on <lg and closes it again, so
  // the same control never leaves the history stuck open off-screen.
  const toggleMobileHistory = () => setMobileHistoryOpen((value) => !value);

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
      historyLoadError={historyLoadError}
      isLoadingHistory={isLoadingHistory}
      onRetryLoad={retryServerHistory}
    />
  );

  const iconButtonClass =
    "size-9 shrink-0 text-ink hover:bg-brand-100 hover:text-brand-900 focus-visible:ring-brand-700";

  const gateShellClass = "flex min-h-0 flex-1 items-center justify-center px-4";
  const loginGate = (
    <div className={gateShellClass}>
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 text-center sm:p-8">
        <span
          aria-hidden
          className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary text-cream"
        >
          <Wheat className="size-6" />
        </span>
        <h2 className="font-display mt-4 text-xl font-semibold text-foreground">
          Log in to chat with Krishi AI
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Krishi AI is available to logged-in buyers and farmers. Your
          conversations are saved to your account.
        </p>
        <Button
          render={<Link href="/login?returnTo=/ai-assistant" />}
          className="mt-5 h-11 w-full bg-primary text-white hover:bg-brand-950 focus-visible:ring-brand-700"
        >
          Log in
        </Button>
      </div>
    </div>
  );

  const adminNotice = (
    <div className={gateShellClass}>
      <div className="w-full max-w-md rounded-2xl border border-line bg-card p-6 text-center sm:p-8">
        <span
          aria-hidden
          className="mx-auto flex size-12 items-center justify-center rounded-full bg-primary text-cream"
        >
          <Wheat className="size-6" />
        </span>
        <h2 className="font-display mt-4 text-xl font-semibold text-foreground">
          Krishi AI is for buyers and farmers
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          This account is an admin account, so chat is disabled here. Use the
          admin dashboard to manage crops, users, and harvests.
        </p>
        <Button
          render={<Link href="/dashboard/admin" />}
          variant="ghost"
          className="mt-5 h-11 w-full text-brand-900 hover:bg-brand-100 focus-visible:ring-brand-700"
        >
          Go to Admin Dashboard
        </Button>
      </div>
    </div>
  );

  const sessionLoading = (
    <div className={gateShellClass}>
      <p role="status" className="text-sm text-muted-foreground">
        Loading…
      </p>
    </div>
  );

  return (
    <div className="flex h-[calc(100dvh-4rem)] min-h-0 w-full bg-background text-ink">
      {/* Desktop history sidebar (always visible at lg+; the drawer
          handles narrower screens). */}
      {canChat ? (
        <motion.aside
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduceMotion ? 0.12 : 0.22, ease: "easeOut" }}
          aria-label="Conversation history"
          className="hidden w-[272px] shrink-0 flex-col border-r border-line bg-card lg:flex"
        >
          {historyList()}
        </motion.aside>
      ) : null}

      <section
        className="flex min-w-0 flex-1 flex-col overflow-hidden"
        aria-label="Krishi AI chat"
      >
        {/* Chat top bar (under the site navbar). */}
        <div className="flex h-12 shrink-0 items-center gap-1.5 px-3 sm:px-4">
          {canChat ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleMobileHistory}
              aria-label={mobileHistoryOpen ? "Close conversation history" : "Open conversation history"}
              aria-expanded={mobileHistoryOpen}
              aria-controls="krishi-ai-history-drawer"
              className={cn(iconButtonClass, "lg:hidden")}
            >
              {mobileHistoryOpen ? (
                <X aria-hidden className="size-5" />
              ) : (
                <PanelLeft aria-hidden className="size-5" />
              )}
            </Button>
          ) : null}

          <p className="font-display ml-1 text-[15px] font-semibold text-foreground">
            Krishi AI
          </p>

          {canChat ? (
            <span className="ml-auto flex items-center gap-1.5">
              {activeMessages.length > 0 ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={clearActiveConversation}
                aria-label="Clear current conversation"
                className="size-9 shrink-0 text-muted-foreground hover:bg-destructive-soft hover:text-destructive focus-visible:ring-brand-700"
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
          ) : null}
        </div>

        {sessionPending ? sessionLoading : !sessionUser ? loginGate : isAdminAccount ? adminNotice : isEmpty ? (
          /* Empty state: greeting → composer → suggestions, centered. */
          <div className="min-h-0 flex-1 overflow-y-auto" data-lenis-prevent>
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
                      className="flex min-h-11 items-center gap-3 rounded-2xl border border-line bg-card px-4 py-3 text-left text-[15px] font-medium text-ink transition-colors duration-150 hover:border-brand-700 focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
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
              onSuggestion={handleSuggestionSelect}
            />

            <div className="shrink-0 px-3 pt-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
              <div className="mx-auto w-full max-w-3xl">{composer}</div>
            </div>
          </>
        )}
      </section>

      {/* Mobile/tablet history drawer. */}
      <Sheet open={mobileHistoryOpen} onOpenChange={setMobileHistoryOpen}>
        <SheetContent
          id="krishi-ai-history-drawer"
          side="left"
          showCloseButton={false}
          className="w-[85vw] max-w-xs bg-card p-0"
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
