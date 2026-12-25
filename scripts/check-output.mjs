// Runs after every build. Fails if the finished site is incomplete, or if any file in it
// (pages, scripts, data, images) holds an unapproved case study, a gated claim or a secret.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** What must not appear while the matching case studies are unapproved. Read from the content itself. */
export function forbiddenTerms(source = readFileSync("content/case-studies.ts", "utf8")) {
  const list = source.slice(source.indexOf("const all: CaseStudy[]"));
  const entries = list.split(/\n  \{\n/).slice(1);
  if (!entries.length) throw new Error("No case studies found. Has content/case-studies.ts changed shape?");
  const unapproved = entries.filter((e) => !/approved: true/.test(e));
  const terms = new Set();
  for (const e of unapproved) {
    const slug = e.match(/slug: "([^"]+)"/)?.[1];
    const client = e.match(/client: "([^"]+)"/)?.[1];
    const result = e.match(/result: "([^"]+)"/)?.[1];
    if (!slug || !client || !result) throw new Error("A case study could not be read by the output check.");
    [slug, client, result].forEach((t) => terms.add(t));
    // The distinctive first word on its own, such as "Northline".
    terms.add(client.split(" ")[0]);
    // Every sentence of the write-up.
    for (const m of e.matchAll(/"([^"]{40,})"/g)) terms.add(m[1]);
  }
  if (unapproved.length === entries.length) ["Trusted across", "Industries we serve"].forEach((t) => terms.add(t));
  return [...terms];
}

export function filesIn(dir) {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((f) => path.join(dir, f))
    .filter((f) => statSync(f).isFile());
}

export function check(dir = "out") {
  const problems = [];
  const required = [
    ".htaccess",
    "404.html",
    "index.html",
    "contact.php",
    "sitemap.xml",
    "robots.txt",
    "manifest.webmanifest",
  ];
  const pages = ["services", "process", "about", "contact", "privacy", "terms"].map((p) => `${p}/index.html`);
  for (const f of [...required, ...pages]) if (!existsSync(path.join(dir, f))) problems.push(`missing: ${f}`);

  // "Harbor" and "Cascade" are ordinary words, so single words match as names only.
  const terms = forbiddenTerms();
  const files = filesIn(dir);
  for (const f of files) {
    const text = f + "\n" + readFileSync(f, "utf8");
    const lower = text.toLowerCase();
    for (const t of terms) {
      const hit = /^[A-Z][a-z]+$/.test(t) ? new RegExp(`\\b${t}\\b`).test(text) : lower.includes(t.toLowerCase());
      if (hit) problems.push(`unapproved content "${t}" in ${f}`);
    }
    if (/\bre_[A-Za-z0-9]{8,}_?[A-Za-z0-9]{8,}\b/.test(text)) problems.push(`looks like a Resend key in ${f}`);
    if (/(^|\/)(\.env|axiim-config)/.test(f)) problems.push(`secret file in the build: ${f}`);
    if (/\/lab(\/|\.)/.test(f)) problems.push(`development page in the build: ${f}`);
  }
  return { problems, files: files.length, terms: terms.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { problems, files, terms } = check(process.argv[2]);
  if (problems.length) {
    console.error("\nThe build is NOT safe to publish:\n" + problems.map((p) => `  - ${p}`).join("\n") + "\n");
    process.exit(1);
  }
  console.log(
    `\nOutput check passed: ${files} files, none contain any of ${terms} unapproved names, results or claims.\n`,
  );
}
