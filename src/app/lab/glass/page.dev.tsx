// Development only. The full-width scenes, sized for the fallback stills.
import type { Metadata } from "next";
import { services } from "@content/services";
import { SceneSlot } from "@/three/SceneSlot";

export const metadata: Metadata = { title: "Lab: glass", robots: { index: false } };

export default function GlassLab() {
  return (
    <div>
      <SceneSlot scene={{ kind: "hero" }} still="hero" active={-1} className="lab h-[900px] w-[1440px]" />
      <SceneSlot scene={{ kind: "hero" }} still="hero-tall" active={-1} className="lab h-[844px] w-[390px]" />
      {services.map((s, i) => (
        <SceneSlot
          key={s.slug}
          scene={{ kind: "services" }}
          still={`services-${s.slug}`}
          active={i}
          className="lab h-[832px] w-[1440px]"
        />
      ))}
      {services.map((s, i) => (
        <SceneSlot
          key={s.slug}
          scene={{ kind: "services", compact: "page" }}
          still={`service-${s.slug}`}
          active={i}
          className="lab h-80 w-[390px]"
        />
      ))}
    </div>
  );
}
