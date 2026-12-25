import Link from "next/link";
import { nav, site } from "@content/site";
import { services } from "@content/services";
import { Logo } from "./Logo";

const link =
  "inline-flex min-h-11 items-center text-muted underline-offset-4 hover:text-text hover:underline sm:min-h-9";

export function Footer() {
  return (
    <footer className="relative z-2 border-t border-line bg-background">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-12 pt-16 pb-12 lg:grid-cols-12">
        <div className="col-span-2 lg:col-span-3">
          <Link href="/" aria-label={`${site.name}, home`} className="inline-flex min-h-11 items-center">
            <Logo variant="horizontal" className="h-8" />
          </Link>
          <p className="mt-4 max-w-[30ch] text-muted">
            {site.tagline}, since {site.founded}.
          </p>
        </div>
        <nav aria-label="Pages" className="lg:col-span-2">
          <h2 className="type-item mb-2">Company</h2>
          <ul>
            {[...nav, { label: "Contact", href: "/contact" }].map((i) => (
              <li key={i.href}>
                <Link href={i.href} className={link}>
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Services" className="lg:col-span-3">
          <h2 className="type-item mb-2">Services</h2>
          <ul>
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className={link}>
                  {s.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="col-span-2 lg:col-span-4 lg:pl-8">
          <h2 className="type-item mb-2">Get in touch</h2>
          <ul>
            <li>
              <a href={`mailto:${site.email}`} className={link}>
                {site.email}
              </a>
            </li>
            <li>
              <a href={site.phone.href} className={link}>
                {site.phone.label}
              </a>
            </li>
            {site.social.map((s) => (
              <li key={s.href}>
                <a href={s.href} className={link} rel="noopener">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <address className="mt-4 text-muted not-italic">
            {site.offices.map((o) => (
              <div key={o.city}>
                {o.city}, {o.region}
              </div>
            ))}
          </address>
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-line pb-8 text-base text-muted">
        <p>
          © {new Date().getFullYear()} {site.name}
        </p>
        <ul className="flex gap-6">
          <li>
            <Link href="/privacy" className={link}>
              Privacy
            </Link>
          </li>
          <li>
            <Link href="/terms" className={link}>
              Terms
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
