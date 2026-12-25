import type { Metadata } from "next";
import { caseStudies, hasApprovedWork, industries } from "@content/case-studies";
import { CaseIndex } from "@/components/CaseIndex";
import { CaseRow } from "@/components/CaseCard";
import { ClosingCta, PageHeader } from "@/components/ui";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Clients",
  description:
    "Axiim works with product and engineering teams in retail, healthcare, energy, fintech, logistics and education.",
  path: "/clients",
  image: "clients",
});

export default function ClientsPage() {
  return (
    <>
      <PageHeader
        title="Software for industries where it has to work."
        lead="A checkout, a clinic schedule and an energy grid fail in different ways. We learn how yours works before we change it."
      />

      {hasApprovedWork && (
        <section className="wrap pb-[clamp(5rem,3.5rem+6vw,9rem)]">
          <h2 className="type-section mb-8">Client work</h2>
          <CaseIndex industries={caseStudies.map((c) => c.industry)}>
            {caseStudies.map((c) => (
              <CaseRow key={c.slug} item={c} />
            ))}
          </CaseIndex>
        </section>
      )}

      <section className="border-t border-line bg-surface">
        <div className="wrap section">
          <h2 className="type-section">Industries we serve</h2>
          <ul className="mt-12 grid gap-x-10 gap-y-14 sm:grid-cols-2 lg:grid-cols-6">
            {industries.map((i, n) => (
              <li
                key={i.name}
                className={n < 2 ? "lg:col-span-3" : n < 5 ? "lg:col-span-2" : "sm:col-span-2 lg:col-span-6"}
              >
                <div className={n === 5 ? "grid items-center gap-x-10 lg:grid-cols-2" : ""}>
                  <SceneSlot
                    scene={{ kind: "case", name: i.illustration }}
                    still={`case-${i.illustration}`}
                    className="aspect-4/3 w-full"
                  />
                  <div>
                    <h3 className="type-sub mt-4">{i.name}</h3>
                    <p className="mt-1.5 max-w-[42ch] text-muted">{i.focus}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ClosingCta
        title="Working on something similar?"
        body="Tell us about your product and your industry. We can talk through relevant experience on a call."
      />
    </>
  );
}
