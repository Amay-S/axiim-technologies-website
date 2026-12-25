// Development only. `page.dev.tsx` is not a route in production (see pageExtensions in next.config.ts).
import type { Metadata } from "next";
import { industries } from "@content/case-studies";
import { services } from "@content/services";
import { SceneSlot } from "@/three/SceneSlot";
import type { SceneSpec } from "@/three/store";

export const metadata: Metadata = { title: "Lab", robots: { index: false } };

/** clear: where text ends above the object on phones. end: where it begins again below it. */
type Shot = { scene: SceneSpec; still: string; active?: number; w: number; h: number; clear?: number; end?: number };

const page = (scene: SceneSpec, still: string, tall: { h?: number; clear: number; end?: number }): Shot[] => [
  { scene, still, w: 1440, h: 792, active: -1 },
  { scene, still: `${still}-tall`, w: 390, h: 864, active: -1, ...tall },
];

const shots: Shot[] = [
  { scene: { kind: "hero" }, still: "hero", active: -1, w: 1440, h: 900 },
  { scene: { kind: "hero" }, still: "hero-tall", active: -1, w: 390, h: 844, clear: 460 },
  ...services.map((s, i): Shot => ({
    scene: { kind: "services" },
    still: `services-${s.slug}`,
    active: i,
    w: 1440,
    h: 832,
  })),
  ...services.map((s, i): Shot => ({
    scene: { kind: "services", compact: "page" },
    still: `service-${s.slug}`,
    active: i,
    w: 390,
    h: 320,
  })),
  { scene: { kind: "shelf" }, still: "shelf", active: -1, w: 1440, h: 576 },
  { scene: { kind: "shelf" }, still: "shelf-tall", active: -1, w: 390, h: 1505 },
  ...services.flatMap((s, i) => page({ kind: "layer", index: i }, `layer-${s.slug}`, { clear: 440 })),
  ...page({ kind: "row" }, "row", { h: 656, clear: 300 }).map((s, i) => (i ? s : { ...s, h: 846, clear: 340 })),
  ...page({ kind: "assembled", side: "left" }, "clients", { clear: 380 }),
  ...page({ kind: "assembled", side: "right", ground: "orange" }, "finale", { clear: 360 }),
  { scene: { kind: "assembled", side: "center" }, still: "contact", w: 720, h: 900, clear: 350, end: 730 },
  { scene: { kind: "assembled", side: "center" }, still: "contact-tall", w: 390, h: 866, clear: 220, end: 556 },
  ...page({ kind: "offices" }, "offices", { h: 752, clear: 460 }),
  ...industries.map((i): Shot => ({
    scene: { kind: "case", name: i.illustration },
    still: `case-${i.illustration}`,
    w: 760,
    h: 500,
  })),
];

/** Every scene at the size it has on the site. scripts/render-stills.mjs captures each one from here. */
export default function Lab() {
  return (
    <div>
      {shots.map((s) => (
        <section key={s.still} className="relative overflow-clip" style={{ width: s.w, height: s.h }}>
          {s.clear && <span data-clear className="absolute inset-x-0 top-0" style={{ height: s.clear }} />}
          {s.end && <span data-end className="absolute inset-x-0 bottom-0" style={{ top: s.end }} />}
          <SceneSlot scene={s.scene} still={s.still} active={s.active} className="lab size-full" />
        </section>
      ))}
    </div>
  );
}
