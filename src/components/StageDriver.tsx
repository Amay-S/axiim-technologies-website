"use client";

import { useEffect } from "react";
import { setStage, store, type StageState } from "@/three/store";

/** Must match the media query for the pinned services section in globals.css. */
const STAGE = "(min-width: 64rem) and (min-height: 40rem) and (prefers-reduced-motion: no-preference)";

/** Turns scroll position into the numbers that drive the home page sequence. */
export function StageDriver() {
  useEffect(() => {
    const media = matchMedia(STAGE);
    let stop: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled || !media.matches) return;
      gsap.registerPlugin(ScrollTrigger);

      const anchors = Object.fromEntries(
        [...document.querySelectorAll<HTMLElement>("[data-anchor]")].map((e) => [e.dataset.anchor!, e]),
      );
      const stage: StageState = { anchors, hero: 0, services: 0, cover: 0, principles: 0, closing: 0, active: 0 };
      const rows = [...document.querySelectorAll<HTMLElement>("[data-service]")];
      const track = document.querySelector<HTMLElement>(".services-track")!;

      const ctx = gsap.context(() => {
        const progress = (key: "hero" | "services" | "closing", vars: ScrollTrigger.Vars) =>
          ScrollTrigger.create({
            ...vars,
            onUpdate: (s) => (stage[key] = s.progress),
            onRefresh: (s) => (stage[key] = s.progress),
          });

        progress("hero", { trigger: "#trust", start: "top 85%", end: "top 20%" });
        progress("services", { trigger: track, start: "top 70%", end: "top top" });
        progress("closing", { trigger: "#closing", start: "top 75%", end: "center 62%" });

        const setActive = (i: number) => {
          if (i === stage.active) return;
          stage.active = i;
          rows.forEach((r, n) => (r.dataset.active = String(n === i)));
        };
        const onServices = (s: ScrollTrigger) =>
          setActive(Math.min(rows.length - 1, Math.floor(s.progress * rows.length)));
        ScrollTrigger.create({
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          onUpdate: onServices,
          onRefresh: onServices,
        });

        // Past the middle of the work section the object is hidden, and becomes a single plate.
        const onCover = (s: ScrollTrigger) => (stage.cover = s.progress > 0 ? 1 : 0);
        ScrollTrigger.create({
          trigger: "#work",
          start: "center center",
          end: "max",
          onUpdate: onCover,
          onRefresh: onCover,
        });

        gsap.utils.toArray<HTMLElement>("[data-principle]").forEach((el, i) =>
          ScrollTrigger.create({
            trigger: el,
            start: "top 55%",
            end: "bottom 55%",
            onEnter: () => (stage.principles = i),
            onEnterBack: () => (stage.principles = i),
          }),
        );
      });

      // Keyboard users move through the list by tabbing: bring the focused service into view.
      const onFocus = (e: FocusEvent) => {
        const row = (e.target as HTMLElement).closest<HTMLElement>("[data-service]");
        if (!row || !(e.target as HTMLElement).matches(":focus-visible")) return;
        const i = Number(row.dataset.service);
        const top = track.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: top + ((i + 0.5) / rows.length) * (track.offsetHeight - window.innerHeight),
          behavior: "instant",
        });
      };
      track.addEventListener("focusin", onFocus);
      setStage(stage);
      const refresh = setTimeout(() => ScrollTrigger.refresh(), 600);

      stop = () => {
        clearTimeout(refresh);
        track.removeEventListener("focusin", onFocus);
        ctx.revert();
        if (store.stage === stage) setStage(null);
        stop = undefined;
      };
    };

    const sync = () => (media.matches ? void start() : stop?.());
    sync();
    media.addEventListener("change", sync);
    return () => {
      cancelled = true;
      media.removeEventListener("change", sync);
      stop?.();
    };
  }, []);
  return null;
}
