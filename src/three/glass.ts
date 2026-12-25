import {
  type BufferGeometry,
  Color,
  CustomBlending,
  DoubleSide,
  Euler,
  Group,
  MathUtils,
  Mesh,
  PlaneGeometry,
  Quaternion,
  ShaderMaterial,
  Vector2,
  Vector3,
} from "three";
import { type MarkGeometry, PLATES, SLAB, THICKNESS } from "./geometry";
import { MaterialSet } from "./materials";
import { ease, type Frame, Intro, lerp, type Model } from "./models";
import { Plate } from "./plates";
import { type Ground, store } from "./store";

const { damp } = MathUtils;
const c = (hex: string) => new Color(hex);

const tones = {
  orangeLight: c("#ff6600"),
  orangeDark: c("#ff6a05"),
  metal: c("#c3cad1"),
  metalDark: c("#aab4be"),
  smokeLight: c("#56677a"),
  smokeDark: c("#6d8296"),
  restLight: c("#aeb7c0"),
  restDark: c("#566472"),
};

/** Smoked glass on the left, polished orange metal on the right, bright metal inside. */
export class GlassSet extends MaterialSet {
  private real: boolean | null = null;
  /** ink: polished near-black metal in place of the orange. */
  constructor(
    private thickness: number,
    private ink = false,
  ) {
    super();
    this.left.setValues({ roughness: 0.03, metalness: 0, clearcoat: 0, ior: 1.48, specularIntensity: 1 });
    this.right.setValues({ roughness: 0.13, metalness: 1 });
    this.floor.setValues({ metalness: 1, bumpScale: 0.25, roughness: 0.42 });
    this.detail.setValues({ metalness: 0.92, roughness: 0.2 });
  }
  /** dim: 1 is quiet and colorless. glow: 1 is lit from within. */
  override set(dark: number, dim = 0, glow = 0) {
    if (this.real !== store.realGlass) {
      this.real = store.realGlass;
      // Phones and slow computers skip refraction: a tinted, see-through reflective shell.
      this.left.setValues(
        this.real
          ? {
              transmission: 1,
              thickness: this.thickness,
              dispersion: 0.6,
              transparent: false,
              opacity: 1,
              depthWrite: true,
            }
          : { transmission: 0, thickness: 0, dispersion: 0, transparent: true, opacity: 0.42, depthWrite: false },
      );
      this.left.needsUpdate = true;
    }
    const smoke = tones.smokeLight.clone().lerp(tones.smokeDark, dark);
    this.left.color.copy(this.real ? c("#ffffff") : smoke);
    this.left.attenuationColor.copy(smoke);
    this.left.attenuationDistance = lerp(1.3, 1.1, dark);
    const rest = tones.restLight.clone().lerp(tones.restDark, dark);
    this.right.color.copy(tones.orangeLight).lerp(tones.orangeDark, dark).lerp(rest, dim);
    if (this.ink) this.right.color.set("#1b2836");
    this.right.roughness = lerp(0.16, 0.32, dim);
    this.floor.color
      .copy(tones.metal)
      .lerp(tones.metalDark, dark)
      .lerp(rest, dim * 0.7);
    this.detail.color.set("#ffffff").lerp(rest, dim * 0.75);
    this.right.emissive.copy(tones.orangeLight);
    this.right.emissiveIntensity = glow * 0.35;
    this.floor.emissive.copy(tones.orangeLight);
    this.floor.emissiveIntensity = glow * 0.3;
  }
}

/** The same values as the page colors in globals.css, light then dark. */
const grounds: Record<Ground, [string, string]> = {
  page: ["#f3f5f6", "#0a0e14"],
  surface: ["#ffffff", "#121922"],
  orange: ["#e85d04", "#e85d04"],
};

/** A pool of light on the wall behind the object. It fades to the page color at the edges. */
export class Backdrop extends Mesh<PlaneGeometry, ShaderMaterial> {
  /** fadeTop: false when nothing sits above the scene. */
  constructor(fadeTop = true) {
    super(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          page: { value: new Color() },
          pool: { value: new Color() },
          shade: { value: new Color() },
          center: { value: new Vector2() },
          aspect: { value: 1 },
          radius: { value: 1 },
          level: { value: 0 },
          top: { value: fadeTop ? 0.28 : 0 },
        },
        vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }",
        fragmentShader: `
          uniform vec3 page, pool, shade; uniform vec2 center; uniform float aspect, radius, level, top;
          varying vec2 vUv;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          void main(){
            vec2 p = (vUv - center) * vec2(aspect, 1.0) / radius;
            float d = length(p);
            float edge = smoothstep(0.0, 0.28, vUv.y) * smoothstep(0.0, top, 1.0 - vUv.y + step(top, 0.0));
            vec3 col = mix(page, shade, exp(-d * d * 0.55) * level * edge);
            col = mix(col, pool, exp(-d * d * 2.6) * level * edge);
            // A soft beam that falls across the wall behind the object, from the upper right.
            vec2 q = vec2(p.x * 0.82 - p.y * 0.57, p.x * 0.57 + p.y * 0.82);
            float beam = exp(-q.x * q.x * 9.0) * smoothstep(-1.5, 1.4, q.y);
            col = mix(col, pool, beam * 0.55 * level * edge);
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
            gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.004, exp(-d * d * 0.55) * level * edge);
          }`,
      }),
    );
    this.frustumCulled = false;
    this.renderOrder = -10;
  }
  update(f: Frame, x: number, y: number, radius: number, ground: Ground = "page") {
    const u = this.material.uniforms;
    const d = f.dark;
    const [light, dark] = grounds[ground];
    u.page!.value.set(light).lerp(c(dark), d);
    u.pool!.value.set(ground === "orange" ? "#ff8a3d" : "#ffffff").lerp(
      c(ground === "orange" ? "#ff8a3d" : "#37444f"),
      d,
    );
    u.shade!.value.set(ground === "orange" ? "#d94f00" : "#c9d2d9").lerp(
      c(ground === "orange" ? "#d94f00" : "#111820"),
      d,
    );
    u.center!.value.set(x, y);
    u.aspect!.value = f.aspect;
    u.radius!.value = radius;
    u.level!.value = f.still ? 1 : damp(u.level!.value, 1, 2.6, f.dt);
    return u.level!.value < 0.995;
  }
}

export const shadowless = (m: Mesh) => {
  m.castShadow = m.receiveShadow = false;
  return m;
};

const flat =
  "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";

/** Drawing-board lines on the wall behind the layers, in the object's own perspective. */
export class Grid extends Mesh<PlaneGeometry, ShaderMaterial> {
  constructor() {
    super(
      new PlaneGeometry(24, 24),
      new ShaderMaterial({
        // Drawn with the solid objects, so the lines also show through the glass.
        blending: CustomBlending,
        depthWrite: false,
        toneMapped: false,
        uniforms: { color: { value: new Color() }, at: { value: new Vector2() }, level: { value: 0 } },
        vertexShader: flat,
        fragmentShader: `
          uniform vec3 color; uniform vec2 at; uniform float level; varying vec2 vUv;
          float lines(vec2 p, float w){ vec2 f = abs(fract(p - 0.5) - 0.5) / fwidth(p); return 1.0 - min(min(f.x, f.y) / w, 1.0); }
          void main(){
            vec2 p = (vUv - 0.5) * 24.0;
            float a = lines(p * 2.0, 1.2) * 0.45 + lines(p * 0.5, 1.4) * 0.55;
            float fade = exp(-dot(p, p) * 0.035);
            float near = exp(-dot(p - at, p - at) * 0.7);
            gl_FragColor = vec4(color, a * fade * (0.11 + near * 0.32) * level);
            #include <colorspace_fragment>
          }`,
      }),
    );
    this.renderOrder = -9;
    this.frustumCulled = false;
  }
  update(dark: number, x: number, y: number, level = 1) {
    const u = this.material.uniforms;
    u.color!.value.set("#46566a").lerp(c("#8fa6bb"), dark);
    u.at!.value.set(x, y);
    u.level!.value = level;
  }
}

/** Thin pulses of light that travel along the outline of a layer. */
export class Edges extends Mesh<BufferGeometry, ShaderMaterial> {
  /** front: height of the glass face above the face of the orange frame. */
  constructor(g: MarkGeometry, phase: number, front: number) {
    super(
      g.edgesLeft,
      new ShaderMaterial({
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        side: DoubleSide,
        uniforms: {
          color: { value: new Color() },
          t: { value: 0 },
          phase: { value: phase },
          level: { value: 1 },
          hold: { value: 0 },
        },
        vertexShader: flat,
        fragmentShader: `
          uniform vec3 color; uniform float t, phase, level, hold; varying vec2 vUv;
          void main(){
            float p = fract(phase + t * 0.09 - vUv.x);
            float tail = exp(-p * 16.0);
            float y = abs(vUv.y * 2.0 - 1.0);
            float core = smoothstep(0.32, 0.1, y);
            float halo = exp(-y * y * 5.0) * 0.4;
            float a = (core + halo) * max(tail, max(hold * 0.75, 0.13)) * level;
            gl_FragColor = vec4(mix(color, vec3(1.0, 0.93, 0.8), core * tail * 0.8), a);
            #include <colorspace_fragment>
          }`,
      }),
    );
    const right = new Mesh(g.edgesRight, this.material);
    right.position.z = -front;
    this.add(right);
  }
  update(t: number, level: number, hold: number) {
    const u = this.material.uniforms;
    u.t!.value = t;
    u.level!.value = level;
    u.hold!.value = hold;
    u.color!.value.set("#ff7a1a");
    this.visible = level > 0.01;
  }
}

export type Layer = { plate: Plate; edges: Edges };
/** One plate with its left half set in a slab of glass, and light running along its outline. */
export function layer(g: MarkGeometry, i: number, thickness = 1): Layer {
  const plate = new Plate(g, i, true, new GlassSet(0.22 * thickness));
  plate.left.geometry = g.glassSlab;
  plate.left.scale.z = thickness;
  plate.left.position.z = -(SLAB * thickness - THICKNESS) / 2 + 0.02;
  shadowless(plate.left);
  // The inserts and pins travel furthest: keep them inside the glass.
  if (i === 4 || (i === 3 && thickness < 1)) plate.inner.scale.z = 0.72;
  const front = plate.left.position.z + SLAB * thickness;
  const edges = new Edges(g, i * 0.17, front - THICKNESS);
  edges.position.z = front + 0.004;
  plate.group.add(edges);
  return { plate, edges };
}

/** Thickness of the glass in the hero, where the layers stand close together. */
const THIN = 0.62;
const PITCH = 0.3;

/** The six layers, slightly apart, facing the headline and running off the right edge. */
export class HeroModel implements Model {
  group = new Group();
  fit = 2.2;
  fov = 26;
  private body = new Group();
  private backdrop = new Backdrop(false);
  private grid = new Grid();
  private plates: Plate[];
  private edges: Edges[];
  private lit = Array.from({ length: PLATES }, () => 0);
  private apex: Vector2;
  private intro = new Intro();
  private look = { x: 0, y: 0 };

  constructor(g: MarkGeometry) {
    const layers = this.lit.map((_, i) => layer(g, i, THIN));
    this.plates = layers.map((l) => l.plate);
    this.edges = layers.map((l) => l.edges);
    this.body.add(...this.plates.map((p) => p.group));
    // The labels point at the left end of the orange frame's top edge.
    const top = Math.max(...g.parts["leg-right"].map((p) => p.y));
    const x = Math.min(...g.parts["leg-right"].filter((p) => top - p.y < 0.02).map((p) => p.x));
    this.apex = new Vector2(x + 0.05, top);
    this.grid.position.z = -PLATES * PITCH - 0.5;
    this.body.add(this.grid);
    this.group.add(this.backdrop, this.body);
  }

  update(f: Frame) {
    const i = this.intro.step(f.dt, f.still);
    // Holds still while a label is in use, so the link never moves under the pointer.
    if (f.active < 0) {
      this.look.x = damp(this.look.x, f.pointer.x, 3.5, f.dt);
      this.look.y = damp(this.look.y, f.pointer.y, 3.5, f.dt);
    }
    const any = Math.max(...this.lit);
    let moving = false;
    this.plates.forEach((p, k) => {
      const target = k === f.active ? 1 : 0;
      const w = (this.lit[k] = f.still ? target : damp(this.lit[k]!, target, 12, f.dt));
      if (Math.abs(w - target) > 0.002) moving = true;
      p.group.position.set(0, w * 0.03, -k * (PITCH + i * 0.45));
      p.materials.set(f.dark, any - w, w);
      p.update(f.t + k * 3);
      this.edges[k]!.update(f.t, 1 - (any - w) * 0.8, w);
    });

    const wide = f.aspect > 1;
    const scale = wide ? 1.2 : 0.92;
    // Wide: the front apex sits right of the headline and below the row of labels.
    // Tall: the stack stands below the text.
    const x = wide ? f.width * (0.185 + Math.max(0, 1.6 - f.aspect) * 0.25) : -0.25;
    const top = wide ? f.height * (0.5 - Math.min(0.42, 300 / f.px)) : f.height * (0.5 - (f.clear + 34) / f.px);
    this.body.scale.setScalar(scale);
    this.body.position.set(x, top - this.apex.y * scale, 0);
    this.body.rotation.set(0.13 + this.look.y * 0.04, -0.66 + this.look.x * 0.07 - i * 0.35, 0);
    this.grid.update(f.dark, this.look.x * f.width * 0.6 + 0.6, -this.look.y * f.height * 0.5, 1 - i);

    const glow = this.backdrop.update(f, wide ? 0.72 : 0.6, wide ? 0.56 : 0.34, wide ? 0.72 : 0.42);
    return !f.still || moving || glow;
  }
  anchor(k: number, out: Vector3) {
    return this.plates[k]!.group.localToWorld(out.set(this.apex.x, this.apex.y - 0.012, THICKNESS));
  }
  dispose() {
    this.plates.forEach((p) => p.dispose());
    this.edges.forEach((e) => e.material.dispose());
    this.grid.geometry.dispose();
    this.grid.material.dispose();
    this.backdrop.geometry.dispose();
    this.backdrop.material.dispose();
  }
}

/** Six plates in a row. The active one comes forward, in color, and turns to the reader. */
export class ServicesModel implements Model {
  group = new Group();
  fit = 3.1;
  fov = 28;
  private body = new Group();
  private backdrop = new Backdrop();
  private plates: Plate[];
  private focus = Array.from({ length: PLATES }, (_, i): number => (i === 0 ? 1 : 0));
  private clock = this.focus.map((_, i) => i * 3 + 2);
  private grid = new Grid();
  private edges: Edges[];

  /** compact: for menus and phones. The active plate is centered and fills the slot. */
  constructor(
    g: MarkGeometry,
    private compact?: "page" | "menu",
  ) {
    if (compact) this.fit = 2.55;
    const layers = this.focus.map((_, i) => layer(g, i));
    this.plates = layers.map((l) => l.plate);
    this.edges = layers.map((l) => l.edges);
    this.body.add(...this.plates.map((p) => p.group));
    this.grid.position.set(0, 0, -2.6);
    this.grid.rotation.set(0.14, 0.42, 0);
    this.group.add(this.backdrop, this.grid, this.body);
  }

  update(f: Frame) {
    let moving = false;
    const row = new Quaternion().setFromEuler(new Euler(0.16, 0.95, 0));
    const face = new Quaternion().setFromEuler(new Euler(0.14, 0.5 + (f.still ? 0 : Math.sin(f.t * 0.35) * 0.07), 0));
    const wide = !this.compact;
    this.body.position.set(wide ? -f.width * 0.165 : 0.16, wide ? -0.4 : 0, 0);
    this.body.scale.setScalar(wide ? Math.min(1, f.aspect / 1.6) : 1);
    this.grid.update(f.dark, this.body.position.x + 1.4, 0.4, 0.75);

    this.plates.forEach((p, k) => {
      const target = k === f.active ? 1 : 0;
      const w = (this.focus[k] = f.still ? target : damp(this.focus[k]!, target, 11, f.dt));
      if (Math.abs(w - target) < 0.002) this.focus[k] = target;
      else moving = true;
      const e = ease(w);
      const slot = new Vector3(-0.72, 0.06, -1.1).add(new Vector3(0, 0, 1.15 - k * 0.5).applyQuaternion(row));
      p.group.position.copy(slot).lerp(new Vector3(0.12, 0, 0.75), e);
      p.group.quaternion.copy(row).slerp(face, e);
      p.materials.set(f.dark, 1 - e, e * 0.12 * f.dark);
      if (!f.still) this.clock[k]! += f.dt * (0.12 + 0.88 * e);
      p.update(this.clock[k]!);
      this.edges[k]!.update(f.t, e, 0);
    });
    const glow = this.backdrop.update(
      f,
      wide ? 0.34 : 0.5,
      0.5,
      wide ? 0.62 : 0.6,
      this.compact === "menu" ? "surface" : "page",
    );
    return !f.still || moving || glow;
  }
  dispose() {
    this.plates.forEach((p) => p.dispose());
    this.edges.forEach((e) => e.material.dispose());
    this.grid.geometry.dispose();
    this.grid.material.dispose();
    this.backdrop.geometry.dispose();
    this.backdrop.material.dispose();
  }
}
