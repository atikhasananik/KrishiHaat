"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * App-wide Light / Dark / System theme provider (default: System).
 * next-themes writes the resolved `.dark` class to <html> before paint
 * (blocking inline script) and persists the preference in localStorage,
 * so there is no flash or hydration mismatch; transitions are disabled
 * while the theme swaps to avoid animating the whole page.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="krishihaat-theme"
    >
      {children}
    </NextThemesProvider>
  );
}
