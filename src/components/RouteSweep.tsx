"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * A quick wash of the page color when the route changes. It sits on top of the new page and
 * is invisible unless the animation is running, so nothing depends on it.
 */
export function RouteSweep() {
  const pathname = usePathname();
  const el = useRef<HTMLDivElement>(null);
  const last = useRef(pathname);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
  }, [pathname]);
  return <div ref={el} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 bg-background opacity-0" />;
}
