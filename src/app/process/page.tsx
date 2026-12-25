import type { Metadata } from "next";
import Link from "next/link";
import { engagements, stages } from "@content/process";
import { Arrow, ClosingCta, EngagementShape } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "How we work",
  description:
    "The five stages of an Axiim engagement, from discovery and design through build, launch and operation, and four ways to work with us.",
  path: "/process",
  image: "process",
});

export default function ProcessPage() {
  return (
    <>
      <section className="stage stage-row">
        <div className="absolute inset-0">
          <SceneSlot scene={{ kind: "row" }} still="row" cover className="size-full" />
        </div>
        <div data-clear className="stage-text wrap grid items-end gap-x-8 gap-y-6 lg:grid-cols-12">
          <h1 className="type-hero max-w-[8em] lg:col-span-8">Five stages, one connected line.</h1>
          <p className="type-lead max-w-[36ch] text-muted lg:col-span-4">
            Discover, design, build, launch and operate. How long each one takes depends on what you are building.
          </p>
        </div>
      </section>

      <section aria-labelledby="stages-title" className="surface-band">
        <h2 id="stages-title" className="sr-only">
          The five stages
        </h2>
        <ol className="stages">
          {stages.map((s, i) => (
            <li key={s.title}>
              <div className="wrap grid gap-x-8 gap-y-5 py-[clamp(2rem,1.25rem+2.5vw,3.75rem)] lg:grid-cols-12">
                <span aria-hidden="true" className="stage-number lg:col-span-2">
                  {i + 1}
                </span>
                <div className="lg:col-span-5">
                  <h3 className="type-display">{s.title}</h3>
                  <p className="type-lead mt-3 max-w-[36ch] text-muted">{s.body}</p>
                </div>
                <dl className="grid gap-x-8 gap-y-5 self-center sm:grid-cols-2 lg:col-span-5">
                  <div className="border-t-2 border-action pt-3">
                    <dt className="font-bold">You get</dt>
                    <dd className="mt-1 text-muted">{s.youGet}</dd>
                  </div>
                  <div className="border-t-2 border-field pt-3">
                    <dt className="font-bold">We need from you</dt>
                    <dd className="mt-1 text-muted">{s.fromYou}</dd>
                  </div>
                </dl>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="ways-title" className="contrast">
        <h2 id="ways-title" className="type-display reveal wrap pt-[clamp(3rem,2rem+3vw,5rem)] pb-8">
          Ways to engage
        </h2>
        <ul>
          {engagements.map((e) => (
            <li key={e.title}>
              <Link href={`/services/${e.service}`} className="sweep-row">
                <span className="wrap grid items-center gap-x-8 gap-y-4 py-7 lg:grid-cols-12">
                  <span className="hidden max-w-36 lg:col-span-2 lg:block">
                    <EngagementShape shape={e.shape} />
                  </span>
                  <span className="type-section lg:col-span-4">{e.title}</span>
                  <span className="sweep-muted lg:col-span-5">
                    {e.body} {e.fit}
                  </span>
                  <Arrow className="hidden justify-self-end lg:block" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <ClosingCta />
    </>
  );
}
