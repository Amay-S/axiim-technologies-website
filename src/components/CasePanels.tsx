import Link from "next/link";
import type { CaseStudy } from "@content/case-studies";
import { SceneSlot } from "@/three/SceneSlot";
import { Arrow } from "./ui";

/** Development only: unapproved entries never reach a production build. */
export function UnapprovedTag() {
  return (
    <span className="inline-block rounded-sm bg-danger px-2 py-0.5 text-sm font-medium text-background">
      Unapproved, hidden in production
    </span>
  );
}

export function CasePanels({ items }: { items: CaseStudy[] }) {
  return (
    <ul className="cases">
      {items.map((c, i) => (
        <li key={c.slug} className="case">
          <SceneSlot
            scene={{ kind: "case", name: c.illustration, side: i % 3 === 0 }}
            still={`case-${c.illustration}`}
            className="case-scene"
          />
          <div className="relative z-2">
            {!c.approved && <UnapprovedTag />}
            <h3 className="type-section mt-2">
              <Link href={`/clients/${c.slug}`} className="after:absolute after:inset-0">
                {c.client}
              </Link>
            </h3>
            <p className="type-sub mt-1 text-link">{c.result}</p>
            <p className="mt-3 max-w-[52ch] text-muted">{c.work}</p>
          </div>
          <Arrow className="absolute right-8 bottom-9 z-2 scale-150 text-link" />
        </li>
      ))}
    </ul>
  );
}
