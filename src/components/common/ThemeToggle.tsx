"use client";

import React from "react";
import { useTheme } from "../../context/ThemeContext";
import { Sun, Moon } from "lucide-react";

interface ThemeToggleProps {
  variant?: "pill" | "circle";
}

export function ThemeToggle({ variant = "pill" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();

  if (variant === "circle") {
    return (
      <button
        onClick={toggleTheme}
        type="button"
        className="w-9 h-9 rounded-full border border-theme-border bg-theme-card hover:border-orange-500/50 text-orange-500 flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer shrink-0"
        title={`Switch to ${theme === "light" ? "Obsidian Dark" : "Ice-Mist Light"} theme`}
        aria-label="Toggle Theme"
      >
        {theme === "dark" ? (
          <Moon className="w-4 h-4" />
        ) : (
          <Sun className="w-4 h-4" />
        )}
      </button>
    );
  }

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border border-theme-border bg-theme-card text-text-primary hover:border-orange-500/50 transition shadow-sm text-xs font-medium cursor-pointer"
      title={`Switch to ${theme === "light" ? "Obsidian Dark" : "Ice-Mist Light"} theme`}
      aria-label="Toggle Theme"
    >
      {theme === "light" ? (
        <>
          <Moon className="w-3.5 h-3.5 text-orange-500" />
          <span className="hidden sm:inline">Dark</span>
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5 text-orange-500" />
          <span className="hidden sm:inline">Light</span>
        </>
      )}
    </button>
  );
}
