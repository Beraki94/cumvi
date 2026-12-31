"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { useCumvi } from "@/lib/cumvi-store";

export function ThemeToggleButton({
  lightOnDark = false,
}: {
  lightOnDark?: boolean;
}) {
  const { uiMode, toggleUiMode } = useCumvi();

  return (
    <button
      type="button"
      onClick={toggleUiMode}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-[12px] border transition ${
        lightOnDark
          ? "border-white/20 bg-white/10 text-white hover:bg-white/20"
          : "border-[#D5D9E8] dark:border-[#2C3354] bg-[#EEF0F6] dark:bg-[#2C3354]/60 text-[#12162A] dark:text-white hover:bg-[#D5D9E8] dark:hover:bg-[#2C3354]"
      }`}
      aria-label="Toggle Light and Dark Mode"
      title={uiMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {uiMode === "dark" ? (
        <Sun className="h-4 w-4 text-[#F5B82E]" strokeWidth={2} />
      ) : (
        <Moon className="h-4 w-4" strokeWidth={2} />
      )}
    </button>
  );
}
