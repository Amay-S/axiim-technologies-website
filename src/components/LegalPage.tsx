import type { ReactNode } from "react";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article className="wrap grid gap-x-8 pt-[clamp(2.5rem,2rem+2vw,4rem)] pb-[clamp(3rem,2.5rem+3vw,5.5rem)] lg:grid-cols-12">
      <header className="self-start lg:sticky lg:top-28 lg:col-span-5">
        <h1 className="type-display">{title}</h1>
        <p className="mt-5 text-muted">Last updated {updated}</p>
      </header>
      <div className="mt-10 max-w-[66ch] lg:col-span-7 lg:mt-0 [&_a]:text-link [&_a]:underline [&_a]:underline-offset-4 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:tracking-tight [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </article>
  );
}
