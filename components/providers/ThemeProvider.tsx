"use client";

/**
 * components/providers/ThemeProvider.tsx
 * next-themes wrapper — Zenith is always dark, no toggle.
 */

import React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      forcedTheme="dark"   /* No light mode */
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
