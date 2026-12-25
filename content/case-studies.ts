import "server-only";
import type { ServiceSlug } from "./services";

/**
 * APPROVAL GATE
 * A case study is published only when `approved` is true. Set it once the client,
 * the result and permission to publish are all confirmed.
 *
 * Unapproved entries appear in development with a visible tag. They are never
 * included in a production build, and neither is the "Trusted across…" line.
 *
 * `challenge` and `approach` are optional. Each page shows only what is filled in.
 * Do not add details the client has not confirmed.
 */
export type CaseStudy = {
  slug: string;
  client: string;
  industry: Industry;
  work: string;
  result: string;
  challenge?: string[];
  approach?: string[];
  illustration: Illustration;
  /** The service page this case study appears on. */
  service: ServiceSlug;
  approved: boolean;
};

export type Industry = (typeof industries)[number]["name"];
export type Illustration = (typeof industries)[number]["illustration"];

export const industries = [
  {
    name: "Retail & eCommerce",
    illustration: "checkout",
    focus: "Checkout, inventory and the systems that keep them in step.",
  },
  {
    name: "Healthcare",
    illustration: "calendar",
    focus: "Scheduling, access control and integration with clinical systems.",
  },
  { name: "Energy", illustration: "grid", focus: "Real-time operations and alerting for distributed assets." },
  { name: "FinTech", illustration: "ledger", focus: "Reporting, reconciliation and secure API platforms." },
  { name: "Logistics", illustration: "routes", focus: "Fleet visibility, driver tools and dispatch." },
  { name: "Education", illustration: "path", focus: "Learning platforms, authoring and progress analytics." },
] as const;

const all: CaseStudy[] = [
  {
    slug: "northline-retail",
    client: "Northline Retail",
    industry: "Retail & eCommerce",
    work: "Rebuilt the checkout and inventory sync layer for a multi-brand retailer, cutting cart abandonment and stabilizing peak-season traffic.",
    result: "32% faster checkout completion",
    challenge: [
      "A multi-brand retailer was losing customers at checkout, and peak-season traffic put its checkout and inventory systems under strain.",
    ],
    approach: ["We rebuilt the checkout and the layer that keeps inventory in sync across brands."],
    illustration: "checkout",
    service: "product-engineering",
    approved: false,
  },
  {
    slug: "harbor-health",
    client: "Harbor Health",
    industry: "Healthcare",
    work: "Delivered a patient scheduling portal with role-based access, audit trails, and integrations into existing clinical systems.",
    result: "18% fewer no-shows in pilot clinics",
    challenge: [
      "Patient scheduling had to work alongside existing clinical systems, with strict control over who can see and change what.",
    ],
    approach: [
      "We delivered a scheduling portal with role-based access and audit trails, integrated into the clinical systems already in place.",
    ],
    illustration: "calendar",
    service: "support-maintenance",
    approved: false,
  },
  {
    slug: "voltgrid-energy",
    client: "VoltGrid Energy",
    industry: "Energy",
    work: "Built a real-time operations dashboard and alert pipeline for distributed energy assets across three regions.",
    result: "Incident triage time cut in half",
    challenge: ["Operators needed one live view of distributed energy assets spread across three regions."],
    approach: ["We built a real-time operations dashboard, with an alert pipeline behind it."],
    illustration: "grid",
    service: "cloud-devops",
    approved: false,
  },
  {
    slug: "ledgerly-finance",
    client: "Ledgerly Finance",
    industry: "FinTech",
    work: "Modernized a legacy reporting suite into a secure, API-first platform with automated reconciliations.",
    result: "Weekly close reduced by 2 days",
    challenge: ["A legacy reporting suite was slowing down the weekly close."],
    approach: ["We modernized it into a secure, API-first platform and automated the reconciliations."],
    illustration: "ledger",
    service: "data-ai",
    approved: false,
  },
  {
    slug: "cascade-logistics",
    client: "Cascade Logistics",
    industry: "Logistics",
    work: "Designed and shipped a fleet visibility product with mobile driver tools and exception-based dispatch workflows.",
    result: "24% fewer delayed handoffs",
    challenge: [
      "Dispatchers and drivers needed a shared view of the fleet, and a way to focus on the deliveries that need attention.",
    ],
    approach: [
      "We designed and shipped a fleet visibility product with mobile tools for drivers and exception-based workflows for dispatch.",
    ],
    illustration: "routes",
    service: "staff-augmentation",
    approved: false,
  },
  {
    slug: "brightpath-edu",
    client: "Brightpath Edu",
    industry: "Education",
    work: "Launched a learning platform with content authoring, progress analytics, and SSO for district-wide rollouts.",
    result: "Scaled to 120k active learners",
    challenge: [
      "District-wide rollouts needed a single platform for authoring content, tracking progress and signing in.",
    ],
    approach: ["We launched a learning platform with content authoring, progress analytics and single sign-on."],
    illustration: "path",
    service: "design-systems",
    approved: false,
  },
];

const isProduction = process.env.NODE_ENV === "production";

/** The only way the rest of the site can read case studies. */
export const caseStudies: CaseStudy[] = all.filter((c) => c.approved || !isProduction);
export const hasApprovedWork = caseStudies.length > 0;
export const caseForService = (slug: ServiceSlug) => caseStudies.find((c) => c.service === slug);
export const getCaseStudy = (slug?: string) => caseStudies.find((c) => c.slug === slug);

/** Shown only when at least one case study is approved. Kept here because site.ts also reaches the browser. */
export const trustLine = "Trusted across retail, health, energy, and fintech since 2018.";
