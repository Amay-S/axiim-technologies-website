"use client";

import { useSyncExternalStore } from "react";
import { readChoice, saveTheme, subscribeTheme, type ThemeChoice } from "@/lib/theme";

const options: { value: ThemeChoice; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

const useChoice = () => useSyncExternalStore(subscribeTheme, readChoice, () => "system" as ThemeChoice);

/** Header version: a native select, so keyboard and screen reader support come for free. */
export function ThemeSelect() {
  const choice = useChoice();
  return (
    <label className="relative flex items-center text-base text-muted hover:text-text">
      <span className="sr-only">Color theme</span>
      <svg
        className="pointer-events-none absolute left-2.5"
        width="18"
        height="18"
        viewBox="0 0 18 18"
        aria-hidden="true"
      >
        <circle cx="9" cy="9" r="7" fill="none" stroke="currentColor" strokeWidth="1.75" />
        <path d="M9 2a7 7 0 0 1 0 14Z" fill="currentColor" />
      </svg>
      <select
        value={choice}
        onChange={(e) => saveTheme(e.target.value as ThemeChoice)}
        className="h-11 appearance-none rounded-sm bg-transparent pr-7 pl-9 font-medium"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-surface text-text">
            {o.label}
          </option>
        ))}
      </select>
      <svg
        className="pointer-events-none absolute right-2"
        width="10"
        height="10"
        viewBox="0 0 10 10"
        fill="none"
        aria-hidden="true"
      >
        <path d="m1 3 4 4 4-4" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    </label>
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
