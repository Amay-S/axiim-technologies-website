// NEEDS LEGAL REVIEW. This is a plain-language draft. Have a lawyer review it before launch.
// Still to be decided: legal entity name, governing law and jurisdiction.
import type { Metadata } from "next";
import { site } from "@content/site";
import { LegalPage } from "@/components/LegalPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Terms",
  description: "The terms that apply when you use the Axiim Technologies website.",
  path: "/terms",
  image: "terms",
});

export default function Terms() {
  return (
    <LegalPage title="Terms" updated="December 24, 2026">
      <p>
        These terms cover your use of this website. If you hire {site.name} (“Axiim”, “we”), that work is covered by a
        separate written agreement.
      </p>
      <h2>Using the site</h2>
      <p>
        You are welcome to browse the site and contact us through it. Please do not try to disrupt it, gain access to
        parts you are not meant to reach, or use it to send spam or unlawful material.
      </p>
      <h2>Information on the site</h2>
      <p>
        We work to keep the site accurate, but it is general information, not professional advice or an offer to provide
        services. It may change without notice.
      </p>
      <h2>Our content</h2>
      <p>
        The text, design, code, logos and images here belong to Axiim or are used with permission. You may share links
        and short excerpts with credit. Please ask before using anything else.
      </p>
      <h2>Messages you send</h2>
      <p>
        Sending us a message does not create a contract or a confidential relationship. Please leave out sensitive or
        confidential details until we have an agreement in place.
      </p>
      <h2>Links to other sites</h2>
      <p>We are not responsible for the content or practices of other websites we link to.</p>
      <h2>Liability</h2>
      <p>
        The site is provided as is. To the extent the law allows, we are not liable for losses that result from using it
        or from being unable to use it.
      </p>
      <h2>Contact</h2>
      <p>
        Questions about these terms? Write to <a href={`mailto:${site.email}`}>{site.email}</a>.
      </p>
    </LegalPage>
  );
}
