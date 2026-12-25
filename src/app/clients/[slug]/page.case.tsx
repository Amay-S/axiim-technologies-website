import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy } from "@content/case-studies";
import { UnapprovedTag } from "@/components/CasePanels";
import { Breadcrumbs, ClosingCta } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

// Only approved case studies reach this list in production. Anything else is a 404.
export const dynamicParams = false;
export const generateStaticParams = () => caseStudies.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = getCaseStudy((await params).slug);
  if (!c) return {};
  return pageMetadata({ title: c.client, description: c.work, path: `/clients/${c.slug}`, image: "clients" });
}

export default async function CasePage({ params }: Props) {
  const c = getCaseStudy((await params).slug);
  if (!c) notFound();
  const parts = [
    { title: "Challenge", body: c.challenge },
    { title: "Approach", body: c.approach },
    { title: "Outcome", body: [`${c.result}.`] },
  ].filter((p) => p.body?.length);

  return (
    <>
      <section className="stage">
        <SceneSlot
          scene={{ kind: "case", name: c.illustration, side: true, ground: "page" }}
          still={`case-${c.illustration}`}
          className="case-hero"
        />
        <div data-clear className="stage-text wrap">
          <Breadcrumbs
            items={[
              { label: "Clients", href: "/clients" },
              { label: c.client, href: `/clients/${c.slug}` },
            ]}
          />
          {!c.approved && <UnapprovedTag />}
          <h1 className="type-hero mt-3 max-w-[6em]">{c.client}</h1>
          <p className="type-lead mt-7 max-w-[42ch] text-muted">{c.work}</p>
        </div>
      </section>
      <div className="wrap pb-[clamp(3rem,2rem+3vw,5rem)]">
        {parts.map((p) => (
          <section key={p.title} className="grid gap-x-8 gap-y-4 border-t border-line py-12 lg:grid-cols-12">
            <h2 className="type-section lg:col-span-4">{p.title}</h2>
            <div
              className={`space-y-5 lg:col-span-7 ${p.title === "Outcome" ? "type-section" : "type-lead text-muted"}`}
            >
              {p.body!.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
      <ClosingCta />
    </>
  );
}
