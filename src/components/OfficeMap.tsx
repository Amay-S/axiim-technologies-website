import { site } from "@content/site";
import { SceneSlot } from "@/three/SceneSlot";

/** The scene positions the labels over its markers. Office names are also in the page text. */
export function OfficeMap({ className }: { className?: string }) {
  return (
    <SceneSlot scene={{ kind: "offices" }} still="offices" cover className={className}>
      {site.offices.map((o) => (
        <span
          key={o.city}
          data-city={o.city}
          className="absolute top-0 left-0 z-2 rounded-sm bg-text px-2 py-0.5 text-sm font-medium whitespace-nowrap text-background opacity-0 sm:text-base"
        >
          {o.city}
        </span>
      ))}
    </SceneSlot>
  );
}
