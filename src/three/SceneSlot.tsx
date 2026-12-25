"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { addSlot, removeSlot, store, type SceneSpec, type Slot } from "./store";

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

type Props = {
  scene: SceneSpec;
  /** Base name of the pre-rendered pair in /public/stills. */
  still: string;
  onDark?: boolean;
  /** Lets visitors turn the object by dragging or with two buttons. */
  interactive?: boolean;
  /** The still fills the slot. Used by full-width scenes, which have a separate tall version. */
  cover?: boolean;
  /** Copies the scene into its own canvas. For slots inside menus, which sit above the shared canvas. */
  overlay?: boolean;
  /** The service in front (services scene) or lit up (hero scene). */
  active?: number;
  className?: string;
  children?: ReactNode;
};

/** A place on the page where the shared canvas draws one scene. */
export function SceneSlot({
  scene,
  still,
  onDark = false,
  interactive = false,
  active = 0,
  cover = false,
  overlay = false,
  className = "",
  children,
}: Props) {
  const el = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLCanvasElement>(null);
  const slot = useRef<Slot | null>(null);
  const key = JSON.stringify(scene);

  useEffect(() => {
    const s = addSlot({ el: el.current!, scene: JSON.parse(key) as SceneSpec, onDark, overlay: copy.current });
    slot.current = s;
    return () => removeSlot(s.id);
  }, [key, onDark]);

  useEffect(() => {
    if (!slot.current) return;
    slot.current.active = active;
    store.invalidate();
  }, [active, key]);

  const turn = (dYaw: number, dPitch: number) => {
    const s = slot.current;
    if (!s) return;
    s.yaw += dYaw;
    s.pitch = clamp(s.pitch + dPitch, -0.5, 0.5);
    store.invalidate();
  };

  const drag = useRef<{ x: number; y: number } | null>(null);
  const handlers = interactive
    ? {
        onPointerDown: (e: React.PointerEvent) => {
          drag.current = { x: e.clientX, y: e.clientY };
          e.currentTarget.setPointerCapture(e.pointerId);
        },
        onPointerMove: (e: React.PointerEvent) => {
          if (!drag.current) return;
          turn((e.clientX - drag.current.x) * 0.009, (e.clientY - drag.current.y) * 0.005);
          drag.current = { x: e.clientX, y: e.clientY };
        },
        onPointerUp: () => (drag.current = null),
        onPointerCancel: () => (drag.current = null),
      }
    : {};

  const image = (theme: "light" | "dark") => (
    <picture>
      {cover && <source media="(max-width: 63.99rem)" srcSet={`/stills/${still}-tall-${theme}.webp`} />}
      <img
        src={`/stills/${still}-${theme}.webp`}
        alt=""
        loading="lazy"
        decoding="async"
        className={`still still-${theme} ${cover ? "still-cover" : ""}`}
      />
    </picture>
  );
  const stills = (
    <>
      {image("light")}
      {image("dark")}
    </>
  );

  return (
    <div className={`relative ${className}`}>
      <div
        ref={el}
        aria-hidden="true"
        className={`absolute inset-0 ${interactive ? "cursor-grab touch-pan-y select-none active:cursor-grabbing" : ""}`}
        {...handlers}
      >
        {stills}
        {overlay && <canvas ref={copy} className="absolute inset-0 size-full" />}
        {children}
      </div>
      {interactive && (
        <div className="turn-controls absolute inset-x-0 bottom-0 z-2 flex items-center justify-center gap-1 text-base text-muted">
          <TurnButton label="Turn left" onClick={() => turn(-Math.PI / 6, 0)} flip />
          <span aria-hidden="true">Drag to turn</span>
          <TurnButton label="Turn right" onClick={() => turn(Math.PI / 6, 0)} />
        </div>
      )}
    </div>
  );
}

function TurnButton({ label, onClick, flip }: { label: string; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-11 place-items-center rounded-sm hover:text-text"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        className={flip ? "-scale-x-100" : ""}
      >
        <path d="M3 12c0-3 3-5 7-5s7 2 7 5M17 12l-4-1M17 12l1-4" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    </button>
  );
}
