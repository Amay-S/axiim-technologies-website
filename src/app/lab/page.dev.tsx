// Development only. `page.dev.tsx` is not a route in production (see pageExtensions in next.config.ts).
import type { Metadata } from "next";
import { industries } from "@content/case-studies";
import { services } from "@content/services";
import { OfficeMap } from "@/components/OfficeMap";
import { SceneSlot } from "@/three/SceneSlot";

export const metadata: Metadata = { title: "Lab", robots: { index: false } };

/** Every scene on its own. scripts/render-stills.mjs captures each one from here. */
export default function Lab() {
  return (
    <div className="grid grid-cols-3 gap-4 p-4">
      <SceneSlot scene={{ kind: "mark", calm: true }} still="mark" className="lab aspect-square" />
      <SceneSlot scene={{ kind: "exploded" }} still="exploded" className="lab aspect-4/3" />
      {services.map((s, i) => (
        <SceneSlot
          key={s.slug}
          scene={{ kind: "plate", index: i }}
          still={`plate-${s.slug}`}
          className="lab aspect-square"
        />
      ))}
      {industries.map((i) => (
        <SceneSlot
          key={i.name}
          scene={{ kind: "case", name: i.illustration }}
          still={`case-${i.illustration}`}
          className="lab aspect-4/3"
        />
      ))}
      <OfficeMap className="lab aspect-4/3" />
    </div>
  );
}
