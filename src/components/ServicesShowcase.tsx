"use client";

import Link from "next/link";
import { useRef, useState, useSyncExternalStore } from "react";
import { SceneSlot } from "@/three/SceneSlot";
import { Arrow } from "./ui";

type Item = { slug: string; title: string; summary: string; deliverables: string[] };

const WIDE = "(min-width: 64rem)";
const useWide = () =>
  useSyncExternalStore(
    (cb) => {
      const m = matchMedia(WIDE);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(WIDE).matches,
    () => true,
  );

/**
 * One section, one screen. On wide screens the six names stay put and the text appears in
 * a fixed place below them, so nothing moves under the cursor. On small screens the same
 * markup is an accordion.
 */
export function ServicesShowcase({ items, title }: { items: Item[]; title: string }) {
  const [active, setActive] = useState(0);
  const wide = useWide();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    const last = items.length - 1;
    const next = { ArrowDown: i === last ? 0 : i + 1, ArrowUp: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    buttons.current[next]?.focus();
    if (wide) setActive(next);
  };

  return (
    <section id="services" aria-labelledby="services-title" className="showcase">
      <div className="showcase-scene">
        <SceneSlot
          scene={{ kind: "services" }}
          still={`services-${items[Math.max(active, 0)]!.slug}`}
          cover
          active={Math.max(active, 0)}
          className="size-full"
        />
      </div>
      <div className="wrap showcase-grid">
        <h2 id="services-title" className="type-display showcase-title">
          {title}
        </h2>
        <ul className="showcase-list">
          {items.map((s, i) => {
            const on = i === active;
            return (
              <li key={s.slug} data-active={on} className="showcase-item">
                <h3>
                  <button
                    ref={(el) => {
                      buttons.current[i] = el;
                    }}
                    type="button"
                    id={`service-${s.slug}`}
                    aria-expanded={on}
                    aria-controls={`panel-${s.slug}`}
                    className="showcase-name"
                    onClick={() => setActive(on && !wide ? -1 : i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && wide && setActive(i)}
                    onKeyDown={(e) => onKeyDown(e, i)}
                  >
                    {s.title}
                    <svg className="showcase-sign" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M8 0v16M0 8h16" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </button>
                </h3>
                <div
                  id={`panel-${s.slug}`}
                  role="region"
                  aria-labelledby={`service-${s.slug}`}
                  className="showcase-panel"
                >
                  <div>
                    {on && !wide && (
                      <SceneSlot
                        scene={{ kind: "services", compact: "page" }}
                        still={`service-${s.slug}`}
                        active={i}
                        className="-mx-[var(--gutter)] aspect-square max-h-80 w-[calc(100%+2*var(--gutter))]"
                      />
                    )}
                    <p className="showcase-summary">{s.summary}</p>
                    <ul className="showcase-gets" aria-label="What you get">
                      {s.deliverables.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                    <Link href={`/services/${s.slug}`} className="showcase-link">
                      Explore {s.title} <Arrow />
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
