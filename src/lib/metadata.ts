import type { Metadata } from "next";
import { site } from "@content/site";

export function pageMetadata({
  title,
  description,
  path,
  image,
}: {
  title: string;
  description: string;
  path: string;
  /** Name of a generated image under /og. Omit for the default brand image. */
  image?: string;
}): Metadata {
  const url = image ? `/og/${image}` : "/brand/og-image.png";
  const images = [{ url, width: 1200, height: 630, alt: `${title}, ${site.name}` }];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", siteName: site.name, locale: "en_US", url: path, title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
