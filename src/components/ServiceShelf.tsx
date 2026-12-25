"use client";

import Link from "next/link";
import { useState } from "react";
import { SceneSlot } from "@/three/SceneSlot";
import { Arrow } from "./ui";

/** Six columns, one layer standing in each. Pointing at a column lights its layer. */
export function ServiceShelf({ items }: { items: { slug: string; title: string; short: string }[] }) {
  const [lit, setLit] = useState(-1);
  return (
    <div className="shelf">
      <div className="absolute inset-0">
        <SceneSlot scene={{ kind: "shelf" }} still="shelf" cover active={lit} className="size-full" />
      </div>
      <ul>
        {items.map((s, i) => (
          <li key={s.slug}>
            <Link
              href={`/services/${s.slug}`}
              onPointerEnter={() => setLit(i)}
              onPointerLeave={() => setLit(-1)}
              onFocus={() => setLit(i)}
              onBlur={() => setLit(-1)}
            >
              <h2 className="type-sub">{s.title}</h2>
              <p className="mt-2 text-muted">{s.short}</p>
              <Arrow className="mt-4 text-link" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
