/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { principles, site } from "@content/site";
import { team } from "@content/team";
import { OfficeMap } from "@/components/OfficeMap";
import { ClosingCta } from "@/components/ui";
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
      <section className="stage stage-map">
        <div className="absolute inset-0">
          <OfficeMap className="size-full" />
        </div>
        <div data-clear className="stage-text wrap">
          <h1 className="type-display max-w-[7em]">Three offices, one engineering team.</h1>
          <p className="type-lead mt-7 max-w-[36ch] text-muted">
            {site.name} is a product engineering consultancy founded in {site.founded}.
          </p>
          <ul className="mt-8 flex flex-wrap gap-x-9 gap-y-3">
            {site.offices.map((o) => (
              <li key={o.city} className="border-t-2 border-action pt-2">
                <span className="type-item block">{o.city}</span>
                <span className="text-base text-muted">{o.country}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="contrast">
        <div className="wrap section grid gap-x-8 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="type-item text-muted">Mission</h2>
            <p className="type-display mt-4">{site.mission}</p>
          </div>
          <div className="space-y-8 self-end lg:col-span-4">
            <div>
              <h2 className="type-item text-muted">Vision</h2>
              <p className="type-lead mt-2">{site.vision}</p>
            </div>
            <div>
              <h2 className="type-item text-muted">What we do</h2>
              <p className="type-lead mt-2">
                We work across product, platform, design and data, from a first prototype to production at scale,{" "}
                {site.officesNote.charAt(0).toLowerCase() + site.officesNote.slice(1)}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="hold-title" className="wrap section">
        <h2 id="hold-title" className="type-display reveal">
          What we hold to.
        </h2>
        <ul className="mt-10 grid gap-x-8 sm:grid-cols-2">
          {principles.map((p) => (
            <li key={p.title} className="border-t border-line py-8">
              <h3 className="type-section">{p.title}</h3>
              <p className="type-lead mt-3 max-w-[38ch] text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="team-title" className="surface-band">
        <h2
          id="team-title"
          className="type-display reveal wrap max-w-none pt-[clamp(3rem,2rem+3vw,5rem)] pb-[clamp(1.5rem,1rem+2vw,3rem)]"
        >
          Team
        </h2>
        <ul className="people">
          {team.map((m) => (
            <li key={m.name}>
              {m.photo ? (
                <img src={m.photo} alt={m.name} width={800} height={800} loading="lazy" />
              ) : (
                <span aria-hidden="true" className="initials">
                  {m.initials}
                </span>
              )}
              <div>
                <h3 className="type-section">{m.name}</h3>
                <p className="mt-1 font-semibold">{m.role}</p>
                <p className="mt-3 max-w-[40ch] text-muted">{m.bio}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <ClosingCta />
    </>
  );
}
