import { Group, MathUtils, type Mesh, Quaternion, Vector3, Euler, type PerspectiveCamera } from "three";
import type { MarkGeometry } from "./geometry";
import { ease, type Frame, Intro, lerp } from "./models";
import { Mark } from "./plates";
import { store } from "./store";

const damp = MathUtils.damp;
/** Which plate each of the four principles shows. */
const FACES = [0, 4, 1, 5];
const GAP = 0.34;

/**
 * The home page sequence. Scroll position picks a pose, the pose is anchored to an
 * element on the page, and everything eases toward it so fast scrolling stays calm.
 */
export class Stage {
  group = new Group();
  visible = true;
  /** True when the object is over the dark closing section. */
  overDark = false;
  private mark: Mark;
  private intro = new Intro();
  private focus = [0, 0, 0, 0, 0, 0];
  private dim = 0;
  private flip = 0;
  private hero = 0;
  private services = 0;
  private close = 0;
  private closeV = 0;
  private yaw = 0;
  private pointer = { x: 0, y: 0 };
  private clock = this.focus.map((_, i) => i * 3 + 2);

  constructor(g: MarkGeometry) {
    this.mark = new Mark(g);
    this.group.add(this.mark.group);
  }

  update(f: Frame, camera: PerspectiveCamera, width: number, height: number) {
    const s = store.stage;
    if (!s) return false;
    const { dt } = f;
    const worldH = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const px = worldH / height;
    const anchor = (name: string) => {
      const r = s.anchors[name]!.getBoundingClientRect();
      return {
        x: (r.left + r.width / 2 - width / 2) * px,
        y: (height / 2 - r.top - r.height / 2) * px,
        width: r.width * px,
        size: Math.min(r.width, r.height * 1.05, height * 0.82) * px,
        shown: r.bottom > -height * 0.25 && r.top < height * 1.25,
      };
    };

    this.hero = damp(this.hero, s.hero, 7, dt);
    this.services = damp(this.services, s.services, 7, dt);
    this.pointer.x = damp(this.pointer.x, f.pointer.x, 4, dt);
    this.pointer.y = damp(this.pointer.y, f.pointer.y, 4, dt);

    const late = s.cover >= 1;
    this.visible = false;
    if (late) this.updateLate(f, anchor, s.closing, s.principles);
    else this.updateEarly(f, anchor);

    const closing = s.anchors.closing!.closest("section")!.getBoundingClientRect().top;
    this.overDark = late && height / 2 - this.group.position.y / px > closing;
    return this.visible;
  }

  private updateEarly(f: Frame, anchor: (n: string) => { x: number; y: number; size: number; width: number; shown: boolean }): void {
    const { mark } = this;
    const h = ease(this.hero);
    const v = ease(this.services);
    const a = anchor("hero");
    const b = anchor("trust");
    const c = anchor("services");
    this.visible = v < 0.5 ? a.shown || b.shown : c.shown;
    this.close = this.closeV = 0;
    if (!this.visible) {
      // After a long jump the old position is out of view: go straight to the new one.
      const { hero, services } = store.stage!;
      if (this.hero === hero && this.services === services) return;
      this.hero = hero;
      this.services = services;
      return this.updateEarly(f, anchor);
    }

    const mix = (p: number, q: number, r: number) => lerp(lerp(p, q, h), r, v);
    this.group.position.set(mix(a.x, b.x, c.x), mix(a.y, b.y, c.y), 0);
    this.group.scale.setScalar(mix(a.size / 2.6, b.size / 3, Math.min(c.size, c.width * 0.86) / 3.4));

    const i = this.intro.step(f.dt, false);
    const sway = Math.sin(f.t * 0.4) * 0.38 * (1 - h);
    this.yaw =
      mix(-0.5 + sway, -1.28 + Math.sin(f.t * 0.3) * 0.06, -0.98) + this.pointer.x * 0.12 * (1 - v * 0.6) - i * 0.7;
    mark.group.rotation.set(mix(0.08, 0.1, 0.2) + this.pointer.y * 0.06, this.yaw, 0);
    mark.group.scale.setScalar(1);
    mark.assemble(Math.max(i * 0.3, v * GAP), i * 0.8);

    // Open plates: the active one comes forward and turns to the reader.
    const s = store.stage!;
    const open = this.services > 0.8;
    this.dim = damp(this.dim, open ? 1 : 0, 6, f.dt);
    const toCamera = mark.group.quaternion.clone().invert();
    const front = new Vector3(-0.62, 0.02, 1.55).applyQuaternion(toCamera);
    const back = new Vector3(0.62, 0, -0.9).applyQuaternion(toCamera);
    const facing = toCamera
      .clone()
      .multiply(new Quaternion().setFromEuler(new Euler(0.2, -0.42 + Math.sin(f.t * 0.3) * 0.05, 0)));
    mark.plates.forEach((p, k) => {
      const on = open && k === s.active;
      const w = (this.focus[k] = damp(this.focus[k]!, on ? 1 : 0, on ? 6 : 8, f.dt));
      const e = ease(w);
      p.group.position.addScaledVector(back, this.dim * (1 - e)).lerp(front, e);
      p.group.quaternion.identity().slerp(facing, e);
      p.group.scale.setScalar(1);
      p.group.visible = true;
      p.materials.set(f.dark, this.dim * (1 - e));
      if (e > 0.02 || v > 0.05) {
        this.clock[k]! += f.dt * (0.15 + 0.85 * e);
        p.update(this.clock[k]!);
      }
    });
    mark.lid.position.addScaledVector(back, this.dim);
    mark.lid.visible = true;
    mark.lidMaterials.set(f.dark, this.dim);
    this.shadow(f.dark, (1 - v) * (1 - i));
  }

  private updateLate(
    f: Frame,
    anchor: (n: string) => { x: number; y: number; size: number; width: number; shown: boolean },
    closing: number,
    principle: number,
  ): void {
    const { mark } = this;
    const a = anchor("principles");
    const b = anchor("closing");
    // A spring gives the finished mark one small settle.
    if (this.close !== closing) this.closeV += ((closing - this.close) * 60 - this.closeV * 10.5) * f.dt;
    this.close += this.closeV * f.dt;
    const c = MathUtils.clamp(this.close, 0, 1);
    this.visible = c < 0.5 ? a.shown : b.shown;
    this.focus.fill(0);
    this.dim = 0;
    if (!this.visible) {
      if (this.close === closing) return;
      this.close = closing;
      this.closeV = 0;
      return this.updateLate(f, anchor, closing, principle);
    }

    this.group.position.set(lerp(a.x, b.x, ease(c)), lerp(a.y, b.y, ease(c)), 0);
    this.group.scale.setScalar(lerp(a.size / 2.6, b.size / 2.8, c) * (1 - 0.18 * Math.sin(c * Math.PI)));

    // Half a turn per principle. The plate changes while it is edge-on, so each
    // half turn brings round a new face.
    this.flip = damp(this.flip, principle, 5, f.dt);
    const face = MathUtils.clamp(Math.round(this.flip), 0, FACES.length - 1);
    const turn = (this.flip - face) * Math.PI;
    const current = FACES[face]!;
    this.yaw =
      lerp(-0.42 + turn * 0.86 + Math.sin(f.t * 0.3) * 0.07, -0.5 + (this.close - 1) * 1.6, ease(c)) +
      this.pointer.x * 0.1;
    mark.group.rotation.set(lerp(0.2, 0.08, c) + this.pointer.y * 0.05, this.yaw, 0);

    mark.assemble(Math.pow(1 - c, 1.3) * 0.5);
    const arrive = ease(c * 2.2);
    mark.plates.forEach((p, k) => {
      const main = k === current;
      p.group.visible = main || arrive > 0.01;
      if (main) p.group.position.z *= arrive;
      p.group.quaternion.identity();
      p.group.scale.setScalar(main ? 1 : Math.max(arrive, 0.001));
      p.inner.visible = c < 0.995;
      p.materials.set(f.dark);
      if (p.group.visible && c < 0.995) {
        this.clock[k]! += f.dt;
        p.update(this.clock[k]!);
      }
    });
    mark.lid.visible = arrive > 0.01;
    mark.lid.scale.setScalar(Math.max(arrive, 0.001));
    mark.lidMaterials.set(f.dark);
    this.shadow(f.dark, ease((c - 0.7) / 0.3));
  }

  private shadow(dark: number, amount: number) {
    const m = this.mark.shadow as Mesh;
    (m.material as { opacity: number }).opacity = (0.42 + dark * 0.33) * amount;
    m.visible = amount > 0.01;
  }
  dispose() {
    this.mark.dispose();
  }
}
