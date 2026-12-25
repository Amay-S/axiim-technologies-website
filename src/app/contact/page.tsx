import type { Metadata } from "next";
import { afterYouWrite } from "@content/process";
import { site } from "@content/site";
import { services } from "@content/services";
import { ContactForm } from "@/components/ContactForm";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Tell Axiim Technologies what you are building. A person on our team replies within 1 business day.",
  path: "/contact",
  image: "contact",
});

export default function ContactPage() {
  return (
    <>
      <div className="wrap grid gap-x-8 gap-y-16 pt-[clamp(3rem,2rem+3vw,5rem)] pb-[clamp(5rem,3.5rem+5vw,8rem)] lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h1 className="type-title">Tell us what you’re building.</h1>
          <p className="type-lead mt-6 max-w-[48ch] text-muted">
            A few lines is plenty. Tell us where you are in the journey and what you need next.
          </p>
          <ContactForm services={services.map(({ slug, title }) => ({ slug, title }))} />
        </div>
        <aside aria-label="Contact details" className="lg:col-span-4 lg:col-start-9">
          <SceneSlot
            scene={{ kind: "mark", calm: true }}
            still="mark"
            className="mb-6 -ml-4 hidden aspect-square w-44 lg:block"
          />
          <dl>
            <div className="border-t border-line py-5">
              <dt className="font-bold">Email</dt>
              <dd>
                <a href={`mailto:${site.email}`} className="text-link inline-flex min-h-11 items-center">
                  {site.email}
                </a>
              </dd>
            </div>
            <div className="border-t border-line py-5">
              <dt className="font-bold">Phone</dt>
              <dd>
                <a href={site.phone.href} className="text-link inline-flex min-h-11 items-center">
                  {site.phone.label}
                </a>
              </dd>
            </div>
            <div className="border-t border-line py-5">
              <dt className="font-bold">Hours</dt>
              <dd className="mt-1 text-muted">
                {site.hours}.<br />
                {site.reply}.
              </dd>
            </div>
            <div className="border-t border-line py-5">
              <dt className="font-bold">Offices</dt>
              <dd className="mt-1 text-muted">
                {site.offices.map((o) => (
                  <span key={o.city} className="block">
                    {o.city}, {o.region}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
      <section className="border-t border-line bg-surface">
        <div className="wrap section grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <h2 className="type-section lg:col-span-4">What happens after you write</h2>
          <ol className="grid gap-x-8 gap-y-8 sm:grid-cols-3 lg:col-span-8">
            {afterYouWrite.map((s) => (
              <li key={s.title} className="border-t-2 border-text pt-4">
                <h3 className="type-item">{s.title}</h3>
                <p className="mt-2 text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
