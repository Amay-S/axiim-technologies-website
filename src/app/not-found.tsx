import type { Metadata } from "next";
import Link from "next/link";
import { nav } from "@content/site";
import { ButtonLink } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="stage">
      <div className="absolute inset-0">
        <SceneSlot scene={{ kind: "layer", index: 4 }} still="layer-staff-augmentation" cover className="size-full" />
      </div>
      <div data-clear className="stage-text wrap">
        <h1 className="type-hero max-w-[6em]">This part is missing.</h1>
        <p className="type-lead mt-6 max-w-[42ch] text-muted">
          The page may have moved, or the address may have a typo. These should get you back on track.
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-7">
          {[...nav, { label: "Contact", href: "/contact" }].map((i) => (
            <li key={i.href}>
              <Link href={i.href} className="text-link inline-flex min-h-11 items-center">
                {i.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <ButtonLink href="/" arrow>
            Go to the home page
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
