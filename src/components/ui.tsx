import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@content/site";
import { SceneSlot } from "@/three/SceneSlot";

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

export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="wrap pt-[clamp(3rem,2rem+5vw,7rem)] pb-[clamp(3rem,2rem+4vw,6rem)]">
      <h1 className="type-title max-w-[17ch]">{title}</h1>
      {lead && <p className="type-lead measure mt-7 text-muted">{lead}</p>}
      {children}
    </header>
  );
}

/** Closing call to action. The home page has its own version, driven by the scroll scene. */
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
    <section className="contrast">
      <div className="wrap grid items-center gap-10 py-[clamp(4.5rem,3rem+6vw,8rem)] md:grid-cols-12">
        <div className="md:col-span-8">
          <h2 className="type-section max-w-[18ch]">{title}</h2>
          <p className="type-lead measure mt-5 text-muted">{body}</p>
          <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
            <ButtonLink href={href} arrow>
              Talk to us
            </ButtonLink>
            <a href={`mailto:${site.email}`} className="text-link inline-flex min-h-11 items-center">
              {site.email}
            </a>
          </div>
        </div>
        <SceneSlot
          scene={{ kind: "mark" }}
          still="mark"
          onDark
          className="hidden aspect-square w-full max-w-72 justify-self-end md:col-span-4 md:block"
        />
      </div>
    </section>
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
            item: new URL(i.href, site.url).href,
          })),
        }}
      />
    </>
  );
}
