"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@content/site";
import { Logo } from "./Logo";
import { ThemeRadios, ThemeSelect } from "./ThemeControl";

export function Header() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > 160);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const wide = matchMedia("(min-width: 64rem)");
    const close = () => dialog.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  const close = () => dialog.current?.close();
  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <div
      className={`site-header sticky top-0 z-50 border-b bg-background ${scrolled ? "border-line" : "border-transparent"}`}
      data-hidden={hidden}
    >
      <header className="wrap flex h-(--header) items-center justify-between gap-6">
        <Link href="/" aria-label={`${site.name}, home`} className="flex min-h-11 items-center">
          <span className="hidden sm:block">
            <Logo variant="horizontal" className="h-8" />
          </span>
          <span className="sm:hidden">
            <Logo variant="compact" className="h-9" />
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((i) => (
            <Link
              key={i.href}
              href={i.href}
              aria-current={current(i.href)}
              className="inline-flex min-h-11 items-center px-3.5 font-medium text-muted underline-offset-8 transition-colors hover:text-text aria-[current]:text-text aria-[current]:underline aria-[current]:decoration-action aria-[current]:decoration-2"
            >
              {i.label}
            </Link>
          ))}
          <span className="mx-2 h-6 w-px bg-line" aria-hidden="true" />
          <ThemeSelect />
          <Link href="/contact" className="button button-primary button-small ml-3">
            Talk to us
          </Link>
        </nav>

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
      </header>

      <dialog
        ref={dialog}
        aria-label="Menu"
        className="menu m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-background text-text"
      >
        <div className="wrap flex min-h-full flex-col pb-8">
          <div className="flex h-(--header) shrink-0 items-center justify-between">
            <Link href="/" onClick={close} aria-label={`${site.name}, home`} className="flex min-h-11 items-center">
              <Logo variant="compact" className="h-9" />
            </Link>
            <button
              type="button"
              onClick={close}
              className="-mr-3 inline-flex min-h-11 items-center gap-2.5 px-3 font-medium"
            >
              Close
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="m1 1 14 14M15 1 1 15" stroke="currentColor" strokeWidth="2" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-4">
            <ul>
              {nav.map((i) => (
                <li key={i.href} className="border-b border-line">
                  <Link
                    href={i.href}
                    onClick={close}
                    aria-current={current(i.href)}
                    className="flex min-h-16 items-center font-display text-3xl font-bold tracking-tight aria-[current]:text-link"
                  >
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link href="/contact" onClick={close} className="button button-primary mt-8 w-full">
            Talk to us
          </Link>
          <div className="mt-auto pt-10">
            <ThemeRadios />
          </div>
        </div>
      </dialog>
    </div>
  );
}
