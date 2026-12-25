/**
 * The link between the page and the shared canvas. Nothing here imports Three.js, so
 * pages can use it without pulling 3D code into the initial bundle.
 */
export type CaseScene = "checkout" | "calendar" | "grid" | "ledger" | "routes" | "path";

/** What a scene stands on. Its backdrop fades to this color at the edges. */
export type Ground = "page" | "surface" | "orange";

export type SceneSpec =
  | { kind: "hero" }
  | { kind: "services"; compact?: "page" | "menu" }
  /** The six layers side by side, one above each column of a six- or two-column grid. */
  | { kind: "shelf" }
  /** One layer, large. */
  | { kind: "layer"; index: number }
  /** All six in a line across the page, drawing together from left to right. */
  | { kind: "row" }
  /** The finished mark. */
  | { kind: "assembled"; side: "left" | "right" | "center"; ground?: Ground }
  | { kind: "case"; name: CaseScene; side?: boolean; ground?: Ground }
  | { kind: "offices" };

export type Slot = {
  id: number;
  el: HTMLElement;
  scene: SceneSpec;
  /** True when the slot always sits on a dark section, whatever the theme. */
  onDark: boolean;
  /** Extra rotation from dragging, in radians. Scenes ease toward it. */
  yaw: number;
  pitch: number;
  visible: boolean;
  /** The service in front (services scene) or lit up (hero scene). -1 is none. */
  active: number;
  /** Set when the slot sits above the page, where the shared canvas cannot show: drawn here instead. */
  overlay: HTMLCanvasElement | null;
};

type Store = {
  slots: Map<number, Slot>;
  pointer: { x: number; y: number };
  reducedMotion: boolean;
  /** Refraction on capable machines; a simple tinted glass on phones and slow ones. */
  realGlass: boolean;
  invalidate: () => void;
};

export const store: Store = {
  slots: new Map(),
  pointer: { x: 0, y: 0 },
  reducedMotion: false,
  realGlass: true,
  invalidate: () => {},
};

let version = 0;
const listeners = new Set<() => void>();
export const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => void listeners.delete(cb);
};
export const getVersion = () => version;
export const changed = () => {
  version++;
  listeners.forEach((l) => l());
};

let nextId = 1;
export function addSlot(slot: Omit<Slot, "id" | "yaw" | "pitch" | "visible" | "active">) {
  const s: Slot = { ...slot, id: nextId++, yaw: 0, pitch: 0, visible: false, active: 0 };
  store.slots.set(s.id, s);
  changed();
  return s;
}
export function removeSlot(id: number) {
  store.slots.delete(id);
  changed();
}
