import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCaseStudy } from "@content/case-studies";
import { site } from "@content/site";
import { getService, services } from "@content/services";
import { UnapprovedTag } from "@/components/CaseCard";
import { Faqs } from "@/components/Faqs";
import { Arrow, Breadcrumbs, ButtonLink, ClosingCta, JsonLd } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getService((await params).slug);
  if (!s) return {};
  return pageMetadata({ title: s.title, description: s.summary, path: `/services/${s.slug}`, image: s.slug });
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const index = services.indexOf(s);
  const next = services[(index + 1) % services.length]!;
  const related = getCaseStudy(s.relatedCase);
  const contact = `/contact?service=${s.slug}`;

  return (
    <>
      <div className="wrap pt-6 lg:pt-8">
        <Breadcrumbs
          items={[
            { label: "Services", href: "/services" },
            { label: s.title, href: `/services/${s.slug}` },
          ]}
        />
      </div>
      <header className="wrap grid items-center gap-x-8 gap-y-8 pt-6 pb-16 lg:grid-cols-12 lg:pb-24">
        <div className="lg:col-span-7">
          <h1 className="type-title">{s.title}</h1>
          <p className="type-lead mt-6 max-w-[50ch] text-muted">{s.summary}</p>
          <div className="mt-9">
            <ButtonLink href={contact} arrow>
              Talk to us about this
            </ButtonLink>
          </div>
        </div>
        <SceneSlot
          scene={{ kind: "plate", index }}
          still={`plate-${s.slug}`}
          interactive
          className="mx-auto aspect-square w-full max-w-md lg:col-span-5 lg:max-w-none"
        />
      </header>

      <section className="border-y border-line bg-surface">
        <div className="wrap section grid gap-x-8 gap-y-8 lg:grid-cols-12">
          <h2 className="type-section lg:col-span-6">{s.problem.title}</h2>
          <div className="type-lead space-y-5 text-muted lg:col-span-5 lg:col-start-8">
            {s.problem.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="type-section">How we approach it</h2>
        <ol className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-3">
          {s.approach.map((a) => (
            <li key={a.title} className="border-t-2 border-text pt-5">
              <h3 className="type-sub">{a.title}</h3>
              <p className="mt-3 max-w-[44ch] text-muted">{a.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap grid gap-x-8 gap-y-14 pb-[clamp(5rem,3.5rem+6vw,9.5rem)] lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className="type-section">What you get</h2>
          <ul className="mt-8">
            {s.deliverables.map((d) => (
              <li key={d.title} className="border-t border-line py-6">
                <h3 className="type-sub">{d.title}</h3>
                <p className="measure mt-2 text-muted">{d.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-4 lg:col-start-9">
          <h2 className="type-section">Who it’s for</h2>
          <p className="type-lead mt-8 border-t border-line pt-6 text-muted">{s.audience}</p>
        </div>
      </section>

      {related && (
        <section className="relative border-y border-line bg-surface">
          <div className="wrap grid items-center gap-x-10 gap-y-8 py-16 lg:grid-cols-12">
            <SceneSlot
              scene={{ kind: "case", name: related.illustration }}
              still={`case-${related.illustration}`}
              className="aspect-4/3 w-full max-w-md lg:col-span-5"
            />
            <div className="lg:col-span-6">
              {!related.approved && <UnapprovedTag />}
              <h2 className="type-section mt-3">
                <Link href={`/clients/${related.slug}`} className="after:absolute after:inset-0">
                  {related.client}
                </Link>
              </h2>
              <p className="measure mt-4 text-muted">{related.work}</p>
              <p className="type-sub mt-5">{related.result}</p>
            </div>
          </div>
        </section>
      )}

      <section className={`wrap grid gap-x-8 gap-y-8 pb-20 lg:grid-cols-12 ${related ? "pt-20 lg:pt-28" : ""}`}>
        <h2 className="type-section lg:col-span-4">Common questions</h2>
        <div className="lg:col-span-7 lg:col-start-6">
          <Faqs items={s.faqs} />
        </div>
      </section>

      <div className="wrap pb-20">
        <Link
          href={`/services/${next.slug}`}
          className="group flex min-h-20 items-center justify-between gap-6 border-y border-line py-6"
        >
          <span>
            <span className="block text-muted">Next service</span>
            <span className="type-sub">{next.title}</span>
          </span>
          <Arrow className="scale-150 text-link" />
        </Link>
      </div>

      <ClosingCta href={contact} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.summary,
          url: new URL(`/services/${s.slug}`, site.url).href,
          provider: { "@type": "Organization", name: site.name, url: site.url },
          audience: { "@type": "Audience", audienceType: s.audience },
        }}
      />
    </>
  );
}
