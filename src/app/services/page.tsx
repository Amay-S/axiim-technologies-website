import type { Metadata } from "next";
import Link from "next/link";
import { services } from "@content/services";
import { ServiceShelf } from "@/components/ServiceShelf";
import { Arrow, ClosingCta } from "@/components/ui";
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
      <header className="wrap grid items-end gap-x-8 gap-y-5 pt-[clamp(2rem,1.5rem+2.5vw,4rem)] pb-[clamp(1.5rem,1rem+2vw,3rem)] lg:grid-cols-12">
        <h1 className="type-display max-w-[15ch] lg:col-span-8">
          Senior engineering, from first idea to steady running.
        </h1>
        <p className="type-lead max-w-[36ch] text-muted lg:col-span-4">
          Six services that work alone or together. Start with the one that matches the problem in front of you.
        </p>
      </header>
      <ServiceShelf items={services.map(({ slug, title, short }) => ({ slug, title, short }))} />

      <section aria-labelledby="problems-title" className="contrast">
        <h2 id="problems-title" className="type-section reveal wrap pt-[clamp(3rem,2rem+3vw,5rem)] pb-8">
          Which of these sounds like you?
        </h2>
        <ul>
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="sweep-row">
                <span className="wrap grid items-center gap-x-8 gap-y-1 py-6 lg:grid-cols-12 lg:py-7">
                  <span className="type-section text-balance lg:col-span-8">{s.problem.title}</span>
                  <span className="sweep-muted flex items-center justify-between gap-4 font-medium lg:col-span-4">
                    {s.title} <Arrow />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <ClosingCta
        title="Not sure which one fits?"
        body="Describe the problem in a few lines and we can work out where to start."
      />
    </>
  );
}
