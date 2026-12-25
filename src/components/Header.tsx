"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@content/site";
import { SceneSlot } from "@/three/SceneSlot";
import { Logo } from "./Logo";
import { ThemeButton } from "./ThemeControl";
import { Arrow } from "./ui";

export type MenuService = { slug: string; title: string; short: string };

export function Header({ services }: { services: MenuService[] }) {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const wide = matchMedia("(min-width: 64rem)");
    const close = () => {
      dialog.current?.close();
      setOpen(false);
    };
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (bar.current?.contains(document.activeElement)) trigger.current?.focus();
      setOpen(false);
    };
    const onDown = (e: PointerEvent) => !bar.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  const closePanel = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };
  const closeMenu = () => dialog.current?.close();
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);
  // A short delay, so crossing the bar does not open the panel and leaving a corner does not close it.
  const later = (e: React.PointerEvent, value: boolean, ms: number) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(value), ms);
  };

  return (
    <header
      ref={bar}
      className="site-header"
      data-solid={scrolled || open}
      onBlur={(e) => e.relatedTarget && !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <div className="site-bar wrap grid h-(--header) grid-cols-[1fr_auto] items-center gap-6 lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" aria-label={`${site.name}, home`} className="flex min-h-11 items-center justify-self-start">
          <span className="hidden sm:block">
            <Logo variant="horizontal" className="h-8" />
          </span>
          <span className="sm:hidden">
            <Logo variant="compact" className="h-9" />
          </span>
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {nav.map((i) => (
              <li key={i.href}>
                {i.href === "/services" ? (
                  <button
                    ref={trigger}
                    type="button"
                    className="nav-link"
                    data-current={!!current(i.href)}
                    aria-expanded={open}
                    aria-controls="services-menu"
                    onClick={(e) => {
                      clearTimeout(timer.current);
                      // A mouse has already opened it by hovering, so a click there keeps it open.
                      const { pointerType } = e.nativeEvent as PointerEvent;
                      setOpen((v) => pointerType === "mouse" || !v);
                    }}
                    onPointerEnter={(e) => later(e, true, 90)}
                    onPointerLeave={(e) => later(e, false, 220)}
                  >
                    {i.label}
                    <svg
                      className="nav-chevron"
                      width="10"
                      height="6"
                      viewBox="0 0 10 6"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="m1 1 4 4 4-4" stroke="currentColor" strokeWidth="1.75" />
                    </svg>
                  </button>
                ) : (
                  <Link
                    href={i.href}
                    aria-current={current(i.href)}
                    data-current={!!current(i.href)}
                    className="nav-link"
                  >
                    {i.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <ThemeButton />
          <Link href="/contact" className="button button-primary button-small ml-2 hidden lg:inline-flex">
            Talk to us
          </Link>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
            className="-mr-3 inline-flex min-h-11 items-center gap-2.5 px-3 font-medium lg:hidden"
          >
            Menu
            <svg width="20" height="12" viewBox="0 0 20 12" aria-hidden="true">
              <path d="M0 1h20M0 11h20" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </div>
      </div>

      <div
        id="services-menu"
        className="mega"
        data-open={open}
        onPointerEnter={() => clearTimeout(timer.current)}
        onPointerLeave={(e) => later(e, false, 220)}
      >
        <div className="wrap grid grid-cols-12 items-stretch gap-x-8 py-8">
          <ul className="col-span-8 grid grid-cols-2 gap-x-6">
            {services.map((s, i) => (
              <li key={s.slug}>
                <Link
                  href={`/services/${s.slug}`}
                  className="mega-link"
                  data-active={preview === i}
                  onPointerEnter={() => setPreview(i)}
                  onFocus={() => setPreview(i)}
                  onClick={closePanel}
                >
                  <span className="type-sub flex items-center gap-2.5">
                    {s.title} <Arrow />
                  </span>
                  <span className="mt-1 block max-w-[38ch] text-base text-muted">{s.short}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="col-span-4 flex flex-col">
            <div className="relative min-h-64 flex-1">
              {open && (
                <SceneSlot
                  scene={{ kind: "services", compact: "menu" }}
                  still={`service-${services[preview]!.slug}`}
                  active={preview}
                  onDark
                  overlay
                  className="contrast-stills size-full min-h-64"
                />
              )}
            </div>
            <Link
              href="/services"
              onClick={closePanel}
              className="mt-3 inline-flex min-h-11 items-center gap-2 self-start font-semibold text-link"
            >
              All services <Arrow />
            </Link>
          </div>
        </div>
      </div>

      <dialog ref={dialog} aria-label="Menu" className="menu">
        <div className="wrap flex min-h-full flex-col pb-8">
          <div className="flex h-(--header) shrink-0 items-center justify-between">
            <Link href="/" onClick={closeMenu} aria-label={`${site.name}, home`} className="flex min-h-11 items-center">
              <Logo variant="compact" className="h-9" />
            </Link>
            <button
              type="button"
              onClick={closeMenu}
              className="-mr-3 inline-flex min-h-11 items-center gap-2.5 px-3 font-medium"
            >
              Close
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="m1 1 14 14M15 1 1 15" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-2">
            <ul>
              {nav.map((i) => (
                <li key={i.href} className="border-b border-line">
                  <Link
                    href={i.href}
                    onClick={closeMenu}
                    aria-current={current(i.href)}
                    className="flex min-h-16 items-center justify-between font-display text-4xl font-extrabold tracking-tight aria-[current]:text-link"
                  >
                    {i.label} <Arrow />
                  </Link>
                  {i.href === "/services" && (
                    <ul className="grid gap-x-4 pb-4 xs:grid-cols-2">
                      {services.map((s) => (
                        <li key={s.slug}>
                          <Link
                            href={`/services/${s.slug}`}
                            onClick={closeMenu}
                            className="flex min-h-11 items-center text-muted hover:text-text"
                          >
                            {s.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto pt-8">
            <Link href="/contact" onClick={closeMenu} className="button button-primary w-full">
              Talk to us
            </Link>
            <p className="mt-4 text-center">
              <a href={`mailto:${site.email}`} className="text-link inline-flex min-h-11 items-center">
                {site.email}
              </a>
            </p>
          </div>
        </div>
      </dialog>
    </header>
  );
}
