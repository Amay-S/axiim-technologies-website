import type { Metadata } from "next";
import Link from "next/link";
import { caseStudies, hasApprovedWork, trustLine } from "@content/case-studies";
import { engagements, stages } from "@content/process";
import { principles, site } from "@content/site";
import { services } from "@content/services";
import { HeroStage } from "@/components/HeroStage";
import { ServicesShowcase } from "@/components/ServicesShowcase";
import { CasePanels } from "@/components/CasePanels";
import { Arrow, ButtonLink, CtaLinks, EngagementShape } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

const title = `${site.name}: ${site.tagline}`;
export const metadata: Metadata = {
  ...pageMetadata({ title, description: site.subline, path: "/" }),
  title: { absolute: title },
};

export default function Home() {
  return (
    <>
      <section id="hero" className="hero">
        <HeroStage items={services.map(({ slug, title }) => ({ slug, title }))} />
        <div data-clear className="hero-text wrap">
          <h1 className="type-hero max-w-[8.2em]">{site.headline}</h1>
          <p className="type-lead mt-7 max-w-[36ch] text-muted lg:mt-9 lg:max-w-[31ch] xl:max-w-[36ch]">
            {site.subline}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/contact" arrow>
              Talk to us
            </ButtonLink>
            <ButtonLink href="#services" variant="secondary">
              See our services
            </ButtonLink>
          </div>
        </div>
        <div className="hero-strip">
          <ul className="wrap">
            <li>Founded {site.founded}</li>
            <li>{site.offices.map((o) => o.city).join(", ")}</li>
            <li>{site.reply}</li>
          </ul>
        </div>
      </section>

      <ServicesShowcase
        title="Six services, one team."
        items={services.map(({ slug, title, summary, deliverables }) => ({
          slug,
          title,
          summary,
          deliverables: deliverables.map((d) => d.title),
        }))}
      />

      <section id="engage" aria-labelledby="engage-title" className="surface-band">
        <div className="wrap flex max-w-none flex-wrap items-end justify-between gap-x-10 gap-y-4 pt-[clamp(3rem,2rem+3vw,5rem)] pb-[clamp(2rem,1.5rem+2vw,3.5rem)]">
          <h2 id="engage-title" className="type-display reveal">
            Four ways to work with us.
          </h2>
          <p className="type-lead max-w-[34ch] text-muted">
            Each drawing shows how much of the work, from discovery to operation, we take on.
          </p>
        </div>
        <ul className="panels">
          {engagements.map((e) => (
            <li key={e.title}>
              <Link href={`/services/${e.service}`} className="panel">
                <EngagementShape shape={e.shape} />
                <h3 className="type-section">{e.title}</h3>
                <p>{e.body}</p>
                <p className="panel-fit">
                  <strong>Good fit when</strong> {e.fit.charAt(0).toLowerCase() + e.fit.slice(1)}
                </p>
                <Arrow className="panel-arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {hasApprovedWork && <Work />}

      <section id="deliver" aria-labelledby="deliver-title" className="overflow-clip">
        <div className="wrap pt-[clamp(3.5rem,2.5rem+4vw,6.5rem)]">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
            <h2 id="deliver-title" className="type-display reveal max-w-[13ch]">
              From first question to steady running.
            </h2>
            <Link href="/process" className="text-cue">
              How an engagement runs <Arrow />
            </Link>
          </div>
        </div>
        <ol className="timeline">
          {stages.map((s) => (
            <li key={s.title}>
              <h3 className="type-section">{s.title}</h3>
              <p className="mt-3 text-muted">{s.body}</p>
              <p className="mt-4 font-medium">{s.youGet}</p>
            </li>
          ))}
        </ol>
        <ul className="principles">
          {principles.map((p) => (
            <li key={p.title}>
              <h3 className="type-sub">{p.title}</h3>
              <p className="mt-2 text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="closing" className="on-orange finale">
        <div className="absolute inset-0">
          <SceneSlot
            scene={{ kind: "assembled", side: "right", ground: "orange" }}
            still="finale"
            cover
            className="size-full"
          />
        </div>
        <div data-clear className="wrap relative z-2">
          <h2 className="type-hero max-w-[7em]">{site.closing.title}</h2>
          <p className="type-lead mt-7 max-w-[34ch]">{site.closing.body}</p>
          <CtaLinks />
        </div>
      </section>
    </>
  );
}

/** Approved case studies as edge-to-edge panels. Not rendered at all while none are approved. */
function Work() {
  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap flex max-w-none flex-wrap items-end justify-between gap-x-10 gap-y-4 py-[clamp(2.5rem,2rem+2.5vw,4.5rem)]">
        <h2 id="work-title" className="type-display reveal">
          Client work
        </h2>
        <p className="type-lead max-w-[34ch] text-muted">{trustLine}</p>
      </div>
      <CasePanels items={caseStudies.slice(0, 3)} />
    </section>
  );
}
