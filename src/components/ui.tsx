import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@content/site";
import { slash } from "@/lib/metadata";

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`arrow shrink-0 ${className}`}
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 9h13M10 4l5 5-5 5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary",
  arrow = false,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  arrow?: boolean;
}) {
  return (
    <Link href={href} className={`button button-${variant}`}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}

/** Closing call to action on inner pages: a full-width orange band, ink text. */
export function ClosingCta({
  title = site.closing.title,
  body = site.closing.body,
  href = "/contact",
}: {
  title?: string;
  body?: string;
  href?: string;
}) {
  return (
    <section className="on-orange">
      <div className="wrap grid items-end gap-x-8 gap-y-8 py-[clamp(3.5rem,2rem+5vw,6.5rem)] lg:grid-cols-12">
        <h2 className="type-display max-w-[12ch] lg:col-span-7">{title}</h2>
        <div className="lg:col-span-5">
          <p className="type-lead max-w-[40ch]">{body}</p>
          <CtaLinks href={href} />
        </div>
      </div>
    </section>
  );
}

export function CtaLinks({ href = "/contact" }: { href?: string }) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
      <Link href={href} className="button button-ink">
        Talk to us <Arrow />
      </Link>
      <a
        href={`mailto:${site.email}`}
        className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
      >
        {site.email}
      </a>
    </div>
  );
}

/** Four ways to work, drawn against the five stages of an engagement. */
export function EngagementShape({ shape }: { shape: "partnership" | "project" | "embedded" | "support" }) {
  const col = [0, 1, 2, 3, 4];
  return (
    <svg viewBox="0 0 320 150" preserveAspectRatio="xMinYMid meet" className="shape" fill="none" aria-hidden="true">
      {shape === "embedded" ? (
        [0, 1, 2].flatMap((r) =>
          col.map((c) => {
            const ours = (r === 0 && c === 3) || (r === 1 && c === 1) || (r === 2 && c === 3);
            return (
              <rect
                key={`${r}${c}`}
                x={1 + c * 64}
                y={1 + r * 51}
                width="54"
                height="44"
                className={ours ? "shape-fill" : "shape-line"}
              />
            );
          }),
        )
      ) : (
        <>
          {col.map((c) => (
            <path key={c} d={`M${1 + c * 79.5} 8v134`} className="shape-line" strokeDasharray="3 5" />
          ))}
          {shape === "partnership" &&
            [0, 1, 2].map((r) => <rect key={r} x="1" y={24 + r * 36} width="318" height="26" className="shape-fill" />)}
          {shape === "project" && (
            <>
              <path d="M80.5 75H1M319 75h-79.5" className="shape-line" />
              <rect x="80.5" y="42" width="159" height="66" className="shape-fill" />
              <path d="M80.5 22v106M239.5 22v106" className="shape-mark" />
            </>
          )}
          {shape === "support" && (
            <>
              <path d="M1 75h238.5" className="shape-line" />
              {[0, 1, 2, 3, 4, 5].map((n) => (
                <rect key={n} x={239 + n * 14.6} y="42" width="7" height="66" className="shape-fill" />
              ))}
            </>
          )}
        </>
      )}
    </svg>
  );
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href: string }[] }) {
  const parents = items.slice(0, -1);
  return (
    <>
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-x-2 text-base text-muted">
          {parents.map((i) => (
            <li key={i.href}>
              <Link href={i.href} className="inline-flex min-h-11 items-center gap-2 hover:text-text">
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path d="M16 9H3M8 4 3 9l5 5" stroke="currentColor" strokeWidth="2" />
                </svg>
                {i.label}
              </Link>
            </li>
          ))}
        </ol>
      </nav>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [{ label: "Home", href: "/" }, ...items].map((i, n) => ({
            "@type": "ListItem",
            position: n + 1,
            name: i.label,
            item: new URL(slash(i.href), site.url).href,
          })),
        }}
      />
    </>
  );
}
