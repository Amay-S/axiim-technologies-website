import type { MetadataRoute } from "next";
import { site } from "@content/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: "Axiim",
    description: site.tagline,
    start_url: "/",
    display: "browser",
    background_color: "#0A0E14",
    theme_color: "#0A0E14",
    icons: [192, 512].map((s) => ({ src: `/brand/app-icon-${s}.png`, sizes: `${s}x${s}`, type: "image/png" })),
  };
}
