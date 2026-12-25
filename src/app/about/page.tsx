/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { site } from "@content/site";
import { team } from "@content/team";
import { PrincipleList } from "@/components/Principles";
import { ClosingCta, PageHeader } from "@/components/ui";
import { OfficeMap } from "@/components/OfficeMap";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: `Axiim Technologies is a product engineering consultancy founded in ${site.founded}, with offices in Toronto, Vancouver and Phoenix.`,
  path: "/about",
  image: "about",
});

export default function AboutPage() {
  return (
    <>
      <PageHeader title="Good engineering can be opened up and inspected." />
      <section className="wrap grid gap-x-8 gap-y-8 pb-[clamp(5rem,3.5rem+5vw,8rem)] lg:grid-cols-12">
        <h2 className="type-sub lg:col-span-4">Our story</h2>
        <div className="type-lead max-w-[56ch] space-y-5 lg:col-span-8">
          <p>
            Axiim Technologies was founded in {site.founded} to give product teams an engineering partner they could
            rely on. We are a product engineering consultancy with offices in Toronto, Vancouver and Phoenix.
          </p>
          <p className="text-muted">
            We work across product, platform, design and data. That means we can help shape a first prototype, build the
            system behind it, and keep it running once people depend on it.
          </p>
          <p className="text-muted">
            We care about the parts nobody sees: clear documentation, tests that mean something, and decisions you can
            trace back to a reason.
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="wrap section grid gap-x-8 gap-y-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="type-item text-muted">Mission</h2>
            <p className="type-section mt-3">{site.mission}</p>
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
            <h2 className="type-item text-muted">Vision</h2>
            <p className="type-lead mt-3">{site.vision}</p>
          </div>
        </div>
      </section>

      <section className="wrap section grid gap-x-8 gap-y-10 lg:grid-cols-12">
        <h2 className="type-section lg:col-span-4">What we hold to</h2>
        <PrincipleList className="lg:col-span-7 lg:col-start-6" />
      </section>

      <section className="wrap pb-[clamp(5rem,3.5rem+6vw,9.5rem)]">
        <h2 className="type-section">Team</h2>
        <ul className="mt-10 grid gap-x-8 gap-y-10 lg:grid-cols-2">
          {team.map((m) => (
            <li
              key={m.name}
              className="grid grid-cols-[6rem_1fr] gap-6 border-t border-line pt-7 sm:grid-cols-[9rem_1fr]"
            >
              {m.photo ? (
                <img
                  src={m.photo}
                  alt={m.name}
                  width={288}
                  height={288}
                  className="aspect-square w-full rounded-sm object-cover"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid aspect-square w-full place-items-center rounded-sm bg-text font-display text-4xl font-extrabold tracking-tight text-background sm:text-5xl"
                >
                  {m.initials}
                </span>
              )}
              <div>
                <h3 className="type-sub">{m.name}</h3>
                <p className="mt-1 font-medium">{m.role}</p>
                <p className="mt-3 max-w-[40ch] text-muted">{m.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-line bg-surface">
        <div className="wrap section grid items-center gap-x-8 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="type-section">Three offices, two countries.</h2>
            <ul className="mt-8">
              {site.offices.map((o) => (
                <li key={o.city} className="border-t border-line py-4">
                  <span className="type-sub">
                    {o.city}, {o.region}
                  </span>
                  <span className="block text-muted">{o.country}</span>
                </li>
              ))}
            </ul>
            <p className="border-t border-line pt-4 text-muted">{site.officesNote}</p>
          </div>
          <OfficeMap className="aspect-4/3 w-full lg:col-span-8" />
        </div>
      </section>
      <ClosingCta />
    </>
  );
}
