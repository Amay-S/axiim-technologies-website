import Link from "next/link";
import type { CaseStudy } from "@content/case-studies";
import { SceneSlot } from "@/three/SceneSlot";

export function UnapprovedTag() {
  return (
    <span className="inline-block rounded-sm bg-danger px-2 py-0.5 text-sm font-medium text-background">
      Unapproved, hidden in production
    </span>
  );
}

export function CaseRow({ item }: { item: CaseStudy }) {
  return (
    <article className="group relative grid items-center gap-x-10 gap-y-6 border-t border-line py-10 md:grid-cols-12">
      <SceneSlot
        scene={{ kind: "case", name: item.illustration }}
        still={`case-${item.illustration}`}
        className="aspect-4/3 w-full max-w-sm md:col-span-4"
      />
      <div className="md:col-span-8">
        {!item.approved && <UnapprovedTag />}
        <p className="mt-2 text-muted">{item.industry}</p>
        <h3 className="type-section mt-1">
          <Link href={`/clients/${item.slug}`} className="after:absolute after:inset-0">
            {item.client}
          </Link>
        </h3>
        <p className="measure mt-4 text-muted">{item.work}</p>
        <p className="type-item mt-5">{item.result}</p>
      </div>
    </article>
  );
}
