/* eslint-disable @next/next/no-img-element -- small SVGs, nothing for the image optimizer to do */

/** Swaps the supplied files by theme. The link around it carries the accessible name. */
export function Logo({ variant, className = "" }: { variant: "horizontal" | "compact"; className?: string }) {
  const [w, h] = variant === "horizontal" ? [929, 120] : [365, 120];
  return (
    <>
      <img
        src={`/brand/logo-${variant}.svg`}
        alt=""
        width={w}
        height={h}
        className={`only-light w-auto ${className}`}
      />
      <img
        src={`/brand/logo-${variant}-on-dark.svg`}
        alt=""
        width={w}
        height={h}
        className={`only-dark w-auto ${className}`}
      />
    </>
  );
}
