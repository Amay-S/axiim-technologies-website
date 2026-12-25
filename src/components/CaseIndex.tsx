"use client";

import { Children, useState, type ReactNode } from "react";

/** Industry filter. The rows are rendered on the server and passed in as children. */
export function CaseIndex({ industries, children }: { industries: string[]; children: ReactNode }) {
  const [active, setActive] = useState<string | null>(null);
  const options = [...new Set(industries)];
  const rows = Children.toArray(children);
  const shown = rows.filter((_, i) => !active || industries[i] === active);
  return (
    <>
      {options.length > 1 && (
        <div role="group" aria-label="Filter by industry" className="mb-10 flex flex-wrap gap-2">
          {[null, ...options].map((o) => (
            <button
              key={o ?? "all"}
              type="button"
              aria-pressed={active === o}
              onClick={() => setActive(o)}
              className="min-h-11 rounded-sm border border-field px-4 font-medium transition-colors hover:border-text aria-pressed:border-text aria-pressed:bg-text aria-pressed:text-background"
            >
              {o ?? "All industries"}
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" role="status">
        {active ? `${shown.length} shown for ${active}` : ""}
      </p>
      {shown}
    </>
  );
}
