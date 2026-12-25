"use client";

import Link from "next/link";
import { useState } from "react";
import { SceneSlot } from "@/three/SceneSlot";

/** The full-width hero scene, with a line from each layer to the service it stands for. */
export function HeroStage({ items }: { items: { slug: string; title: string }[] }) {
  const [lit, setLit] = useState(-1);
  return (
    <>
      <div className="absolute inset-0">
        <SceneSlot scene={{ kind: "hero" }} still="hero" cover active={lit} className="size-full" />
      </div>
      <nav aria-label="Services shown in the model" className="layers" data-lit={lit >= 0}>
        <ul>
          {items.map((s, i) => (
            <li key={s.slug} data-layer={i} data-active={lit === i}>
              <Link
                href={`/services/${s.slug}`}
                onPointerEnter={() => setLit(i)}
                onPointerLeave={() => setLit(-1)}
                onFocus={() => setLit(i)}
                onBlur={() => setLit(-1)}
              >
                {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
