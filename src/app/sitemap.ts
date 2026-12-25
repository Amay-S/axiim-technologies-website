import type { MetadataRoute } from "next";
import { caseStudies, hasApprovedWork } from "@content/case-studies";
import { services } from "@content/services";
import { site } from "@content/site";
import { slash } from "@/lib/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/services",
    ...services.map((s) => `/services/${s.slug}`),
    ...(hasApprovedWork ? ["/clients"] : []),
    ...caseStudies.filter((c) => c.approved).map((c) => `/clients/${c.slug}`),
    "/process",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ].map((path) => ({ url: new URL(slash(path), site.url).href }));
}
