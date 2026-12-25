import {
  Color,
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
import { DEPTH, LID, type MarkGeometry, PLATES, SLAB, THICKNESS } from "./geometry";
import { MaterialSet } from "./materials";
import { ease, type Frame, Intro, lerp, type Model } from "./models";
import { Plate } from "./plates";
import { store } from "./store";

const { damp } = MathUtils;
const c = (hex: string) => new Color(hex);

const tones = {
  orangeLight: c("#ff5a00"),
  orangeDark: c("#ff6208"),
  metal: c("#c3cad1"),
  metalDark: c("#aab4be"),
  smokeLight: c("#56677a"),
  smokeDark: c("#6d8296"),
  restLight: c("#aeb7c0"),
  restDark: c("#2b343e"),
};

/** Smoked glass on the left, polished orange metal on the right, bright metal inside. */
class GlassSet extends MaterialSet {
  private real: boolean | null = null;
  constructor(private thickness: number) {
    super();
    this.left.setValues({ roughness: 0.03, metalness: 0, clearcoat: 0, ior: 1.48, specularIntensity: 1 });
    this.right.setValues({ roughness: 0.13, metalness: 1 });
    this.floor.setValues({ metalness: 1, bumpScale: 0.25, roughness: 0.42 });
    this.detail.setValues({ metalness: 0.92, roughness: 0.2 });
  }
  override set(dark: number, dim = 0) {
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
    this.right.roughness = lerp(0.16, 0.32, dim);
    this.floor.color
      .copy(tones.metal)
      .lerp(tones.metalDark, dark)
      .lerp(rest, dim * 0.7);
    this.detail.color.set("#ffffff").lerp(rest, dim * 0.75);
  }
}

/** A pool of light on the wall behind the object. It fades to the page color at the edges. */
class Backdrop extends Mesh<PlaneGeometry, ShaderMaterial> {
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
            gl_FragColor = vec4(col, 1.0);
            #include <colorspace_fragment>
            gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0 * step(0.004, exp(-d * d * 0.55) * level * edge);
          }`,
      }),
    );
    this.frustumCulled = false;
    this.renderOrder = -10;
  }
  update(f: Frame, x: number, y: number, radius: number, surface = false) {
    const u = this.material.uniforms;
    const d = f.dark;
    u.page!.value.set(surface ? "#ffffff" : "#f3f5f6").lerp(c(surface ? "#121922" : "#0a0e14"), d);
    u.pool!.value.set("#ffffff").lerp(c("#4a5a69"), d);
    u.shade!.value.set("#c9d2d9").lerp(c("#151d27"), d);
    u.center!.value.set(x, y);
    u.aspect!.value = f.aspect;
    u.radius!.value = radius;
    u.level!.value = f.still ? 1 : damp(u.level!.value, 1, 2.6, f.dt);
    return u.level!.value < 0.995;
  }
}

const shadowless = (m: Mesh) => {
  m.castShadow = m.receiveShadow = false;
  return m;
};

/** The assembled mark, large and close, with the machined layers visible through the glass. */
export class HeroModel implements Model {
  group = new Group();
  fit = 2.2;
  fov = 30;
  private body = new Group();
  private materials = new GlassSet(0.5);
  private backdrop = new Backdrop(false);
  private plates: Plate[];
  private glass: Mesh;
  private metal = new Group();
  private core = new Group();
  private intro = new Intro();
  private look = { x: 0, y: 0 };

  constructor(g: MarkGeometry) {
    this.plates = Array.from({ length: PLATES }, (_, i) => {
      const p = new Plate(g, i, i < PLATES - 1, this.materials);
      const z = DEPTH / 2 - LID - (i + 1) * THICKNESS;
      p.right.position.z = p.inner.position.z = z;
      const tray = new Mesh(g.tray, this.materials.floor);
      tray.position.z = z + 0.03;
      tray.castShadow = tray.receiveShadow = true;
      this.metal.add(p.right);
      this.core.add(p.inner, tray);
      return p;
    });
    const lid = new Mesh(g.lidRight, this.materials.right);
    lid.position.z = DEPTH / 2 - LID;
    this.metal.add(lid);
    this.glass = shadowless(new Mesh(g.glassBlock, this.materials.left));
    this.glass.position.z = -DEPTH / 2;
    this.body.add(this.metal, this.core, this.glass);
    this.group.add(this.backdrop, this.body);
  }

  update(f: Frame) {
    this.materials.set(f.dark);
    this.plates.forEach((p) => p.update(f.t + p.index * 3));
    const i = this.intro.step(f.dt, f.still);
    this.glass.position.x = this.core.position.x = -i * 0.5;
    this.metal.position.x = i * 0.9;
    this.look.x = damp(this.look.x, f.pointer.x, 3.5, f.dt);
    this.look.y = damp(this.look.y, f.pointer.y, 3.5, f.dt);
    const sway = f.still ? 0 : Math.sin(f.t * 0.32);

    const wide = f.aspect > 1;
    // Wide: right of the headline, running off the right edge. Tall: below the text.
    const x = wide ? f.width / 2 - 0.66 : 0.42;
    const y = wide ? -0.27 : -f.height * 0.23;
    this.body.position.set(x, y, 0);
    this.body.scale.setScalar(wide ? 1.12 : 1.02);
    this.body.rotation.set(0.12 + this.look.y * 0.06, 0.5 + sway * 0.08 + this.look.x * 0.14 + i * 0.5, -0.09);

    const glow = this.backdrop.update(f, x / f.width + 0.5, y / f.height + 0.52, wide ? 0.62 : 0.4);
    return !f.still || glow;
  }
  dispose() {
    this.materials.dispose();
    this.plates.forEach((p) => p.dispose());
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

  constructor(g: MarkGeometry) {
    this.plates = this.focus.map((_, i) => {
      const p = new Plate(g, i, true, new GlassSet(0.22));
      p.left.geometry = g.glassSlab;
      p.left.position.z = -(SLAB - THICKNESS) / 2 + 0.03;
      shadowless(p.left);
      // The inserts travel furthest: keep them inside the glass.
      if (i === 4) p.inner.scale.z = 0.72;
      this.body.add(p.group);
      return p;
    });
    this.group.add(this.backdrop, this.body);
  }

  update(f: Frame) {
    let moving = false;
    const row = new Quaternion().setFromEuler(new Euler(0.16, 0.95, 0));
    const face = new Quaternion().setFromEuler(new Euler(0.14, 0.5 + (f.still ? 0 : Math.sin(f.t * 0.35) * 0.07), 0));
    const wide = f.aspect > 1;
    this.body.position.set(wide ? -f.width * 0.17 : 0.1, wide ? -0.32 : 0, 0);

    this.plates.forEach((p, k) => {
      const target = k === f.active ? 1 : 0;
      const w = (this.focus[k] = f.still ? target : damp(this.focus[k]!, target, 11, f.dt));
      if (Math.abs(w - target) < 0.002) this.focus[k] = target;
      else moving = true;
      const e = ease(w);
      const slot = new Vector3(-0.72, 0.06, -1.1).add(new Vector3(0, 0, 1.15 - k * 0.5).applyQuaternion(row));
      p.group.position.copy(slot).lerp(new Vector3(0.12, 0, 0.75), e);
      p.group.quaternion.copy(row).slerp(face, e);
      p.materials.set(f.dark, 1 - e);
      if (!f.still) this.clock[k]! += f.dt * (0.12 + 0.88 * e);
      p.update(this.clock[k]!);
    });
    const glow = this.backdrop.update(f, wide ? 0.34 : 0.5, 0.5, wide ? 0.62 : 0.6);
    return !f.still || moving || glow;
  }
  dispose() {
    this.plates.forEach((p) => p.dispose());
    this.backdrop.geometry.dispose();
    this.backdrop.material.dispose();
  }
}
