import type { Metadata } from "next";
import Link from "next/link";
import { services } from "@content/services";
import { SceneSlot } from "@/three/SceneSlot";
import { Arrow, ClosingCta, PageHeader } from "@/components/ui";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description:
    "Product engineering, cloud and DevOps, design systems, data and AI, staff augmentation, and support from one senior engineering team.",
  path: "/services",
  image: "services",
});

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        title="Senior engineering, from first idea to steady running."
        lead="Six services that work alone or together. Start with the one that matches the problem in front of you."
      />
      <ul className="wrap pb-[clamp(5rem,3.5rem+6vw,9rem)]">
        {services.map((s, i) => (
          <li
            key={s.slug}
            className="group relative grid items-center gap-x-8 gap-y-5 border-t border-line py-9 sm:grid-cols-[11rem_1fr] lg:grid-cols-12"
          >
            <SceneSlot
              scene={{ kind: "plate", index: i }}
              still={`plate-${s.slug}`}
              className="aspect-square w-full max-w-44 lg:col-span-2"
            />
            <div className="lg:col-span-6">
              <h2 className="type-section">
                <Link href={`/services/${s.slug}`} className="after:absolute after:inset-0">
                  {s.title}
                </Link>
              </h2>
              <p className="mt-3 max-w-[56ch] text-muted">{s.summary}</p>
            </div>
            <div className="sm:col-start-2 lg:col-span-3 lg:col-start-9">
              <h3 className="font-bold">Who it’s for</h3>
              <p className="mt-1 text-muted">{s.audience}</p>
            </div>
            <span className="hidden justify-self-end text-link lg:block">
              <Arrow className="scale-150" />
            </span>
          </li>
        ))}
      </ul>
      <ClosingCta
        title="Not sure which one fits?"
        body="Describe the problem in a few lines. We will suggest where to start."
      />
    </>
  );
}
