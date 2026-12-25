"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { MessageSquarePlus, RefreshCw, Trash2, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { Conversation } from "@/lib/ai-assistant/types";

interface KrishiAiHistoryProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onDelete: (id: string) => void;
  /** Rendered when used inside the mobile Sheet (which has no close button of its own). */
  onClose?: () => void;
  historyLoadError: boolean;
  isLoadingHistory: boolean;
  onRetryLoad: () => void;
}

function formatDate(iso: string, locale: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(date);
}

/**
 * Previous conversations (stored on this device only). Shared by the
 * desktop in-panel drawer and the mobile Sheet. Deletion always asks first
 * (AlertDialog), matching the site-wide confirm pattern.
 */
export function KrishiAiHistory({
  conversations,
  activeConversationId,
  onSelect,
  onNewChat,
  onDelete,
  onClose,
  historyLoadError,
  isLoadingHistory,
  onRetryLoad,
}: KrishiAiHistoryProps) {
  const t = useTranslations("aiAssistant");
  const locale = useLocale();
  const [pendingDeleteId, setPendingDeleteId] = React.useState<string | null>(null);
  const pendingDelete = conversations.find((c) => c.id === pendingDeleteId) ?? null;

  const confirmDelete = () => {
    if (!pendingDeleteId) return;
    onDelete(pendingDeleteId);
    setPendingDeleteId(null);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <h3 className="font-display text-base font-semibold text-foreground">{t("chats")}</h3>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onNewChat}
            className="h-9 gap-1.5 px-3 text-brand-900 hover:bg-brand-100 focus-visible:ring-brand-700"
          >
            <MessageSquarePlus aria-hidden className="size-4" />
            {t("newChat")}
          </Button>
          {onClose ? (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onClose}
              aria-label={t("closeHistory")}
              className="size-9 shrink-0 text-ink hover:bg-brand-100 focus-visible:ring-brand-700"
            >
              <X aria-hidden className="size-4" />
            </Button>
          ) : null}
        </div>
      </div>
      <Separator className="bg-line" />

      {historyLoadError ? (
        <div
          role="alert"
          className="mx-3 mt-3 rounded-xl border border-line bg-destructive-soft p-3"
        >
          <p className="text-sm leading-5 text-destructive">
            {t("historyLoadError")}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRetryLoad}
            disabled={isLoadingHistory}
            className="mt-1 h-8 gap-1.5 px-2 text-brand-900 hover:bg-background focus-visible:ring-brand-700"
          >
            <RefreshCw aria-hidden className="size-3.5" />
            {isLoadingHistory ? t("loading") : t("tryAgain")}
          </Button>
        </div>
      ) : null}

      <div
        className="min-h-0 flex-1 overflow-y-auto px-2 py-2 [scrollbar-width:thin]"
        data-lenis-prevent
      >
        {conversations.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm leading-6 text-muted-foreground">
            {t("noSavedConversations")}
            <br />
            {t("startFirstChat")}
          </p>
        ) : (
          <ul className="flex flex-col gap-1" aria-label={t("previousConversations")}>
            {[...conversations]
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
              .map((conversation) => {
                const isActive = conversation.id === activeConversationId;
                return (
                  <li key={conversation.id}>
                    <div
                      className={cn(
                        "group flex items-center gap-1 rounded-lg px-2 transition-colors duration-150",
                        isActive ? "bg-brand-100" : "hover:bg-background",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(conversation.id)}
                        aria-current={isActive ? "true" : undefined}
                        className="flex min-h-11 min-w-0 flex-1 flex-col items-start justify-center rounded-lg py-2 text-left focus-visible:ring-2 focus-visible:ring-brand-700 focus-visible:outline-none"
                      >
                        <span
                          className={cn(
                            "w-full truncate text-sm",
                            isActive ? "font-semibold text-brand-900" : "font-medium text-ink",
                          )}
                        >
                          {conversation.title}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(conversation.updatedAt, locale)}
                          {conversation.messages.length > 0
                            ? ` · ${t("messageCount", { count: conversation.messages.length })}`
                            : ""}
                        </span>
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setPendingDeleteId(conversation.id)}
                        aria-label={t("deleteConversationLabel", { title: conversation.title })}
                        className="shrink-0 text-muted-foreground hover:bg-destructive-soft hover:text-destructive focus-visible:ring-brand-700"
                      >
                        <Trash2 aria-hidden className="size-4" />
                      </Button>
                    </div>
                  </li>
                );
              })}
          </ul>
        )}
      </div>

      <p className="px-4 py-3 text-[11px] leading-4 text-muted-foreground">
        {t("localStorageNote")}
      </p>

      <AlertDialog
        open={pendingDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteDescription", { title: pendingDelete?.title ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
