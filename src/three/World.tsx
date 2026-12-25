"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  BackSide,
  Color,
  DirectionalLight,
  DoubleSide,
  MathUtils,
  NeutralToneMapping,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Vector3,
  type WebGLRenderer,
} from "three";
import { loadMark, type MarkGeometry } from "./geometry";
import { createModel, type Frame, OfficesModel } from "./models";
import { getVersion, type Slot, store, subscribe } from "./store";

const FOV = 24;
const isDark = () => document.documentElement.dataset.theme === "dark";

/** The two studios. Each is rendered once from area lights, so there is no HDR to download. */
const studios = { light: new Scene(), dark: new Scene(), glassLight: new Scene(), glassDark: new Scene() };

/** Render quality, lowered in steps when frames take too long. */
const QUALITY = [
  { dpr: 2, shadows: true, glass: true },
  { dpr: 1.5, shadows: true, glass: true },
  { dpr: 1.2, shadows: true, glass: true },
  { dpr: 1, shadows: false, glass: false },
];

/** Large screens draw at most this many pixels, so 4K monitors stay smooth. */
const MAX_PIXELS = 4.2e6;
const ratioFor = (level: number) =>
  Math.max(
    1,
    Math.min(
      window.devicePixelRatio,
      QUALITY[level]!.dpr,
      Math.sqrt(MAX_PIXELS / (window.innerWidth * window.innerHeight)),
    ),
  );

/** One scene with its own camera and lights, drawn into one rectangle of the canvas. */
class View {
  scene = new Scene();
  camera = new PerspectiveCamera(FOV, 1, 0.5, 60);
  key = new DirectionalLight("#ffffff", 1);
  rim = new DirectionalLight("#ffffff", 0);
  dark: number | null = null;

  /** glass: the high-contrast studio for the hero and services scenes. */
  constructor(private glass = false) {
    this.key.position.set(-2.6, 4.2, 5);
    this.key.shadow.mapSize.setScalar(glass ? 2048 : 1024);
    this.key.shadow.radius = 5;
    this.key.shadow.bias = -0.0006;
    this.key.shadow.normalBias = 0.012;
    const c = this.key.shadow.camera;
    c.left = c.bottom = -2.8;
    c.right = c.top = 2.8;
    c.near = 1;
    c.far = 14;
    this.rim.position.set(4, 2.5, -4);
    this.scene.add(this.key, this.key.target, this.rim);
  }

  /** Eases between the studios: dim, swap at the midpoint, raise. Returns the current mix. */
  light(target: number, dt: number, instant: boolean) {
    if (this.dark === null || instant) this.dark = target;
    this.dark = MathUtils.damp(this.dark, target, 7, dt);
    if (Math.abs(this.dark - target) < 0.002) this.dark = target;
    const d = this.dark;
    if (this.glass) {
      this.scene.environment = (d < 0.5 ? studios.glassLight : studios.glassDark).environment;
      this.scene.environmentIntensity = 0.4 + Math.abs(d - 0.5) * 1.2;
      this.key.intensity = MathUtils.lerp(1.6, 1.2, d);
      this.rim.intensity = MathUtils.lerp(1, 3, d);
      return d;
    }
    this.scene.environment = (d < 0.5 ? studios.light : studios.dark).environment;
    this.scene.environmentIntensity = d < 0.5 ? 0.6 - d * 0.3 : 0.5 + (d - 0.5) * 0.76;
    this.key.intensity = MathUtils.lerp(1.15, 0.9, d);
    this.rim.intensity = d * 0.5;
    return d;
  }
  private state: "new" | "compiling" | "ready" = "new";

  /** Compiles shaders in the background, so the first frame does not block the page. */
  prepare(gl: WebGLRenderer) {
    if (this.state !== "new") return this.state === "ready";
    this.state = "compiling";
    // Include parts that are hidden now but appear later in the sequence.
    const hidden: Object3D[] = [];
    this.scene.traverse((o) => {
      if (!o.visible) {
        hidden.push(o);
        o.visible = true;
      }
    });
    const done = () => {
      this.state = "ready";
      store.invalidate();
    };
    gl.compileAsync(this.scene, this.camera).then(done, done);
    hidden.forEach((o) => (o.visible = false));
    return false;
  }
  dispose() {
    this.key.shadow.map?.dispose();
    this.key.dispose();
    this.rim.dispose();
  }
}

/** Views that want drawing this frame, in canvas pixels. */
type Draw = { view: View; x: number; y: number; w: number; h: number; overlay: HTMLCanvasElement | null };
const queue: Draw[] = [];
let busy = false;

const frameFor = (t: number, dt: number, dark: number, slot: Slot): Frame => ({
  t: store.reducedMotion ? 4.2 : t,
  dt,
  dark,
  yaw: 0,
  pitch: 0,
  pointer: store.reducedMotion || slot.scene.kind !== "hero" ? { x: 0, y: 0 } : store.pointer,
  active: slot.active,
  aspect: 1,
  width: 1,
  height: 1,
  px: 1,
  clear: 0,
  still: store.reducedMotion,
});

function SlotView({ slot, mark, container }: { slot: Slot; mark: MarkGeometry; container: HTMLElement }) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        slot.visible = e!.isIntersecting;
        if (e!.isIntersecting) setNear(true);
        store.invalidate();
      },
      { rootMargin: "240px" },
    );
    io.observe(slot.el);
    return () => io.disconnect();
  }, [slot]);
  return near ? <LiveSlot slot={slot} mark={mark} container={container} /> : null;
}

function LiveSlot({ slot, mark, container }: { slot: Slot; mark: MarkGeometry; container: HTMLElement }) {
  const model = useMemo(() => createModel(slot.scene, mark), [slot, mark]);
  const glass = slot.scene.kind === "hero" || slot.scene.kind === "services";
  const view = useMemo(() => new View(glass), [glass]);
  const textEnd = useMemo(() => slot.el.closest("section")?.querySelector("[data-clear]"), [slot]);
  const turn = useRef({ yaw: 0, pitch: 0 });
  const labels = useMemo(
    () =>
      model instanceof OfficesModel
        ? model.markers.map((m) => ({ m, el: slot.el.querySelector<HTMLElement>(`[data-city="${m.name}"]`) }))
        : [],
    [model, slot],
  );
  // Labels that point at the layers. They are ordinary links in the page, outside the canvas.
  const pointers = useMemo(
    () => (model.anchor ? [...(slot.el.closest("section")?.querySelectorAll<HTMLElement>("[data-layer]") ?? [])] : []),
    [model, slot],
  );
  useEffect(
    () => () => {
      model.dispose();
      view.dispose();
    },
    [model, view],
  );

  useFrame(({ clock }, delta) => {
    if (!slot.visible) return;
    const r = slot.el.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > window.innerHeight) return;
    const dt = Math.min(delta, 0.05);
    const target = slot.onDark || isDark() ? 1 : 0;
    const dark = view.light(target, dt, store.reducedMotion);
    const k = turn.current;
    k.yaw = MathUtils.damp(k.yaw, slot.yaw, 12, dt);
    k.pitch = MathUtils.damp(k.pitch, slot.pitch, 12, dt);
    const turning = Math.abs(k.yaw - slot.yaw) + Math.abs(k.pitch - slot.pitch) > 0.001;
    const aspect = r.width / r.height;
    const fit = model.fit / Math.min(1, aspect);
    const fov = model.fov ?? FOV;
    view.camera.fov = fov;
    view.camera.aspect = aspect;
    view.camera.position.z = fit / 2 / Math.tan(MathUtils.degToRad(fov / 2));
    view.camera.updateProjectionMatrix();
    const frame = {
      ...frameFor(clock.elapsedTime, dt, dark, slot),
      yaw: k.yaw,
      pitch: k.pitch,
      aspect,
      width: fit * aspect,
      height: fit,
      px: r.height,
      clear: textEnd ? textEnd.getBoundingClientRect().bottom - r.top : r.height * 0.55,
    };
    if (model.update(frame) || turning || dark !== target) busy = true;
    const c = container.getBoundingClientRect();
    queue.push({ view, x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height, overlay: slot.overlay });

    if (pointers.length && pointers[0]!.offsetParent) {
      model.group.updateWorldMatrix(true, true);
      view.camera.updateMatrixWorld();
      pointers.forEach((el, k) => {
        const p = model.anchor!(k, new Vector3()).project(view.camera);
        const box = el.getBoundingClientRect();
        el.style.setProperty("--x", `${((p.x + 1) / 2) * r.width}px`);
        el.style.setProperty(
          "--len",
          `${Math.max(0, ((1 - p.y) / 2) * r.height + r.top - box.top - box.height / 2)}px`,
        );
        el.dataset.ready = "true";
      });
    }
    if (labels.length) {
      model.group.updateWorldMatrix(true, true);
      view.camera.updateMatrixWorld();
      for (const { m, el } of labels) {
        if (!el) continue;
        const p = model.group.children[0]!.localToWorld(new Vector3(m.x, m.y, m.z)).project(view.camera);
        el.style.transform = `translate(${((p.x + 1) / 2) * r.width}px, ${((1 - p.y) / 2) * r.height}px) translate(-50%, -125%)`;
        el.style.opacity = "1";
      }
    }
  });
  return createPortal(<primitive object={model.group} />, view.scene);
}

/** Runs after the scenes have updated, then draws every queued view. */
function Renderer({ container, onLevel }: { container: HTMLElement; onLevel: (level: number) => void }) {
  const { gl, invalidate } = useThree();
  const pace = useRef({ sum: 0, n: 0, level: 0, wasBusy: false });
  const ready = useRef(false);

  useEffect(() => {
    store.invalidate = () => invalidate();
    const mobile = matchMedia("(max-width: 63.99rem), (pointer: coarse)").matches;
    pace.current.level = mobile ? 1 : 0;
    store.realGlass = !mobile;
    document.documentElement.dataset.glass = mobile ? "simple" : "real";
    gl.transmissionResolutionScale = 0.5;
    const wake = () => {
      if (!document.hidden) invalidate();
    };
    const observer = new MutationObserver(wake);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const onPointer = (e: PointerEvent) => {
      store.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      store.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    window.addEventListener("pointermove", onPointer, { passive: true });
    document.addEventListener("visibilitychange", wake);
    wake();
    return () => {
      store.invalidate = () => {};
      observer.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [gl, invalidate]);

  // Before the scenes: the canvas is part of the page and is moved
  // to cover the viewport, so objects never drift from the text while scrolling.
  useFrame(() => {
    queue.length = 0;
    busy = false;
    const max = document.documentElement.scrollHeight - container.offsetHeight;
    container.style.transform = `translateY(${Math.max(0, Math.min(window.scrollY, max))}px)`;
  }, -1);

  useFrame(({ size }, delta) => {
    gl.setScissorTest(false);
    gl.clear();
    let drawn = false;
    if (queue.length && studios.light.environment) {
      gl.setScissorTest(true);
      gl.autoClear = false;
      // Overlays first: each is drawn in the corner, copied out, then wiped.
      for (const { view, w, h, overlay } of queue) {
        if (!overlay) continue;
        view.key.castShadow = QUALITY[pace.current.level]!.shadows;
        if (!view.prepare(gl)) continue;
        gl.setViewport(0, size.height - h, w, h);
        gl.setScissor(0, size.height - h, w, h);
        gl.render(view.scene, view.camera);
        const k = gl.getPixelRatio();
        const [pw, ph] = [Math.floor(w * k), Math.floor(h * k)];
        if (overlay.width !== pw || overlay.height !== ph) Object.assign(overlay, { width: pw, height: ph });
        overlay.getContext("2d")!.drawImage(gl.domElement, 0, 0, pw, ph, 0, 0, pw, ph);
        gl.clear();
      }
      for (const { view, x, y, w, h, overlay } of queue) {
        if (overlay) continue;
        view.key.castShadow = QUALITY[pace.current.level]!.shadows;
        if (!view.prepare(gl)) continue;
        drawn = true;
        gl.setViewport(x, size.height - y - h, w, h);
        gl.setScissor(x, size.height - y - h, w, h);
        gl.render(view.scene, view.camera);
      }
      gl.autoClear = true;
      gl.setScissorTest(false);
      if (drawn && !ready.current) {
        ready.current = true;
        document.documentElement.dataset.gl = "on";
      }
    } else if (queue.length) busy = true;

    // Only time between consecutive animated frames counts; idle gaps do not.
    const p = pace.current;
    if (busy && p.wasBusy && delta < 0.25) {
      p.sum += delta;
      if (++p.n === 45) {
        if (p.sum / p.n > 1 / 48 && p.level < QUALITY.length - 1) {
          p.level++;
          store.realGlass &&= QUALITY[p.level]!.glass;
          document.documentElement.dataset.glass = store.realGlass ? "real" : "simple";
          onLevel(p.level);
        }
        p.sum = p.n = 0;
      }
    }
    p.wasBusy = busy;
    if (busy && !document.hidden) invalidate();
  }, 1);
  return null;
}

function Studio() {
  return (
    <>
      <Environment scene={studios.light} frames={1} resolution={256}>
        <mesh scale={20}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#8d969f" side={BackSide} />
        </mesh>
        <Lightformer intensity={3.8} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[9, 6, 1]} />
        <Lightformer intensity={4.5} position={[-6, 1.5, 2.5]} rotation-y={Math.PI / 2} scale={[4, 6, 1]} />
        <Lightformer intensity={1.8} position={[6, 0.5, 3]} rotation-y={-Math.PI / 2} scale={[2, 7, 1]} />
        <Lightformer intensity={2.1} position={[-1.5, 2.5, 8]} rotation-y={Math.PI} scale={[12, 5, 1]} />
        <Lightformer
          intensity={0.35}
          color="#46566a"
          position={[0, -5, 0]}
          rotation-x={-Math.PI / 2}
          scale={[14, 14, 1]}
        />
      </Environment>
      <Environment scene={studios.dark} frames={1} resolution={256}>
        <mesh scale={20}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#1b2a3a" side={BackSide} />
        </mesh>
        <Lightformer intensity={5} position={[-1, 6, 1.5]} rotation-x={Math.PI / 2} scale={[7, 2.2, 1]} />
        <Lightformer intensity={4} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[1.6, 6, 1]} />
        <Lightformer intensity={1.3} position={[5, 1.5, -4]} rotation-y={-Math.PI / 4} scale={[1.4, 7, 1]} />
        <Lightformer intensity={2.4} position={[-1.5, 2.5, 8]} rotation-y={Math.PI} scale={[11, 4, 1]} />
      </Environment>
    </>
  );
}

/** A softbox that is bright in the middle and falls off to nothing, so reflections have no hard edge. */
const softbox = {
  vertexShader:
    "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
  fragmentShader: `uniform vec3 color; uniform float power; varying vec2 vUv;
    void main(){ vec2 p = abs(vUv * 2.0 - 1.0);
      float a = smoothstep(1.0, 0.15, p.x) * smoothstep(1.0, 0.45, p.y);
      gl_FragColor = vec4(color * power, a); }`,
};
function Softbox({
  at,
  size,
  power,
  color = "#ffffff",
}: {
  at: V3;
  size: [number, number];
  power: number;
  color?: string;
}) {
  const uniforms = useMemo(() => ({ color: { value: new Color(color) }, power: { value: power } }), [color, power]);
  return (
    <mesh position={at} scale={[size[0], size[1], 1]} onUpdate={(m) => m.lookAt(0, 0, 0)}>
      <planeGeometry />
      <shaderMaterial args={[{ ...softbox, uniforms }]} transparent depthWrite={false} side={DoubleSide} />
    </mesh>
  );
}
type V3 = [number, number, number];

/**
 * High contrast: dark or pale surroundings with long softboxes. The large one on the right is
 * what the orange metal mirrors, the strip behind is the rim light, the one on the left draws
 * the long highlight along the glass.
 */
function GlassStudio() {
  return (
    <>
      <Environment scene={studios.glassLight} frames={1} resolution={512}>
        <mesh scale={20}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#8f9aa4" side={BackSide} />
        </mesh>
        <Softbox at={[0, 7, 1]} size={[16, 7]} power={5} />
        <Softbox at={[-7, 1, 1.5]} size={[6, 12]} power={3} />
        <Softbox at={[7, 1.2, 3.2]} size={[5, 11]} power={1.5} color="#fff7ee" />
        <Softbox at={[5, 2, -6]} size={[3, 12]} power={5} />
        <Softbox at={[-2, 3, 8]} size={[8, 5]} power={2} />
        <Softbox at={[2, -6, 3]} size={[14, 8]} power={0.1} color="#0a0e14" />
      </Environment>
      <Environment scene={studios.glassDark} frames={1} resolution={512}>
        <mesh scale={20}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#10171f" side={BackSide} />
        </mesh>
        <Softbox at={[0, 7, -0.5]} size={[16, 4]} power={8} />
        <Softbox at={[-7, 1.4, 1.2]} size={[6, 11]} power={2.4} color="#fff7ee" />
        <Softbox at={[7, 1.6, 3]} size={[4, 11]} power={1.7} color="#fff7ee" />
        <Softbox at={[5, 2, -6]} size={[4, 12]} power={10} />
        <Softbox at={[-2, 3, 8]} size={[9, 3.5]} power={2.2} />
      </Environment>
    </>
  );
}

export default function World({ onFail }: { onFail: () => void }) {
  useSyncExternalStore(subscribe, getVersion, () => 0);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [mark, setMark] = useState<MarkGeometry | null>(null);

  useEffect(() => {
    let live = true;
    loadMark().then((m) => live && setMark(m), onFail);
    return () => void (live = false);
  }, [onFail]);

  const mobile = useMemo(() => matchMedia("(max-width: 63.99rem), (pointer: coarse)").matches, []);
  const [level, setLevel] = useState(mobile ? 1 : 0);
  return (
    <div
      ref={setContainer}
      aria-hidden="true"
      data-scene-canvas
      style={{
        position: "absolute",
        inset: "0 0 auto 0",
        height: "100lvh",
        zIndex: 1,
        pointerEvents: "none",
      }}
    >
      {container && mark && (
        <Canvas
          frameloop="demand"
          dpr={ratioFor(level)}
          shadows={{ type: PCFShadowMap }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: NeutralToneMapping }}
          resize={{ scroll: false }}
          style={{ pointerEvents: "none" }}
          tabIndex={-1}
          onCreated={({ gl }) => {
            gl.setClearColor(0, 0);
            gl.domElement.addEventListener("webglcontextlost", onFail);
          }}
        >
          <Studio />
          <GlassStudio />
          <Renderer container={container} onLevel={setLevel} />
          {[...store.slots.values()].map((s) => (
            <SlotView key={s.id} slot={s} mark={mark} container={container} />
          ))}
        </Canvas>
      )}
    </div>
  );
}
