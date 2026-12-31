"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";

export function ThemeToggleButton({ lightOnDark = false }: { lightOnDark?: boolean }) {
  const { uiMode, toggleUiMode } = useCumvi();

  return (
    <button
      type="button"
      onClick={toggleUiMode}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
        lightOnDark
          ? "border-white/25 bg-white/15 text-white hover:bg-white/25"
          : "border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-white/10 text-[#0F172A] dark:text-white hover:bg-slate-200 dark:hover:bg-white/20"
      }`}
      aria-label="Toggle Light and Dark Mode"
      title={uiMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {uiMode === "dark" ? (
        <Sun className="h-4 w-4 text-amber-400" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </button>
  );
}
