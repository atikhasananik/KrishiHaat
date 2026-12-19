"use client";

import * as React from "react";
import { Minus, MoreVertical, PanelLeft, Sprout, SquarePen, Trash2, X } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface KrishiAiHeaderProps {
  historyOpen: boolean;
  canClear: boolean;
  onToggleHistory: () => void;
  onNewChat: () => void;
  onClearConversation: () => void;
  onMinimize: () => void;
  onClose: () => void;
  closeButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

const iconButtonClass =
  "size-9 shrink-0 rounded-full text-cream hover:bg-white/10 hover:text-cream focus-visible:ring-2 focus-visible:ring-cream focus-visible:ring-offset-0";

/**
 * Krishi AI panel header: brand block on deep forest, availability status,
 * and compact conversation actions. Minimize is desktop-only (mobile uses
 * the full-screen close).
 */
export function KrishiAiHeader({
  historyOpen,
  canClear,
  onToggleHistory,
  onNewChat,
  onClearConversation,
  onMinimize,
  onClose,
  closeButtonRef,
}: KrishiAiHeaderProps) {
  return (
    <header className="flex items-center gap-3 bg-brand-950 px-4 py-3.5 text-cream sm:px-5">
      <Avatar className="size-10 shrink-0" aria-hidden>
        <AvatarFallback className="bg-cream text-brand-900">
          <Sprout className="size-5" aria-hidden />
        </AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2 className="font-display truncate text-base leading-5 font-semibold">Krishi AI</h2>
          <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium tracking-wide text-cream">
            AI
          </span>
        </div>
        <p className="truncate text-xs leading-4 text-cream/80">
          Your intelligent agricultural companion.
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-[11px] leading-4 text-cream/75">
          <span aria-hidden className="size-2 rounded-full bg-leaf ring-2 ring-brand-950" />
          Available · Preview
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-0.5">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onToggleHistory}
                aria-label={historyOpen ? "Close conversation history" : "View conversation history"}
                aria-pressed={historyOpen}
                className={cn(iconButtonClass, historyOpen && "bg-white/15 text-cream")}
              />
            }
          >
            <PanelLeft aria-hidden className="size-[18px]" />
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {historyOpen ? "Close history" : "Conversation history"}
          </TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onNewChat}
                aria-label="New conversation"
                className={iconButtonClass}
              />
            }
          >
            <SquarePen aria-hidden className="size-[18px]" />
          </TooltipTrigger>
          <TooltipContent side="bottom">New conversation</TooltipContent>
        </Tooltip>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Conversation options"
                className={iconButtonClass}
              />
            }
          >
            <MoreVertical aria-hidden className="size-[18px]" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={6} className="w-56 p-1.5">
            <DropdownMenuItem onClick={onNewChat} className="cursor-pointer px-2.5 py-2">
              <SquarePen aria-hidden className="size-4" />
              New conversation
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={!canClear}
              onClick={onClearConversation}
              className="cursor-pointer px-2.5 py-2"
            >
              <Trash2 aria-hidden className="size-4" />
              Clear current conversation
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <span className="hidden sm:inline-flex">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={onMinimize}
                  aria-label="Minimize chat"
                  className={iconButtonClass}
                />
              }
            >
              <Minus aria-hidden className="size-[18px]" />
            </TooltipTrigger>
            <TooltipContent side="bottom">Minimize</TooltipContent>
          </Tooltip>
        </span>

        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={onClose}
                aria-label="Close chat"
                ref={closeButtonRef}
                className={iconButtonClass}
              />
            }
          >
            <X aria-hidden className="size-[18px]" />
          </TooltipTrigger>
          <TooltipContent side="bottom">Close</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
