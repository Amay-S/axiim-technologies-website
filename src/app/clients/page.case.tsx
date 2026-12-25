// Off for now. `page.case.tsx` becomes a page again once a case study is approved (see next.config.ts).
// Then also add it back to `nav` in content/site.ts.
import type { Metadata } from "next";
import Link from "next/link";
import { caseStudies, hasApprovedWork, industries } from "@content/case-studies";
import { stages } from "@content/process";
import { services } from "@content/services";
import { site } from "@content/site";
import { CasePanels } from "@/components/CasePanels";
import { Arrow, ButtonLink, ClosingCta } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Clients",
  description: "Who Axiim Technologies works with, and what each side brings to an engagement.",
  path: "/clients",
  image: "clients",
});

export default function ClientsPage() {
  return (
    <>
      <section className="stage stage-right">
        <div className="absolute inset-0">
          <SceneSlot scene={{ kind: "assembled", side: "left" }} still="clients" cover className="size-full" />
        </div>
        <div data-clear className="stage-text wrap">
          <h1 className="type-hero max-w-[6em]">Who we work with.</h1>
          <p className="type-lead mt-7 max-w-[38ch] text-muted">{site.mission}</p>
          <div className="mt-8">
            <ButtonLink href="/contact" arrow>
              Talk to us
            </ButtonLink>
          </div>
        </div>
      </section>

      {hasApprovedWork && (
        <section aria-labelledby="work-title">
          <div className="wrap flex max-w-none flex-wrap items-end justify-between gap-x-10 gap-y-4 py-[clamp(2.5rem,2rem+2.5vw,4.5rem)]">
            <h2 id="work-title" className="type-display reveal">
              Client work
            </h2>
            <p className="type-lead max-w-[44ch] text-muted">
              Industries we serve: {industries.map((i) => i.name).join(", ")}.
            </p>
          </div>
          <CasePanels items={caseStudies} />
        </section>
      )}

      <section aria-labelledby="teams-title" className="surface-band">
        <h2
          id="teams-title"
          className="type-display reveal wrap max-w-none pt-[clamp(3rem,2rem+3vw,5rem)] pb-[clamp(2rem,1.5rem+2vw,3.5rem)]"
        >
          Teams at different points.
        </h2>
        <ul className="teams">
          {services.map((s) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`} className="sweep-row">
                <span className="type-sub">{s.audience}</span>
                <span className="sweep-muted mt-6 flex items-center justify-between gap-4 font-medium">
                  {s.title} <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sides-title" className="wrap section">
        <h2 id="sides-title" className="type-display reveal max-w-[12ch]">
          What each side brings.
        </h2>
        <div className="mt-10">
          <table className="ledger">
            <thead>
              <tr>
                <th scope="col">Stage</th>
                <th scope="col">You get</th>
                <th scope="col">We need from you</th>
              </tr>
            </thead>
            <tbody>
              {stages.map((s) => (
                <tr key={s.title}>
                  <th scope="row" className="type-section">
                    {s.title}
                  </th>
                  <td>{s.youGet}</td>
                  <td>{s.fromYou}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <ClosingCta title="Working on something like this?" body="Tell us about your product and the team around it." />
    </>
  );
}
