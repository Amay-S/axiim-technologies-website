"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  BackSide,
  DirectionalLight,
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
import { Stage } from "./stage";
import { getVersion, type Slot, store, subscribe } from "./store";

const FOV = 24;
const HALF_TAN = Math.tan(MathUtils.degToRad(FOV / 2));
const isDark = () => document.documentElement.dataset.theme === "dark";

/** The two studios. Each is rendered once from area lights, so there is no HDR to download. */
const studios = { light: new Scene(), dark: new Scene() };

/** Render quality, lowered in steps when frames take too long. */
const QUALITY = [
  { dpr: 2, shadows: true },
  { dpr: 1.5, shadows: true },
  { dpr: 1.25, shadows: false },
  { dpr: 1, shadows: false },
];

/** One scene with its own camera and lights, drawn into one rectangle of the canvas. */
class View {
  scene = new Scene();
  camera = new PerspectiveCamera(FOV, 1, 0.5, 60);
  key = new DirectionalLight("#ffffff", 1);
  rim = new DirectionalLight("#ffffff", 0);
  dark: number | null = null;

  constructor() {
    this.key.position.set(-2.6, 4.2, 5);
    this.key.shadow.mapSize.set(1024, 1024);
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
type Draw = { view: View; x: number; y: number; w: number; h: number };
const queue: Draw[] = [];
let busy = false;

const frameFor = (t: number, dt: number, dark: number, slot?: Slot): Frame => ({
  t: store.reducedMotion ? 4.2 : t,
  dt,
  dark,
  yaw: 0,
  pitch: 0,
  pointer: store.reducedMotion || slot ? { x: 0, y: 0 } : store.pointer,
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
  const view = useMemo(() => new View(), []);
  const turn = useRef({ yaw: 0, pitch: 0 });
  const labels = useMemo(
    () =>
      model instanceof OfficesModel
        ? model.markers.map((m) => ({ m, el: slot.el.querySelector<HTMLElement>(`[data-city="${m.name}"]`) }))
        : [],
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
    const frame = { ...frameFor(clock.elapsedTime, dt, dark, slot), yaw: k.yaw, pitch: k.pitch };
    if (model.update(frame) || turning || dark !== target) busy = true;

    const aspect = r.width / r.height;
    view.camera.aspect = aspect;
    view.camera.position.z = model.fit / 2 / HALF_TAN / Math.min(1, aspect);
    view.camera.updateProjectionMatrix();
    const c = container.getBoundingClientRect();
    queue.push({ view, x: r.left - c.left, y: r.top - c.top, w: r.width, h: r.height });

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

function StageView({ mark }: { mark: MarkGeometry }) {
  const stage = useMemo(() => new Stage(mark), [mark]);
  const view = useMemo(() => {
    const v = new View();
    v.camera.position.z = 12;
    const c = v.key.shadow.camera;
    c.left = c.bottom = -4;
    c.right = c.top = 4;
    c.far = 22;
    return v;
  }, []);
  useEffect(
    () => () => {
      stage.dispose();
      view.dispose();
    },
    [stage, view],
  );

  useFrame(({ clock, size }, delta) => {
    const dt = Math.min(delta, 0.05);
    const target = stage.overDark || isDark() ? 1 : 0;
    const dark = view.light(target, dt, false);
    view.camera.aspect = size.width / size.height;
    view.camera.updateProjectionMatrix();
    if (!stage.update(frameFor(clock.elapsedTime, dt, dark), view.camera, size.width, size.height)) return;
    // Keep the light and its shadow centered on the object as it travels.
    view.key.position.set(-2.6, 4.2, 6).add(stage.group.position);
    view.key.target.position.copy(stage.group.position);
    queue.push({ view, x: 0, y: 0, w: size.width, h: size.height });
    busy = true;
  });
  return createPortal(<primitive object={stage.group} />, view.scene);
}

/** Runs after the scenes have updated, then draws every queued view. */
function Renderer({ container, fixed }: { container: HTMLElement; fixed: boolean }) {
  const { gl, invalidate, setDpr } = useThree();
  const pace = useRef({ sum: 0, n: 0, level: 0, wasBusy: false });
  const ready = useRef(false);

  useEffect(() => {
    store.invalidate = () => invalidate();
    const mobile = matchMedia("(max-width: 63.99rem), (pointer: coarse)").matches;
    pace.current.level = mobile ? 1 : 0;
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
  }, [invalidate]);

  // Before the scenes: in document mode the canvas is part of the page and is moved
  // to cover the viewport, so objects never drift from the text while scrolling.
  useFrame(() => {
    queue.length = 0;
    busy = false;
    if (!fixed) {
      const max = document.documentElement.scrollHeight - container.offsetHeight;
      container.style.transform = `translateY(${Math.max(0, Math.min(window.scrollY, max))}px)`;
    }
  }, -1);

  useFrame(({ size }, delta) => {
    gl.setScissorTest(false);
    gl.clear();
    let drawn = false;
    if (queue.length && studios.light.environment) {
      gl.setScissorTest(true);
      gl.autoClear = false;
      for (const { view, x, y, w, h } of queue) {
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
        if (p.sum / p.n > 1 / 38 && p.level < QUALITY.length - 1) {
          p.level++;
          setDpr(Math.min(window.devicePixelRatio, QUALITY[p.level]!.dpr));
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

export default function World({ onFail }: { onFail: () => void }) {
  useSyncExternalStore(subscribe, getVersion, () => 0);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [mark, setMark] = useState<MarkGeometry | null>(null);
  const fixed = store.stage !== null;

  useEffect(() => {
    let live = true;
    loadMark().then((m) => live && setMark(m), onFail);
    return () => void (live = false);
  }, [onFail]);

  const mobile = useMemo(() => matchMedia("(max-width: 63.99rem), (pointer: coarse)").matches, []);
  return (
    <div
      ref={setContainer}
      aria-hidden="true"
      data-scene-canvas
      style={{
        position: fixed ? "fixed" : "absolute",
        inset: "0 0 auto 0",
        height: fixed ? "100vh" : "100lvh",
        zIndex: 1,
        pointerEvents: "none",
        transform: fixed ? "none" : undefined,
      }}
    >
      {container && mark && (
        <Canvas
          frameloop="demand"
          dpr={[1, mobile ? 1.5 : 2]}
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
          <Renderer container={container} fixed={fixed} />
          {fixed && <StageView mark={mark} />}
          {[...store.slots.values()].map((s) => (
            <SlotView key={s.id} slot={s} mark={mark} container={container} />
          ))}
        </Canvas>
      )}
    </div>
  );
}
