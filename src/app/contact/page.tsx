import type { Metadata } from "next";
import { afterYouWrite } from "@content/process";
import { site } from "@content/site";
import { services } from "@content/services";
import { ContactForm } from "@/components/ContactForm";
import { SceneSlot } from "@/three/SceneSlot";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description: "Tell Axiim Technologies what you are building. We reply within 1 business day.",
  path: "/contact",
  image: "contact",
});

export default function ContactPage() {
  return (
    <>
      <div className="split">
        <section className="split-side">
          <div className="absolute inset-0">
            <SceneSlot scene={{ kind: "assembled", side: "center" }} still="contact" cover className="size-full" />
          </div>
          <div data-clear className="relative z-2">
            <h1 className="type-display max-w-[9ch]">Tell us what you’re building.</h1>
          </div>
          <dl data-end className="split-details">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${site.email}`}>{site.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={site.phone.href}>{site.phone.label}</a>
              </dd>
            </div>
            <div>
              <dt>Hours</dt>
              <dd>{site.hours}</dd>
            </div>
            <div>
              <dt>Offices</dt>
              <dd>{site.offices.map((o) => o.city).join(", ")}</dd>
            </div>
          </dl>
        </section>
        <section aria-labelledby="form-title" className="split-form">
          <h2 id="form-title" className="type-section">
            Send a message
          </h2>
          <p className="mt-3 max-w-[48ch] text-muted">
            A few lines is plenty. Tell us where you are in the journey and what you need next.
          </p>
          <ContactForm services={services.map(({ slug, title }) => ({ slug, title }))} />
        </section>
      </div>
      <section aria-labelledby="after-title" className="contrast">
        <h2 id="after-title" className="type-section reveal wrap pt-[clamp(2.5rem,2rem+2vw,4rem)]">
          What happens after you write
        </h2>
        <ol className="steps">
          {afterYouWrite.map((s) => (
            <li key={s.title}>
              <h3 className="type-section">{s.title}</h3>
              <p className="mt-3 max-w-[36ch] text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
