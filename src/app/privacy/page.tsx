// NEEDS LEGAL REVIEW. This is a plain-language draft. Have a lawyer review it before launch.
import type { Metadata } from "next";
import { site } from "@content/site";
import { LegalPage } from "@/components/LegalPage";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Privacy",
  description: "What information this website collects, why, and what choices you have.",
  path: "/privacy",
  image: "privacy",
});

export default function Privacy() {
  const email = <a href={`mailto:${site.email}`}>{site.email}</a>;
  return (
    <LegalPage title="Privacy" updated="December 24, 2026">
      <p>
        This page explains what {site.name} (“Axiim”, “we”) collects through this website and what we do with it. The
        short version: we collect what you send us through the contact form, and we use it to reply to you.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>What you send us.</strong> The contact form asks for your name, work email, company, the service you
          are interested in and a message.
        </li>
        <li>
          <strong>Basic technical data.</strong> Our hosting provider processes your IP address and browser details to
          deliver the site and keep it secure. We also use your IP address briefly to limit repeated form submissions.
        </li>
      </ul>
      <p>We do not use advertising trackers or analytics on this site.</p>
      <h2>Browser storage</h2>
      <p>
        If you pick a light or dark theme, your browser remembers that choice on your device. It is not sent to us. We
        do not set any other cookies or storage.
      </p>
      <h2>How we use it</h2>
      <p>
        We use your message to reply, to understand whether we can help, and to keep a record of our conversation. We do
        not sell your information or use it for unrelated marketing.
      </p>
      <h2>Who else handles it</h2>
      <p>
        We use service providers to host the site and deliver email. They process information on our behalf. They may do
        so in countries other than yours, including Canada and the United States.
      </p>
      <h2>How long we keep it</h2>
      <p>
        We keep messages for as long as we need them to respond, to work with you, or to meet legal obligations. You can
        ask us to delete them sooner.
      </p>
      <h2>Your choices</h2>
      <p>
        You can ask to see, correct or delete the information we hold about you. Write to {email}. Depending on where
        you live, you may also have the right to complain to your local privacy regulator.
      </p>
      <h2>Changes</h2>
      <p>If we change this policy we will update this page and the date at the top.</p>
    </LegalPage>
  );
}
