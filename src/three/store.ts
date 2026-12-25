/**
 * The link between the page and the shared canvas. Nothing here imports Three.js, so
 * pages can use it without pulling 3D code into the initial bundle.
 */
export type CaseScene = "checkout" | "calendar" | "grid" | "ledger" | "routes" | "path";

export type SceneSpec =
  | { kind: "mark"; calm?: boolean }
  | { kind: "exploded" }
  | { kind: "plate"; index: number }
  | { kind: "case"; name: CaseScene }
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
};

/** Scroll-driven state for the home page sequence, written by GSAP and read each frame. */
export type StageState = {
  /** Elements the object travels between. */
  anchors: Record<string, HTMLElement>;
  /** Continuous position along the storyboard. See StageScene for the key frames. */
  hero: number;
  services: number;
  cover: number;
  principles: number;
  closing: number;
  active: number;
};

type Store = {
  slots: Map<number, Slot>;
  stage: StageState | null;
  pointer: { x: number; y: number };
  reducedMotion: boolean;
  invalidate: () => void;
};

export const store: Store = {
  slots: new Map(),
  stage: null,
  pointer: { x: 0, y: 0 },
  reducedMotion: false,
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
export function addSlot(slot: Omit<Slot, "id" | "yaw" | "pitch" | "visible">) {
  const s: Slot = { ...slot, id: nextId++, yaw: 0, pitch: 0, visible: false };
  store.slots.set(s.id, s);
  changed();
  return s;
}
export function removeSlot(id: number) {
  store.slots.delete(id);
  changed();
}
export function setStage(stage: StageState | null) {
  store.stage = stage;
  changed();
}
