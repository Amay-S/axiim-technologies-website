import type { Metadata } from "next";
import Link from "next/link";
import { engagements, stages } from "@content/process";
import { Arrow, ClosingCta } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "How we work",
  description:
    "How an Axiim engagement runs, from discovery and design through build, launch and operation, and four ways to work with us.",
  path: "/process",
  image: "process",
});

export default function ProcessPage() {
  return (
    <>
      <header className="wrap grid items-center gap-x-8 gap-y-6 pt-[clamp(3rem,2rem+3vw,5rem)] pb-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="type-title max-w-[13ch]">You always know what happens next.</h1>
          <p className="type-lead mt-7 max-w-[50ch] text-muted">
            Every engagement follows the same five stages. How long each one takes depends on what you are building, and
            we agree on that before we start.
          </p>
        </div>
        <SceneSlot scene={{ kind: "exploded" }} still="exploded" className="aspect-4/3 w-full lg:col-span-5" />
      </header>

      <section className="border-y border-line bg-surface">
        <div className="wrap section">
          <h2 className="type-section">The engagement</h2>
          <ol className="mt-14">
            {stages.map((s, i) => (
              <li
                key={s.title}
                className="relative grid grid-cols-[2.75rem_1fr] gap-x-5 pb-14 last:pb-0 sm:grid-cols-[3.5rem_1fr] sm:gap-x-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-2 left-[1.3125rem] w-px bg-field sm:left-[1.6875rem]"
                  style={{ bottom: i === stages.length - 1 ? "auto" : "-0.5rem" }}
                />
                <span
                  aria-hidden="true"
                  className="relative grid size-11 place-items-center rounded-md bg-text font-display text-lg font-bold text-background sm:size-14 sm:text-xl"
                >
                  {i + 1}
                </span>
                <div className="grid gap-x-8 gap-y-6 pt-1 lg:grid-cols-12 lg:pt-2">
                  <div className="lg:col-span-5">
                    <h3 className="type-section">{s.title}</h3>
                    <p className="mt-3 max-w-[44ch] text-muted">{s.body}</p>
                  </div>
                  <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:col-span-7 lg:pt-3">
                    <div className="border-t-2 border-action pt-3">
                      <dt className="font-bold">What you get</dt>
                      <dd className="mt-1 text-muted">{s.youGet}</dd>
                    </div>
                    <div className="border-t-2 border-line pt-3">
                      <dt className="font-bold">What we need from you</dt>
                      <dd className="mt-1 text-muted">{s.fromYou}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="type-section max-w-[18ch]">Four ways to work together</h2>
        <ul className="mt-12">
          {engagements.map((e) => (
            <li key={e.title} className="group relative grid gap-x-8 gap-y-3 border-t border-line py-8 lg:grid-cols-12">
              <h3 className="type-sub lg:col-span-4">
                <Link href={`/services/${e.service}`} className="after:absolute after:inset-0">
                  {e.title}
                </Link>
              </h3>
              <p className="text-muted lg:col-span-4">{e.body}</p>
              <p className="lg:col-span-3">
                <span className="font-bold">Good fit when: </span>
                {e.fit}
              </p>
              <Arrow className="hidden self-center justify-self-end text-link lg:block" />
            </li>
          ))}
        </ul>
      </section>
      <ClosingCta />
    </>
  );
}
