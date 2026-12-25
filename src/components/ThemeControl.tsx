"use client";

import { useSyncExternalStore } from "react";
import { readChoice, saveTheme, subscribeTheme, type ThemeChoice } from "@/lib/theme";

const options: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

const useChoice = () => useSyncExternalStore(subscribeTheme, readChoice, () => "system" as ThemeChoice);

const resolved = () => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/**
 * Header version: one button that switches between light and dark. Choosing what the
 * system already uses goes back to following it. The mobile menu has all three choices.
 */
export function ThemeButton() {
  const theme = useSyncExternalStore(subscribeTheme, resolved, () => "light" as const);
  const next = theme === "dark" ? "light" : "dark";
  const toggle = () => {
    const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    saveTheme(next === system ? "system" : next);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="grid size-11 place-items-center rounded-sm text-muted transition-colors hover:text-text"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        aria-hidden="true"
      >
        <g className="only-dark">
          <circle cx="10" cy="10" r="3.75" />
          <path d="M10 1v2.5M10 16.5V19M1 10h2.5M16.5 10H19M3.640 3.640l1.770 1.770M14.590 14.590l1.770 1.770M3.640 16.360l1.770-1.770M14.590 5.410l1.770-1.770" />
        </g>
        <path className="only-light" d="M17 11.8A7.5 7.5 0 1 1 8.2 3a6 6 0 0 0 8.8 8.8Z" />
      </svg>
    </button>
  );
}

/** Mobile menu version: three large, always visible choices. */
export function ThemeRadios() {
  const choice = useChoice();
  return (
    <fieldset>
      <legend className="mb-3 text-base text-muted">Color theme</legend>
      <div className="grid grid-cols-3 rounded-md border border-field">
        {options.map((o) => (
          <label
            key={o.value}
            className="flex min-h-12 cursor-pointer items-center justify-center rounded-sm font-medium has-checked:bg-text has-checked:text-background has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-link"
          >
            <input
              type="radio"
              name="theme"
              value={o.value}
              checked={choice === o.value}
              onChange={() => saveTheme(o.value)}
              className="sr-only"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
