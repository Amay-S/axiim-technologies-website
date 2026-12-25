"use client";

import { useSyncExternalStore } from "react";
import { readTheme, saveTheme, subscribeTheme } from "@/lib/theme";

/** One button that switches between dark and light. The icon turns as it changes. */
export function ThemeButton({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "dark" as const);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => saveTheme(next)}
      aria-label={`Switch to ${next} theme`}
      className={`theme-button grid size-11 shrink-0 place-items-center rounded-sm ${className}`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 22 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
      >
        <g className="theme-sun">
          <circle cx="11" cy="11" r="4" />
          <path d="M11 1.5v2.5M11 18v2.5M1.5 11H4M18 11h2.5M4.28 4.28l1.77 1.77M15.95 15.95l1.77 1.77M4.28 17.72l1.77-1.77M15.95 6.05l1.77-1.77" />
        </g>
        <path className="theme-moon" d="M18.5 12.9A8 8 0 1 1 9.1 3.5a6.4 6.4 0 0 0 9.4 9.4Z" />
      </svg>
    </button>
  );
}
