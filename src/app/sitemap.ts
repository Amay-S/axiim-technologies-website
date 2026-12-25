import type { MetadataRoute } from "next";
import { caseStudies } from "@content/case-studies";
import { services } from "@content/services";
import { site } from "@content/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/services",
    ...services.map((s) => `/services/${s.slug}`),
    "/clients",
    ...caseStudies.filter((c) => c.approved).map((c) => `/clients/${c.slug}`),
    "/process",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
  ].map((path) => ({ url: new URL(path, site.url).href }));
}
