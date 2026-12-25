import { Group, MathUtils, Mesh } from "three";
import { DEPTH, LID, type MarkGeometry, PLATES, THICKNESS } from "./geometry";
import { Backdrop, GlassSet, Grid, type Layer, layer, shadowless } from "./glass";
import { ease, type Frame, type Model } from "./models";
import { Plate } from "./plates";
import type { Ground } from "./store";

const { damp } = MathUtils;
const all = Array.from({ length: PLATES }, (_, i) => i);

/** World height just below the nav bar, for objects that stand under it. */
const underBar = (f: Frame) => f.height * (0.5 - 84 / f.px);

/** What the page scenes have in common: a lit wall, the drawing grid, and a body that leans to the pointer. */
abstract class Scene implements Model {
  group = new Group();
  fit = 2.2;
  fov = 26;
  protected body = new Group();
  protected backdrop = new Backdrop(false);
  protected grid = new Grid();
  protected look = { x: 0, y: 0 };
  constructor() {
    this.grid.position.z = -2.4;
    this.group.add(this.backdrop, this.grid, this.body);
  }
  protected lean(f: Frame) {
    this.look.x = damp(this.look.x, f.pointer.x, 3.5, f.dt);
    this.look.y = damp(this.look.y, f.pointer.y, 3.5, f.dt);
  }
  abstract update(f: Frame): boolean;
  dispose() {
    this.grid.geometry.dispose();
    this.grid.material.dispose();
    this.backdrop.geometry.dispose();
    this.backdrop.material.dispose();
  }
}

abstract class LayerScene extends Scene {
  protected layers: Layer[] = [];
  override dispose() {
    super.dispose();
    this.layers.forEach((l) => {
      l.plate.dispose();
      l.edges.material.dispose();
    });
  }
}

/** Six layers side by side. Each stands in the upper part of its grid cell; the text sits below it. */
export class ShelfModel extends LayerScene {
  private lit = all.map(() => 0);
  constructor(g: MarkGeometry) {
    super();
    this.layers = all.map((i) => layer(g, i));
    this.body.add(...this.layers.map((l) => l.plate.group));
  }
  update(f: Frame) {
    const cols = f.aspect > 1.2 ? 6 : f.aspect > 0.75 ? 3 : 2;
    const rows = PLATES / cols;
    const [w, h] = [f.width / cols, f.height / rows];
    const scale = Math.min((w * 0.9) / 1.75, (h * 0.5) / 2.05);
    let moving = false;
    this.layers.forEach(({ plate, edges }, k) => {
      const target = k === f.active ? 1 : 0;
      const v = (this.lit[k] = f.still ? target : damp(this.lit[k]!, target, 11, f.dt));
      if (Math.abs(v - target) > 0.002) moving = true;
      const x = -f.width / 2 + ((k % cols) + 0.5) * w;
      plate.group.scale.setScalar(scale * (1 + v * 0.05));
      plate.group.position.set(x, f.height / 2 - Math.floor(k / cols) * h - h * 0.3 + v * 0.03, 0);
      // Turned against the lens, so every layer shows the same face wherever it stands.
      const facing = Math.atan2(x, f.height / 2 / Math.tan(MathUtils.degToRad(this.fov / 2)));
      plate.group.rotation.set(0.12, -facing - 0.5 + ease(v) * 0.28, 0);
      plate.materials.set(f.dark, 0, v * 0.25);
      plate.update(f.t * (0.5 + v * 0.5) + k * 3);
      edges.update(f.t, 1, v);
    });
    this.grid.update(f.dark, this.look.x, 0, 0.8);
    const glow = this.backdrop.update(f, 0.5, cols === 6 ? 0.66 : 0.6, 0.75);
    return !f.still || moving || glow;
  }
}

/** One layer, large, at the right of the page or below the text on tall screens. */
export class LayerModel extends LayerScene {
  constructor(
    g: MarkGeometry,
    private index: number,
  ) {
    super();
    this.layers = [layer(g, index)];
    this.body.add(this.layers[0]!.plate.group);
  }
  update(f: Frame) {
    this.lean(f);
    const wide = f.aspect > 1;
    const { plate, edges } = this.layers[0]!;
    const top = f.height * (0.5 - (f.clear + 30) / f.px);
    const room = (f.height * (f.px - f.clear)) / f.px;
    const scale = wide ? 1.12 : Math.min(0.92, room / 1.9);
    this.body.scale.setScalar(scale);
    this.body.position.set(wide ? f.width * 0.25 : 0.06, wide ? underBar(f) - scale : top - scale, 0);
    this.body.rotation.set(0.12 + this.look.y * 0.05 + f.pitch, -0.52 + this.look.x * 0.09 + f.yaw, 0);
    plate.materials.set(f.dark);
    plate.update(f.t + this.index * 3);
    edges.update(f.t, 1, 0.15);
    this.grid.update(f.dark, this.look.x * f.width * 0.5, -this.look.y);
    const glow = this.backdrop.update(f, wide ? 0.72 : 0.5, wide ? 0.54 : 0.3, wide ? 0.68 : 0.42);
    return !f.still || glow;
  }
}

/** Six layers across the page, far apart at the left and almost closed at the right. */
export class RowModel extends LayerScene {
  constructor(g: MarkGeometry) {
    super();
    this.layers = all.map((i) => layer(g, i, 0.62));
    this.body.add(...this.layers.map((l) => l.plate.group));
  }
  update(f: Frame) {
    this.lean(f);
    const wide = f.aspect > 1;
    const span = f.width * (wide ? 0.94 : 1.02);
    const room = ((f.px - f.clear - 28) / f.px) * f.height;
    const scale = wide ? Math.min(0.72, room / 1.95) : 0.6;
    // Each gap is a fixed share of the one before it.
    const gaps = [0, 1, 0.8, 0.62, 0.46, 0.32];
    const total = gaps.reduce((a, b) => a + b, 0);
    let run = 0;
    this.layers.forEach(({ plate, edges }, k) => {
      run += gaps[k]!;
      const p = run / total;
      const rise = f.still ? 0 : Math.sin(f.t * 0.7 - k * 0.9) * 0.018;
      plate.group.scale.setScalar(scale);
      plate.group.position.set(-span / 2 + scale * 0.62 + p * (span - scale * 1.5), rise, 0);
      const facing = Math.atan2(plate.group.position.x, 4.6);
      plate.group.rotation.set(0.14 + this.look.y * 0.03, -facing * 0.85 - 0.5 + this.look.x * 0.05, 0);
      plate.materials.set(f.dark, (1 - p) * 0.55);
      plate.update(f.t + k * 3);
      edges.update(f.t, 1, p * 0.2);
    });
    this.body.position.y = wide ? -f.height / 2 + scale * 0.96 : -f.height / 2 + scale * 1.2;
    this.grid.update(f.dark, this.look.x * f.width * 0.5, -0.5);
    const glow = this.backdrop.update(f, 0.66, 0.34, 0.75);
    return !f.still || glow;
  }
}

/** The finished mark: one block of glass, one of metal, with the layers visible inside. */
export class AssembledModel extends Scene {
  private materials: GlassSet;
  private plates: Plate[];
  constructor(
    g: MarkGeometry,
    private side: "left" | "right" | "center",
    private ground: Ground = "page",
  ) {
    super();
    // Orange metal would vanish on the orange section, so there it is polished ink.
    this.materials = new GlassSet(0.5, ground === "orange");
    this.plates = all.map((i) => {
      const p = new Plate(g, i, i < PLATES - 1, this.materials);
      const z = DEPTH / 2 - LID - (i + 1) * THICKNESS;
      p.right.position.z = p.inner.position.z = z;
      const tray = new Mesh(g.tray, this.materials.floor);
      tray.position.z = z + 0.03;
      tray.castShadow = tray.receiveShadow = true;
      this.body.add(p.right, p.inner, tray);
      return p;
    });
    const lid = new Mesh(g.lidRight, this.materials.right);
    lid.position.z = DEPTH / 2 - LID;
    const glass = shadowless(new Mesh(g.glassBlock, this.materials.left));
    glass.position.z = -DEPTH / 2;
    this.body.add(lid, glass);
    this.grid.visible = ground !== "orange";
  }
  update(f: Frame) {
    this.lean(f);
    this.materials.set(this.ground === "orange" ? 0 : f.dark);
    this.plates.forEach((p) => p.update(f.t + p.index * 3));
    const wide = f.aspect > 1;
    const dir = this.side === "left" ? -1 : 1;
    const room = (f.height * (f.px - f.clear)) / f.px;
    const top = f.height * (0.5 - (f.clear + 20) / f.px);
    const center = this.side === "center";
    const between = ((f.end - f.clear - 24) / f.px) * f.height;
    const scale = center ? Math.min(0.9, between / 2.75) : wide ? (dir < 0 ? 1.04 : 1.1) : Math.min(0.9, room / 1.8);
    this.body.scale.setScalar(scale);
    this.body.position.set(
      center ? 0.04 : wide ? dir * f.width * (dir < 0 ? 0.31 : 0.27) : 0.05,
      center ? top - between / 2 : wide ? (dir < 0 ? underBar(f) - scale : -0.12) : top - scale,
      0,
    );
    const sway = f.still ? 0 : Math.sin(f.t * 0.3) * 0.05;
    this.body.rotation.set(0.12 + this.look.y * 0.05, -dir * 0.6 + sway + this.look.x * 0.1, 0);
    this.grid.update(f.dark, this.look.x * f.width * 0.5, -this.look.y);
    const glow = this.backdrop.update(
      f,
      wide ? this.body.position.x / f.width + 0.5 : 0.5,
      wide ? 0.52 : 0.35,
      wide ? 0.66 : 0.45,
      this.ground,
    );
    return !f.still || glow;
  }
  override dispose() {
    super.dispose();
    this.materials.dispose();
    this.plates.forEach((p) => p.dispose());
  }
}
