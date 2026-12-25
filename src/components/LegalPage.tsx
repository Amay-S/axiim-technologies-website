import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="wrap pt-[clamp(3rem,2rem+4vw,6rem)] pb-[clamp(5rem,3.5rem+6vw,9rem)]">
      <h1 className="type-title">{title}</h1>
      <p className="mt-5 text-muted">Last updated {updated}</p>
      <div className="mt-12 max-w-[66ch] [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-12 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:tracking-tight [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </article>
  );
}
