"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { getVersion, store, subscribe } from "./store";

const World = dynamic(() => import("./World"), { ssr: false });

/** False without WebGL 2, or when it would run in slow software emulation. */
function canRender() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return gl !== null;
  } catch {
    return false;
  }
}

/** Loads the 3D code after the page has painted, and only on pages that use it. */
export function SceneRoot() {
  useSyncExternalStore(subscribe, getVersion, () => 0);
  const [state, setState] = useState<"waiting" | "on" | "off">("waiting");
  const wanted = state === "waiting" && (store.slots.size > 0 || store.stage !== null);

  const fail = useCallback(() => {
    document.documentElement.dataset.gl = "off";
    setState("off");
  }, []);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => {
      store.reducedMotion = media.matches;
      store.invalidate();
    };
    set();
    media.addEventListener("change", set);
    return () => media.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    if (!wanted) return;
    let idle = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => (canRender() ? setState("on") : fail());
    const queue = () => {
      if ("requestIdleCallback" in window) idle = requestIdleCallback(start, { timeout: 1500 });
      else timer = setTimeout(start, 200);
    };
    if (document.readyState === "complete") queue();
    else window.addEventListener("load", queue, { once: true });
    return () => {
      window.removeEventListener("load", queue);
      if (idle) cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, [wanted, fail]);

  return state === "on" ? <World onFail={fail} /> : null;
}
