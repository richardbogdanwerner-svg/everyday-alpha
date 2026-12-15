"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import { WorkspaceProvider } from "@/features/workspace/store";
import { CommandPalette } from "@/features/search/command-palette";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <WorkspaceProvider>
        {children}
        <CommandPalette />
      </WorkspaceProvider>
    </ThemeProvider>
  );
}
