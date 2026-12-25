import {
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  type InstancedMesh,
  MathUtils,
  Mesh,
  PlaneGeometry,
  Shape,
  type Color,
  type Vector3,
} from "three";
import { FLOOR, type MarkGeometry, ringGeometry, shapes } from "./geometry";
import { contactShadowMaterial, MaterialSet, palette } from "./materials";
import mapData from "./map-data.json";
import { HeroModel, ServicesModel } from "./glass";
import { instanced, Mark, place, Plate } from "./plates";
import type { CaseScene, SceneSpec } from "./store";

export type Frame = {
  /** Seconds, frozen at a composed moment when motion is reduced. */
  t: number;
  dt: number;
  dark: number;
  yaw: number;
  pitch: number;
  pointer: { x: number; y: number };
  still: boolean;
  /** Shape of the slot, and world units visible across it at the object. */
  aspect: number;
  width: number;
  height: number;
  active: number;
  /** Height of the slot in CSS pixels. */
  px: number;
  /** Pixels from the top of the slot that text needs on tall screens. */
  clear: number;
};

export interface Model {
  group: Group;
  /** World units visible across the shorter side of the slot. */
  fit: number;
  /** Camera field of view in degrees, when the scene wants its own. */
  fov?: number;
  /** World position that the label for layer `k` points at. */
  anchor?(k: number, out: Vector3): Vector3;
  /** Returns true while it needs more frames. */
  update(f: Frame): boolean;
  dispose(): void;
}

export const ease = (x: number) => MathUtils.smoothstep(x, 0, 1);
export const lerp = MathUtils.lerp;

let introPlayed = false;
/** Plays once per visit: 1 at the start, 0 when the parts have come together. */
export class Intro {
  private active = !introPlayed;
  private elapsed = 0;
  constructor() {
    introPlayed = true;
  }
  step(dt: number, still: boolean) {
    if (!this.active || still) return 0;
    this.elapsed += dt;
    const p = Math.min(1, this.elapsed / 1.3);
    if (p === 1) this.active = false;
    return Math.pow(1 - p, 4);
  }
}

class MarkModel implements Model {
  group = new Group();
  fit = 2.9;
  private mark: Mark;
  private intro = new Intro();
  constructor(
    g: MarkGeometry,
    private calm: boolean,
  ) {
    this.mark = new Mark(g, false);
    this.group.add(this.mark.group);
  }
  update(f: Frame) {
    const i = this.intro.step(f.dt, f.still || this.calm);
    this.mark.assemble(i * 0.3, i * 0.8);
    this.mark.tone(f.dark);
    const sway = f.still || this.calm ? 0 : Math.sin(f.t * 0.4) * 0.38;
    this.group.rotation.set(0.1 + f.pitch + f.pointer.y * 0.05, -0.52 + sway + f.yaw + f.pointer.x * 0.1 - i * 0.7, 0);
    return !(f.still || this.calm);
  }
  dispose() {
    this.mark.dispose();
  }
}

class ExplodedModel implements Model {
  group = new Group();
  fit = 3.75;
  private mark: Mark;
  constructor(g: MarkGeometry) {
    this.mark = new Mark(g);
    this.mark.shadow.visible = false;
    this.group.add(this.mark.group);
  }
  update(f: Frame) {
    const breathe = f.still ? 0.5 : 0.5 + 0.5 * Math.sin(f.t * 0.35);
    this.mark.assemble(0.24 + breathe * 0.09);
    this.mark.tone(f.dark);
    this.mark.plates.forEach((p) => p.update(f.t + p.index * 2));
    this.group.rotation.set(0.2 + f.pitch + f.pointer.y * 0.04, -0.92 + f.yaw + f.pointer.x * 0.08, 0);
    return !f.still;
  }
  dispose() {
    this.mark.dispose();
  }
}

class PlateModel implements Model {
  group = new Group();
  fit = 2.7;
  private plate: Plate;
  constructor(g: MarkGeometry, index: number) {
    this.plate = new Plate(g, index);
    this.plate.group.position.z = -0.07;
    this.group.add(this.plate.group);
  }
  update(f: Frame) {
    this.plate.materials.set(f.dark);
    this.plate.update(f.t);
    const sway = f.still ? 0 : Math.sin(f.t * 0.3 + this.plate.index) * 0.1;
    this.group.rotation.set(0.24 + f.pitch, -0.5 + sway + f.yaw, 0.02);
    return !f.still;
  }
  dispose() {
    this.plate.dispose();
  }
}

/* ------------------------------------------- slabs: case studies and offices */

type Item = {
  x: number;
  y: number;
  w: number;
  h: number;
  d: number;
  color: Color;
  z?: number;
  move?: (t: number) => { x?: number; y?: number; z?: number; d?: number };
};
type Layout = { box?: Item[]; round?: Item[]; tall?: number };

const alu = palette.aluminum;
const org = palette.orange;
const slate = palette.slate;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const wave = (t: number) => 0.5 + 0.5 * Math.sin(t);

const along = (pts: [number, number][], p: number) => {
  const seg = pts.slice(1).map((b, i) => Math.hypot(b[0] - pts[i]![0], b[1] - pts[i]![1]));
  let d = p * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]!) {
      const k = d / seg[i]!;
      return { x: lerp(pts[i]![0], pts[i + 1]![0], k), y: lerp(pts[i]![1], pts[i + 1]![1], k) };
    }
    d -= seg[i]!;
  }
  return { x: pts.at(-1)![0], y: pts.at(-1)![1] };
};
/** Axis-aligned bars that join a list of points. */
const rails = (pts: [number, number][], color: Color, width = 0.05, d = 0.03): Item[] =>
  pts.slice(1).map((b, i) => {
    const a = pts[i]!;
    return {
      x: (a[0] + b[0]) / 2,
      y: (a[1] + b[1]) / 2,
      w: Math.abs(a[0] - b[0]) + width,
      h: Math.abs(a[1] - b[1]) + width,
      d,
      color,
    };
  });

/** Each layout stands for the idea of a project. None of them depicts a real product. */
const layouts: Record<CaseScene, () => Layout> = {
  // Three steps joined by a line. Orders get lighter as they move to completion.
  checkout: () => ({
    box: [
      ...[-1.05, 0, 1.05].flatMap((x, s) => [
        ...[-1, 1].flatMap((k) => [
          { x, y: k * 0.52, w: 0.74, h: 0.05, d: 0.13, color: alu },
          { x: x + k * 0.345, y: 0.29, w: 0.05, h: 0.42, d: 0.13, color: alu },
          { x: x + k * 0.345, y: -0.29, w: 0.05, h: 0.42, d: 0.13, color: alu },
        ]),
        ...range(3 - s).map((i) => ({ x: x - 0.14, y: 0.3 - i * 0.3, w: 0.26, h: 0.16, d: 0.07, color: slate })),
      ]),
      ...range(4).map((i) => ({
        x: 0,
        y: 0,
        w: 0.19,
        h: 0.19,
        d: 0.15,
        color: org,
        move: (t: number) => {
          const p = (t * 0.07 + i / 4) % 1;
          return { x: -1.45 + p * 2.9 };
        },
      })),
    ],
  }),
  // A month. Raised tiles are booked, and one moves to an open day.
  calendar: () => {
    const booked = new Set([3, 8, 12, 16, 17, 23, 26, 31]);
    return {
      box: [
        { x: 0, y: 0.78, w: 2.86, h: 0.16, d: 0.09, color: slate },
        ...range(35).map((i) => {
          const on = booked.has(i);
          return {
            x: -1.23 + (i % 7) * 0.41,
            y: 0.5 - Math.floor(i / 7) * 0.31,
            w: 0.37,
            h: 0.27,
            d: on ? 0.13 : 0.045,
            color: on ? org : alu,
            move: on ? (t: number) => ({ d: 0.07 + 0.13 * wave(t * 0.8 + i * 1.7) }) : undefined,
          };
        }),
      ],
    };
  },
  // Three regions of assets on one network, each with its own output level.
  grid: () => {
    const hubs: [number, number][] = [
      [-1.05, 0.35],
      [0.1, -0.35],
      [1.1, 0.4],
    ];
    const line: [number, number][] = [
      [-1.05, 0.35],
      [-1.05, -0.35],
      [0.1, -0.35],
      [1.1, -0.35],
      [1.1, 0.4],
    ];
    return {
      box: [
        ...rails(line, slate, 0.06),
        ...range(3).map((i) => ({
          x: 0,
          y: 0,
          w: 0.12,
          h: 0.12,
          d: 0.1,
          color: org,
          move: (t: number) => along(line, (t * 0.06 + i / 3) % 1),
        })),
      ],
      round: hubs.flatMap(([hx, hy], h) => [
        { x: hx, y: hy, w: 0.3, h: 0.3, d: 0.12, color: slate },
        ...range(6).map((i) => {
          const a = (i / 6) * Math.PI * 2 + 0.5;
          return {
            x: hx + Math.cos(a) * 0.3,
            y: hy + Math.sin(a) * 0.3,
            w: 0.17,
            h: 0.17,
            d: 0.2,
            color: i === h * 2 ? org : alu,
            move: (t: number) => ({ d: 0.1 + 0.36 * wave(t * 0.6 + i * 1.1 + h * 2) }),
          };
        }),
      ]),
      tall: 0.4,
    };
  },
  // Two sets of entries that slide until each pair lines up.
  ledger: () => ({
    box: [
      { x: 0, y: 0, w: 0.035, h: 1.62, d: 0.1, color: slate },
      ...range(7).flatMap((r) => {
        const w = 0.55 + ((r * 5) % 7) * 0.09;
        const y = 0.72 - r * 0.24;
        const hit = r === 2 || r === 5;
        const off = (t: number) => 0.22 * MathUtils.smoothstep(Math.sin(t * 0.6 + r * 1.9), 0.1, 0.9);
        return [
          { x: -0.09 - w / 2, y, w, h: 0.15, d: 0.1, color: hit ? org : alu },
          {
            x: 0.09 + w / 2,
            y,
            w,
            h: 0.15,
            d: 0.1,
            color: hit ? org : alu,
            move: (t: number) => ({ x: 0.09 + w / 2 + off(t) }),
          },
        ];
      }),
    ],
  }),
  // Routes between stops. One vehicle runs ahead of the others.
  routes: () => {
    const lines: [number, number][][] = [
      [
        [-1.3, -0.65],
        [-0.45, -0.65],
        [-0.45, 0.2],
        [0.55, 0.2],
        [0.55, 0.68],
        [1.3, 0.68],
      ],
      [
        [-1.3, 0.55],
        [-0.95, 0.55],
        [-0.95, -0.15],
        [0.1, -0.15],
        [0.1, -0.6],
        [1.25, -0.6],
      ],
      [
        [-0.45, 0.68],
        [0.1, 0.68],
        [0.1, 0.45],
        [1.0, 0.45],
        [1.0, -0.2],
        [1.35, -0.2],
      ],
    ];
    return {
      box: [
        ...lines.flatMap((l) => rails(l, slate, 0.07, 0.025)),
        ...lines.flatMap((l, i) =>
          range(2).map((k) => ({
            x: 0,
            y: 0,
            w: 0.15,
            h: 0.15,
            d: 0.15,
            z: 0.02,
            color: i === 0 ? org : alu,
            move: (t: number) => along(l, ease((t * 0.055 + k / 2 + i * 0.27) % 1)),
          })),
        ),
      ],
      round: lines.flatMap((l) =>
        [l[0]!, l[2]!, l.at(-1)!].map(([x, y]) => ({ x, y, w: 0.2, h: 0.2, d: 0.07, color: alu })),
      ),
    };
  },
  // Lessons as steps, with a marker that climbs one at a time.
  path: () => {
    const steps = range(9).map((i) => {
      const row = Math.floor(i / 3);
      const col = row % 2 ? 2 - (i % 3) : i % 3;
      return { x: -0.9 + col * 0.9, y: -0.55 + row * 0.55, top: 0.07 + i * 0.065 };
    });
    return {
      box: steps.map((s, i) => ({
        x: s.x,
        y: s.y,
        w: 0.84,
        h: 0.49,
        d: s.top,
        color: i === 8 ? org : i % 2 ? alu : slate.clone().lerp(alu, 0.72),
      })),
      round: [
        {
          x: 0,
          y: 0,
          w: 0.24,
          h: 0.24,
          d: 0.16,
          color: org,
          move: (t: number) => {
            const p = (t * 0.3) % 9;
            const i = Math.floor(p);
            const k = ease((p - i - 0.55) / 0.45);
            const a = steps[i]!;
            const b = steps[Math.min(8, i + 1)]!;
            return {
              x: lerp(a.x, b.x, k),
              y: lerp(a.y, b.y, k),
              z: lerp(a.top, b.top, k) + Math.sin(k * Math.PI) * 0.16,
            };
          },
        },
      ],
      tall: 0.5,
    };
  },
};

const W = 3.2;
const H = 2.1;

function slab(mat: MaterialSet) {
  const g = new Group();
  const rect = (w: number, h: number) => {
    const s = new Shape();
    s.moveTo(-w / 2 + 0.03, -h / 2);
    s.lineTo(w / 2 - 0.03, -h / 2)
      .lineTo(w / 2, -h / 2 + 0.03)
      .lineTo(w / 2, h / 2 - 0.03)
      .lineTo(w / 2 - 0.03, h / 2);
    s.lineTo(-w / 2 + 0.03, h / 2)
      .lineTo(-w / 2, h / 2 - 0.03)
      .lineTo(-w / 2, -h / 2 + 0.03)
      .lineTo(-w / 2 + 0.03, -h / 2);
    return s;
  };
  const bevel = { bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelOffset: -0.012, bevelSegments: 2 };
  const ring = rect(W, H);
  ring.holes.push(rect(W - 0.16, H - 0.16));
  const frame = new Mesh(new ExtrudeGeometry(ring, { depth: 0.16, ...bevel }), mat.left);
  const back = new Mesh(new ExtrudeGeometry(rect(W - 0.13, H - 0.13), { depth: FLOOR - 0.026, ...bevel }), mat.left);
  back.position.z = 0.012;
  const floor = new Mesh(new PlaneGeometry(W - 0.15, H - 0.15), mat.floor);
  floor.position.z = FLOOR + 0.004;
  const shadow = new Mesh(new PlaneGeometry(W * 1.2, H * 1.28), contactShadowMaterial());
  shadow.position.set(0.05, -0.12, -0.12);
  shadow.name = "shadow";
  g.add(shadow, frame, back, floor);
  [frame, back, floor].forEach((m) => (m.castShadow = m.receiveShadow = true));
  return g;
}

function fill(mesh: InstancedMesh, items: Item[], t: number) {
  items.forEach((it, i) => {
    const m = it.move?.(t) ?? {};
    place(mesh, i, m.x ?? it.x, m.y ?? it.y, FLOOR + 0.004 + (m.z ?? it.z ?? 0), it.w, it.h, m.d ?? it.d);
  });
  mesh.instanceMatrix.needsUpdate = true;
}

abstract class SlabModel implements Model {
  group = new Group();
  fit = 2.75;
  protected materials = new MaterialSet();
  protected base = slab(this.materials);
  constructor() {
    this.group.add(this.base);
  }
  protected pose(f: Frame, tilt = -0.78, yaw = 0.42) {
    this.materials.set(f.dark);
    ((this.base.getObjectByName("shadow") as Mesh).material as { opacity: number }).opacity = 0.34 + f.dark * 0.3;
    this.group.rotation.set(tilt + f.pointer.y * 0.03, 0, 0);
    this.base.rotation.z = yaw + f.pointer.x * 0.04;
  }
  abstract update(f: Frame): boolean;
  dispose() {
    this.materials.dispose();
    this.base.traverse((o) => {
      if (o instanceof Mesh && !Object.values(shapes).includes(o.geometry)) o.geometry.dispose();
    });
  }
}

class CaseModel extends SlabModel {
  private parts: [InstancedMesh, Item[]][] = [];
  constructor(name: CaseScene) {
    super();
    const l = layouts[name]();
    this.fit = 3.15 + (l.tall ?? 0) * 0.4;
    for (const [items, shape] of [
      [l.box, shapes.box],
      [l.round, shapes.cylinder],
    ] as const) {
      if (!items?.length) continue;
      const mesh = instanced(shape, this.materials.detail, items.length, (i) => items[i]!.color);
      this.parts.push([mesh, items]);
      this.base.add(mesh);
    }
  }
  update(f: Frame) {
    this.pose(f);
    this.parts.forEach(([mesh, items]) => fill(mesh, items, f.t));
    return !f.still;
  }
}

/** North America as a field of pins, with a taller marker for each office. */
export class OfficesModel extends SlabModel {
  markers: { name: string; x: number; y: number; z: number }[];
  private dots: InstancedMesh;
  private posts: InstancedMesh;
  constructor() {
    super();
    this.fit = 2.95;
    const s = 0.86;
    const [dx, dy] = [0.02, -0.02];
    const pos = Object.entries(mapData.offices as unknown as Record<string, [number, number]>).map(
      ([name, [x, y]]) => ({ name, x: x * s + dx, y: y * s + dy }),
    );
    const pts = (mapData.dots as unknown as [number, number][])
      .map(([x, y]) => [x * s + dx, y * s + dy] as const)
      .filter(([x, y]) => Math.abs(x) < W / 2 - 0.13 && Math.abs(y) < H / 2 - 0.13);
    this.dots = instanced(
      new CylinderGeometry(0.42, 0.5, 1, 10).rotateX(Math.PI / 2),
      this.materials.detail,
      pts.length,
      () => slate,
    );
    pts.forEach(([x, y], i) => place(this.dots, i, x, y, FLOOR + 0.004, 0.04, 0.04, 0.045));
    this.posts = instanced(shapes.cylinder, this.materials.right, pos.length);
    this.posts.castShadow = true;
    pos.forEach((p, i) => place(this.posts, i, p.x, p.y, FLOOR, 0.075, 0.075, 0.42));
    const ring = instanced(ringGeometry(0.075, 0.105, 0.05), this.materials.right, pos.length);
    pos.forEach((p, i) => place(ring, i, p.x, p.y, FLOOR - 0.47, 1, 1, 1));
    this.markers = pos.map((p) => ({ ...p, z: FLOOR + 0.46 }));
    this.base.add(this.dots, this.posts, ring);
  }
  update(f: Frame) {
    this.pose(f, -0.72, 0.1);
    return false;
  }
}

export function createModel(spec: SceneSpec, mark: MarkGeometry): Model {
  switch (spec.kind) {
    case "hero":
      return new HeroModel(mark);
    case "services":
      return new ServicesModel(mark, spec.compact);
    case "mark":
      return new MarkModel(mark, spec.calm ?? false);
    case "exploded":
      return new ExplodedModel(mark);
    case "plate":
      return new PlateModel(mark, spec.index);
    case "case":
      return new CaseModel(spec.name);
    case "offices":
      return new OfficesModel();
  }
}
