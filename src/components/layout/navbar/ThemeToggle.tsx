"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeValue = (typeof THEME_OPTIONS)[number]["value"];

/**
 * Shared Light / Dark / System theme switcher used in the public navbar
 * and the dashboard header. The trigger shows the active mode's icon and
 * opens an accessible radio menu; a mounted guard keeps the server and
 * first client render identical (no hydration mismatch).
 */
const subscribe = () => () => {};

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  // True after hydration only: server and first client render both use the
  // System icon, so there is no hydration mismatch.
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const active =
    (mounted && THEME_OPTIONS.find((option) => option.value === theme)) ||
    THEME_OPTIONS[THEME_OPTIONS.length - 1];
  const ActiveIcon = active.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "size-11 shrink-0 text-muted-foreground hover:bg-brand-100/70 hover:text-brand-900 focus-visible:ring-2 focus-visible:ring-brand-700",
              className,
            )}
          />
        }
        aria-label={`Theme: ${active.label}. Change color theme`}
        title={`Theme: ${active.label}`}
      >
        <ActiveIcon aria-hidden className="size-5" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-44 p-1.5">
        <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
          Theme
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={active.value}
          onValueChange={(value) => {
            if (typeof value === "string") {
              setTheme(value as ThemeValue);
            }
          }}
        >
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            return (
              <DropdownMenuRadioItem
                key={option.value}
                value={option.value}
                closeOnClick
                className="cursor-pointer gap-2 px-2 py-2 text-sm"
              >
                <Icon aria-hidden className="size-4" />
                <span>{option.label}</span>
                {option.value === "system" ? (
                  <span className="sr-only"> (follow device setting)</span>
                ) : null}
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
