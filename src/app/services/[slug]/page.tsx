import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseForService } from "@content/case-studies";
import { site } from "@content/site";
import { getService, services } from "@content/services";
import { CasePanels } from "@/components/CasePanels";
import { Faqs } from "@/components/Faqs";
import { Breadcrumbs, ButtonLink, ClosingCta, JsonLd } from "@/components/ui";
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
  const previous = services[(index + services.length - 1) % services.length]!;
  const related = caseForService(s.slug);
  const contact = `/contact?service=${s.slug}`;

  return (
    <>
      <section className="stage">
        <div className="absolute inset-0">
          <SceneSlot
            scene={{ kind: "layer", index }}
            still={`layer-${s.slug}`}
            cover
            interactive
            className="size-full"
          />
        </div>
        <div data-clear className="stage-text wrap">
          <Breadcrumbs
            items={[
              { label: "Services", href: "/services" },
              { label: s.title, href: `/services/${s.slug}` },
            ]}
          />
          <h1 className="type-hero mt-3 max-w-[7.2em]">{s.title}</h1>
          <p className="type-lead mt-7 max-w-[42ch] text-muted">{s.summary}</p>
          <div className="mt-8">
            <ButtonLink href={contact} arrow>
              Talk to us about this
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="surface-band">
        <div className="wrap section grid gap-x-8 gap-y-8 lg:grid-cols-12">
          <h2 className="type-display reveal lg:col-span-7">{s.problem.title}</h2>
          <div className="type-lead space-y-5 self-end text-muted lg:col-span-5">
            {s.problem.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="gets-title" className="wrap section grid gap-x-8 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="gets-title" className="type-section reveal">
            What you get
          </h2>
          <h3 className="type-item mt-10 border-t-2 border-action pt-4">Who it’s for</h3>
          <p className="type-lead mt-2 max-w-[30ch] text-muted">{s.audience}</p>
        </div>
        <ul className="lg:col-span-8">
          {s.deliverables.map((d) => (
            <li key={d.title} className="grid gap-x-8 gap-y-2 border-t border-line py-7 last:border-b md:grid-cols-2">
              <h3 className="type-sub">{d.title}</h3>
              <p className="text-muted">{d.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="approach-title" className="contrast">
        <h2 id="approach-title" className="type-section reveal wrap pt-[clamp(3rem,2rem+3vw,5rem)]">
          How we approach it
        </h2>
        <ol className="steps">
          {s.approach.map((a) => (
            <li key={a.title}>
              <h3 className="type-section">{a.title}</h3>
              <p className="mt-4 max-w-[40ch] text-muted">{a.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {related && <CasePanels items={[related]} />}

      <section aria-labelledby="faq-title" className="wrap section grid gap-x-8 gap-y-8 lg:grid-cols-12">
        <h2 id="faq-title" className="type-section reveal lg:col-span-4">
          Common questions
        </h2>
        <div className="lg:col-span-8">
          <Faqs items={s.faqs} />
        </div>
      </section>

      <nav aria-label="Other services" className="turn">
        {[
          { label: "Previous", s: previous },
          { label: "Next", s: next },
        ].map((t) => (
          <Link key={t.label} href={`/services/${t.s.slug}`} className="sweep-row">
            <span className="sweep-muted">{t.label}</span>
            <span className="type-section">{t.s.title}</span>
          </Link>
        ))}
      </nav>

      <ClosingCta href={contact} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.summary,
          url: new URL(`/services/${s.slug}/`, site.url).href,
          provider: { "@type": "Organization", name: site.name, url: site.url },
          audience: { "@type": "Audience", audienceType: s.audience },
        }}
      />
    </>
  );
}
