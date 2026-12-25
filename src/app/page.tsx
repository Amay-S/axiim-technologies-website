import type { Metadata } from "next";
import Link from "next/link";
import { caseStudies, hasApprovedWork, industries } from "@content/case-studies";
import { principles, site } from "@content/site";
import { services } from "@content/services";
import { StageDriver } from "@/components/StageDriver";
import { UnapprovedTag } from "@/components/CaseCard";
import { Arrow, ButtonLink } from "@/components/ui";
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
      <StageDriver />

      <section
        id="hero"
        className="wrap grid items-center gap-x-8 pb-12 lg:min-h-[calc(100svh-var(--header))] lg:grid-cols-12 lg:pb-16"
      >
        <div className="relative z-2 pt-10 sm:pt-16 lg:col-span-7 lg:pt-0">
          <h1 className="type-hero max-w-[11ch]">{site.headline}</h1>
          <p className="type-lead mt-7 max-w-[46ch] text-muted">{site.subline}</p>
          <div className="mt-9 flex flex-wrap gap-4">
            <ButtonLink href="/contact" arrow>
              Talk to us
            </ButtonLink>
            <ButtonLink href="/services" variant="secondary">
              See our services
            </ButtonLink>
          </div>
        </div>
        <div className="mt-6 lg:col-span-5 lg:mt-0">
          <div data-anchor="hero" className="stage-only aspect-square w-full" />
          <SceneSlot
            scene={{ kind: "mark" }}
            still="mark"
            className="slot-only mx-auto aspect-square w-full max-w-md lg:max-w-none"
          />
        </div>
      </section>

      <section id="trust" className="wrap grid gap-x-8 pt-12 pb-[clamp(5rem,3rem+7vw,10rem)] lg:grid-cols-12">
        <div className="relative z-2 lg:col-span-7">
          <h2 className="type-section">
            {hasApprovedWork ? site.trustLine : `Engineering digital products since ${site.founded}.`}
          </h2>
          <p className="type-lead measure mt-6 text-muted">{site.whatWeDo}</p>
          <h3 className="type-item mt-12">Industries we serve</h3>
          <ul className="mt-4 grid sm:grid-cols-2 sm:gap-x-8">
            {industries.map((i) => (
              <li key={i.name} className="type-sub border-t border-line py-4">
                {i.name}
              </li>
            ))}
          </ul>
        </div>
        <div data-anchor="trust" className="stage-only col-span-5 self-stretch" />
      </section>

      <section id="services" aria-labelledby="services-title">
        <div className="services-track">
          <div className="services-pin">
            <div className="wrap grid gap-x-8 lg:grid-cols-12">
              <div className="services-list relative z-2 col-span-full">
                <h2 className="services-title type-section max-w-[16ch] pb-10" id="services-title">
                  Six services, one engineering team.
                </h2>
                <ul>
                  {services.map((s, i) => (
                    <li
                      key={s.slug}
                      data-service={i}
                      data-active={i === 0}
                      className="service-row grid grid-cols-1 items-center gap-x-10 border-t border-line py-10 sm:grid-cols-[minmax(0,14rem)_1fr]"
                    >
                      <SceneSlot
                        scene={{ kind: "plate", index: i }}
                        still={`plate-${s.slug}`}
                        className="slot-only aspect-square w-full max-w-56"
                      />
                      <div>
                        <h3>
                          <Link
                            href={`/services/${s.slug}`}
                            className="service-name type-section inline-flex min-h-11 items-center"
                          >
                            {s.title}
                          </Link>
                        </h3>
                        <div className="service-body">
                          <div>
                            <p className="mt-2 max-w-[48ch] text-muted">{s.summary}</p>
                            <p className="mt-3 pb-4">
                              <Link
                                href={`/services/${s.slug}`}
                                tabIndex={-1}
                                aria-hidden="true"
                                className="group inline-flex min-h-11 items-center gap-2 font-medium text-link"
                              >
                                How we approach it <Arrow />
                              </Link>
                            </p>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div data-anchor="services" className="stage-only col-span-7 h-full min-h-[70vh]" />
            </div>
          </div>
        </div>
      </section>

      <section id="work" className="relative z-2 border-y border-line bg-surface">
        <div className="wrap section">{hasApprovedWork ? <Work /> : <Industries />}</div>
      </section>

      <section
        id="principles"
        className="wrap grid gap-x-8 pt-[clamp(5rem,3.5rem+6vw,9.5rem)] pb-[clamp(3rem,2rem+5vw,8rem)] lg:grid-cols-12"
      >
        <h2 className="type-section relative z-2 lg:col-span-6">How we work</h2>
        <div className="lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
          <div className="lg:sticky lg:top-[14vh]">
            <div data-anchor="principles" className="stage-only aspect-square max-h-[70vh] w-full" />
            <SceneSlot
              scene={{ kind: "plate", index: 0 }}
              still="plate-product-engineering"
              className="slot-only mt-6 aspect-square w-full max-w-72 lg:max-w-none"
            />
          </div>
        </div>
        <div className="relative z-2 mt-6 lg:col-span-6 lg:row-start-2 lg:mt-10">
          <ul>
            {principles.map((p, i) => (
              <li
                key={p.title}
                data-principle={i}
                className="border-t border-line py-9 lg:flex lg:min-h-[44vh] lg:flex-col lg:justify-center"
              >
                <h3 className="type-section">{p.title}</h3>
                <p className="type-lead mt-4 max-w-[44ch] text-muted">{p.body}</p>
              </li>
            ))}
          </ul>
          <p className="border-t border-line pt-8">
            <Link href="/process" className="group inline-flex min-h-11 items-center gap-2 font-medium text-link">
              See how an engagement runs <Arrow />
            </Link>
          </p>
        </div>
      </section>

      <section id="closing" className="contrast">
        <div className="wrap grid items-center gap-x-8 gap-y-10 py-[clamp(5rem,4rem+6vw,9rem)] lg:grid-cols-12">
          <div className="relative z-2 lg:col-span-7">
            <h2 className="type-title max-w-[12ch]">{site.closing.title}</h2>
            <p className="type-lead mt-6 max-w-[44ch] text-muted">{site.closing.body}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <ButtonLink href="/contact" arrow>
                Talk to us
              </ButtonLink>
              <a href={`mailto:${site.email}`} className="text-link inline-flex min-h-11 items-center">
                {site.email}
              </a>
            </div>
          </div>
          <div className="lg:col-span-5">
            <div data-anchor="closing" className="stage-only aspect-square w-full" />
            <SceneSlot
              scene={{ kind: "mark" }}
              still="mark"
              onDark
              className="slot-only mx-auto aspect-square w-full max-w-sm lg:max-w-none"
            />
          </div>
        </div>
      </section>
    </>
  );
}

/* eslint-disable @next/next/no-img-element -- pre-rendered stills, already sized and compressed */
function CaseStill({ name }: { name: string }) {
  return (
    <>
      <img
        src={`/stills/case-${name}-light.webp`}
        alt=""
        width={800}
        height={600}
        loading="lazy"
        className="only-light w-full"
      />
      <img
        src={`/stills/case-${name}-dark.webp`}
        alt=""
        width={800}
        height={600}
        loading="lazy"
        className="only-dark w-full"
      />
    </>
  );
}

function Industries() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h2 className="type-section max-w-[18ch]">Built around how your industry works.</h2>
        <Link href="/clients" className="group inline-flex min-h-11 items-center gap-2 font-medium text-link">
          Industries we serve <Arrow />
        </Link>
      </div>
      <ul className="mt-14 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {industries.map((i) => (
          <li key={i.name}>
            <CaseStill name={i.illustration} />
            <h3 className="type-sub mt-4">{i.name}</h3>
            <p className="mt-1.5 max-w-[36ch] text-muted">{i.focus}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

function Work() {
  const [first, ...rest] = caseStudies;
  if (!first) return null;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <h2 className="type-section max-w-[18ch]">Selected client work</h2>
        <Link href="/clients" className="group inline-flex min-h-11 items-center gap-2 font-medium text-link">
          All client work <Arrow />
        </Link>
      </div>
      <article className="relative mt-14 grid items-center gap-x-10 gap-y-6 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <CaseStill name={first.illustration} />
        </div>
        <div className="lg:col-span-6">
          {!first.approved && <UnapprovedTag />}
          <p className="mt-2 text-muted">{first.industry}</p>
          <h3 className="type-section mt-1">
            <Link href={`/clients/${first.slug}`} className="after:absolute after:inset-0">
              {first.client}
            </Link>
          </h3>
          <p className="measure mt-4 text-muted">{first.work}</p>
          <p className="type-sub mt-6">{first.result}</p>
        </div>
      </article>
      <ul className="mt-14 grid gap-x-10 sm:grid-cols-2">
        {rest.slice(0, 4).map((c) => (
          <li key={c.slug} className="relative border-t border-line py-7">
            {!c.approved && <UnapprovedTag />}
            <h3 className="type-sub mt-2">
              <Link href={`/clients/${c.slug}`} className="after:absolute after:inset-0">
                {c.client}
              </Link>
            </h3>
            <p className="mt-1 text-muted">{c.result}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
