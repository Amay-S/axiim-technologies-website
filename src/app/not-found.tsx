import type { Metadata } from "next";
import Link from "next/link";
import { nav } from "@content/site";
import { ButtonLink } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="wrap grid min-h-[72vh] items-center gap-x-8 gap-y-8 py-16 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <h1 className="type-title">This part is missing.</h1>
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
      <SceneSlot
        scene={{ kind: "exploded" }}
        still="exploded"
        className="aspect-4/3 w-full lg:col-span-6"
      />
    </div>
  );
}
