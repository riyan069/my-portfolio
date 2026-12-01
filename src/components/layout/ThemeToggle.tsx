"use client";

import { toggleTheme, useTheme } from "@/lib/theme";
import { haptic } from "@/lib/haptics";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useTheme();
  return (
    <button
      type="button"
      onClick={() => {
        haptic(6);
        toggleTheme();
      }}
      aria-label={theme === "light" ? "Switch to dark theme" : "Switch to light theme"}
      className={`grid size-10 place-items-center rounded-full text-muted transition-colors hover:text-fg active:scale-90 ${className}`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 3.75a8.25 8.25 0 0 1 0 16.5z"
          fill="currentColor"
          className="origin-center transition-transform duration-500"
          style={{ transform: theme === "light" ? "rotate(180deg)" : "none" }}
        />
      </svg>
    </button>
  );
}
