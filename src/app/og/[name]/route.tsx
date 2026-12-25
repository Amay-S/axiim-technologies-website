import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { hasApprovedWork } from "@content/case-studies";
import { services } from "@content/services";

/** One social image per page, drawn at build time to match brand/og-image.png. */
const titles: Record<string, string> = {
  services: "Senior engineering, from first idea to steady running.",
  ...(hasApprovedWork && { clients: "Who we work with." }),
  about: "Three offices, one engineering team.",
  process: "Five stages, one connected line.",
  contact: "Tell us what you’re building.",
  privacy: "Privacy",
  terms: "Terms",
  ...Object.fromEntries(services.map((s) => [s.slug, s.title])),
};

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(titles).map((name) => ({ name: `${name}.png` }));

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const name = (await params).name.replace(".png", "");
  const root = process.cwd();
  const [font, logo] = await Promise.all([
    readFile(path.join(root, "src/assets/red-hat-display-latin-700-normal.woff")),
    readFile(path.join(root, "public/brand/logo-horizontal-on-dark.svg"), "base64"),
  ]);
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "80px",
        background: "#0F1C2B",
        color: "#FFFFFF",
        fontFamily: "Red Hat Display",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`data:image/svg+xml;base64,${logo}`} alt="" width={496} height={64} />
      <div style={{ display: "flex", fontSize: 84, lineHeight: 1.08, letterSpacing: "-0.03em", maxWidth: 980 }}>
        {titles[name] ?? "Axiim Technologies"}
      </div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Red Hat Display", data: font, weight: 700 }] },
  );
}
