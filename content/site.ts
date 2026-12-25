export const site = {
  name: "Axiim Technologies",
  founded: 2018,
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://axiimtechnologies.com",
  tagline: "Engineering partners for digital products",
  headline: "Software that ships and stays dependable.",
  subline:
    "From first prototype to production at scale, Axiim helps you design, build, and operate digital products with senior engineering craft.",
  /** Shown only when at least one case study is approved (see content/case-studies.ts). */
  trustLine: "Trusted across retail, health, energy, and fintech since 2018.",
  whatWeDo:
    "Senior engineering partners across product, platform, design, and data, aligned to outcomes, not billable noise.",
  mission:
    "We partner with product and engineering leaders to turn complex ideas into reliable, maintainable software.",
  vision:
    "A world where every company can ship digital products with the craft and pace of a great engineering team.",
  closing: {
    title: "Ready to build with Axiim?",
    body: "Tell us where you are in the journey and we’ll help you chart the next release.",
  },
  email: "contact@axiimtechnologies.com",
  phone: { label: "+1 (480) 769-2644", href: "tel:+14807692644" },
  hours: "Monday to Friday, 9:00 to 18:00 local time",
  reply: "Replies within 1 business day",
  offices: [
    { city: "Toronto", region: "ON", country: "Canada", countryCode: "CA" },
    { city: "Vancouver", region: "BC", country: "Canada", countryCode: "CA" },
    { city: "Phoenix", region: "AZ", country: "United States", countryCode: "US" },
  ],
  officesNote: "Partnering with teams worldwide.",
  social: [{ label: "LinkedIn", href: "https://www.linkedin.com/company/axiim-technologies/" }],
} as const;

export const nav = [
  { label: "Services", href: "/services" },
  { label: "Clients", href: "/clients" },
  { label: "Process", href: "/process" },
  { label: "About", href: "/about" },
] as const;

export const principles = [
  { title: "Outcome over output.", body: "We measure success by user and business impact, not ticket volume." },
  { title: "Senior by default.", body: "Experienced engineers and designers own the hard decisions early." },
  { title: "Transparent delivery.", body: "Clear roadmaps, demos, and documentation, no black boxes." },
  { title: "Built to last.", body: "Maintainability, security, and operability are part of the definition of done." },
] as const;
