# Build the new Axiim Technologies website

You are the design lead and senior front-end/WebGL engineer for a full rebuild of https://axiimtechnologies.com/. Axiim Technologies is a product engineering consultancy founded in 2018, with offices in Toronto, Vancouver and Phoenix. Replace the current site with a polished, detailed, client-facing site built around real-time 3D.

**Audience:** CTOs, VPs of Engineering and product leaders deciding whether to trust Axiim with important software.
**The site's one job:** get a qualified visitor to contact Axiim.
**The feeling:** precise, calm, senior, well made. Think product photography of a beautifully machined object, not a sci-fi game.

The finished brand files are in `./brand/`. All site copy is in Part 9.

---

## Part 1. How to work

1. Look at what is in this folder first. If the old site's source is here, keep it recoverable in git and build on a new branch.
2. Ask me the questions in Part 10 in one message. If I skip any, use the stated default and keep going.
3. Show me a short plan: file structure, page list, and the 3D storyboard for the home page.
4. Build in the phases in Part 8. At the end of each phase, run the site, take screenshots at 1440px and 390px wide in both light and dark mode, look at them critically, and fix what is weak before showing me.
5. Use current stable versions of all packages. Check that React, React Three Fiber and drei versions are compatible before installing, and read current docs instead of relying on memory for APIs.
6. Do not deploy, change DNS, or push to a remote unless I ask.

## Part 2. What is wrong with the current site (do not repeat)

- The hero is a stock-style circuit board image with a light bulb and "Axiim Technologies" baked into it. The live headline sits on top of that text, so both are hard to read.
- Every inner page is plain text on a pale gradient. No visuals, no depth, no proof.
- The contact form is not connected. The page literally shows visitors "opens your mail client until Formspree is configured".
- The GitHub and X links in the footer go nowhere (`#`).
- The site is a client-rendered single-page app, so the server sends an empty page to search engines and link previews.
- The social share image is an SVG, which most platforms will not display.
- "General" and "Sales" list the same email address, and all three offices are labelled only "Location".

## Part 3. Tech stack

- Next.js (App Router) with TypeScript in strict mode. Every page statically rendered, with real HTML content that works before JavaScript loads.
- Tailwind CSS, with all design values defined once as tokens.
- Three.js through React Three Fiber and drei.
- GSAP with ScrollTrigger for scroll-driven scenes. Use native scrolling; do not hijack or slow the user's scroll.
- React Hook Form with Zod, sharing one schema between client and server.
- Resend for form email, through a server action or route handler.
- MDX or typed data files in `/content` for services, case studies and team, so I can edit copy without touching components.
- Playwright for end-to-end tests, axe for accessibility checks.

## Part 4. Brand and design system

### Logo
Use the supplied SVGs. Do not redraw, recolor, stretch, or add effects to them.

| File | Use |
|---|---|
| `logo-horizontal.svg` / `-on-dark.svg` | Header, footer |
| `logo-compact.svg` / `-on-dark.svg` | Mobile header, tight spaces |
| `mark-color.svg` / `mark-on-dark.svg` | The symbol alone, and the source geometry for the 3D model |
| `mark-ink.svg` / `mark-white.svg` | One-color use |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `app-icon-192.png`, `app-icon-512.png` | Browser and device icons, web manifest |
| `og-image.png` | Default social share image (1200x630) |

The symbol is an "A" made of four solid parts: two legs, and two inner shards that echo the double "i" in Axiim. Keep clear space around the logo equal to the width of one leg.

### Color
| Token | Hex | Use |
|---|---|---|
| `ink` | `#0F1C2B` | Main text, dark sections |
| `paper` | `#F3F5F6` | Main background |
| `white` | `#FFFFFF` | Raised surfaces |
| `slate` | `#46566A` | Secondary text on light |
| `mist` | `#B4C0CC` | Secondary text on dark |
| `line` | `#D5DBE1` | Hairlines, borders |
| `orange` | `#E85D04` | Primary buttons, the 3D object, large accents |
| `orange-deep` | `#B84500` | Small orange text and links on light backgrounds |

Rules: in light mode, the site is mostly paper and ink. Orange is rare, so it always means "look here" or "act here". On orange buttons use `ink` text, because white on this orange fails contrast. Use one or two full dark sections per page at most, for rhythm.

### Light and dark mode
Ship both modes as finished designs. Dark mode is not an automatic inversion.

| Role | Light | Dark |
|---|---|---|
| Page background | `#F3F5F6` | `#0F1C2B` |
| Raised surface | `#FFFFFF` | `#182838` |
| Main text | `#0F1C2B` | `#F3F5F6` |
| Secondary text | `#46566A` | `#B4C0CC` |
| Hairlines | `#D5DBE1` | `#2A3B4D` |
| Orange text and links | `#B84500` | `#FF8A3D` |
| Primary button | `#E85D04` with `#0F1C2B` text | same |

- Components use role-based tokens (background, surface, text, muted, line, link), never raw hex values.
- Follow the visitor's system setting on first visit. Add a clearly labelled, keyboard-accessible toggle in the header and mobile menu with Light, Dark and System, and remember the choice.
- Apply the theme before first paint so the wrong theme never flashes. Set `color-scheme` and the browser `theme-color` to match.
- Swap logos: the standard files on light, the `-on-dark` files on dark. In dark mode, contrast sections use the raised surface color so the page keeps its rhythm.
- **3D in dark mode:** same object in a dim studio with an ink backdrop, narrower softboxes and stronger rim light. The left parts change to pale ceramic, matching the on-dark logo, so they do not vanish into the background. Transition lighting smoothly on toggle without reloading the scene.
- Fallback images need a light and a dark version. Check contrast, focus states, form errors and every page screenshot in both modes.

### Typography
- Red Hat Display for headings (700 to 800, tight tracking), Red Hat Text for body (400/500), Red Hat Mono only for real data such as metrics or code. Self-host with `next/font`.
- Fluid scale with `clamp()`. Hero headline about 44px on mobile and 88px on desktop. Body 17 to 18px, line height about 1.6, lines no longer than 68 characters.
- Sentence case everywhere.

### Layout
- 12-column grid, max content width about 1320px, generous vertical spacing.
- Vary section layouts so pages do not read as a stack of identical card grids. Left-align text by default.
- Small, consistent corner radius (4px or less) to match the logo's hard facets.
- Shadows only where something is genuinely raised.

### Avoid
These make a site look generic or machine-made: purple/blue gradients, neon on black, glowing particle networks, floating blobs, glassmorphism cards, circuit board or robot or light bulb imagery, stock photos of people in meetings, emoji as icons, small uppercase labels above every heading, gradient text, fake terminal windows, custom cursors, sound, and loading screens with percentage counters.

## Part 5. The 3D concept: "Built to be taken apart"

One hero object carries the whole site: **the Axiim mark as a precision-machined object**. Good engineering can be opened up and inspected, so as visitors scroll, the object comes apart into its layers, each layer explains a service, and it reassembles at the call to action. Every 3D moment uses this same object and material family. Do not add unrelated 3D decorations.

### The model
- Load the four paths in `brand/mark-color.svg` (ids `leg-left`, `leg-right`, `shard-left`, `shard-right`) with `SVGLoader` and extrude them with a small bevel. Remember SVG's y axis is flipped relative to Three.js.
- Slice the object along its depth into **six plates**, one per service. Give each plate a different, believable interior detail that relates to its service, visible only when separated:
  1. Product engineering: interlocking machined blocks
  2. Cloud & DevOps: a grid of channels with small moving carriers
  3. UI/UX & design systems: a modular tile grid
  4. Data & AI: a field of small pins that rise and fall like a surface plot
  5. Staff augmentation: matching inserts that slot into empty seats
  6. Support & maintenance: a slow rotating ring and bearing
- Build details procedurally and use instancing for repeated parts.
- Left parts: satin dark ink-blue ceramic. Right parts: anodized orange metal. Interiors: brushed pale aluminum.

### The look
- In light mode: a light studio setting on the `paper` background, like high-end product photography: large softbox reflections, soft contact shadow, slight depth of field only on high-end devices.
- Build the environment map from in-scene area lights (drei `Environment` with `Lightformer`) so there is no HDR download.
- No bloom, no lens flare, no fog effects.

### Home page storyboard (scroll driven)
| Scroll | 3D | Content |
|---|---|---|
| Hero | The assembled object sits right of the headline, turning slowly and tilting a few degrees toward the pointer. On first load its parts slide together once, in under 1.5s. Headline is readable immediately. | Headline, subline, two buttons |
| Trust line | Object eases back and rotates to its side | Industries and "since 2018" |
| Services | Section pins on desktop. The object opens into six spaced plates. As each service becomes active, its plate moves forward and comes to life while the others dim. | Six services, one at a time, each linking to its page |
| Case studies | Canvas fades out. Normal page. | Case study features |
| How we work | A single plate returns, rotating to a new face for each principle | Four principles |
| Final call to action | All plates close back into the finished mark with one satisfying settle | "Ready to build with Axiim?" |

### Inner pages
- **Services:** the relevant plate as a smaller interactive object that the visitor can drag to rotate.
- **Clients:** each case study gets its own small 3D illustration in the same materials, showing the idea of that project (checkout flow, appointment calendar, energy grid, ledger, fleet routes, learning path). Clearly abstract, never presented as real product screenshots.
- **About:** a simple 3D globe or map plate marking Toronto, Vancouver and Phoenix.
- **Contact:** the finished mark, still and small. Nothing should compete with the form.

### Performance and fallbacks (required)
- One persistent canvas shared across the page, loaded after the first paint. Text and buttons never wait for 3D.
- Render on demand when nothing is moving. Pause when offscreen or the tab is hidden. Cap device pixel ratio at 2, or 1.5 on mobile.
- Lower quality automatically if frame rate drops (drei `PerformanceMonitor`).
- **Mobile:** a simplified object, no pinned sections, and services as a normal readable list with the plate shown beside each heading.
- **`prefers-reduced-motion`:** no scroll-driven movement or autoplay rotation. Show well-composed still frames.
- **No WebGL or context lost:** show pre-rendered images of the same scenes. Render these from the real scene and save them in `/public`.
- Canvas is `aria-hidden`. Everything it communicates is also in the text.

## Part 6. Pages

1. **Home** `/`: follows the storyboard above.
2. **Services** `/services`: overview of all six with "Who it's for", plus **six detail pages** at `/services/[slug]`. Each has: the problem, how Axiim approaches it, what you get, who it's for, a related case study if it is approved, short FAQs, and a call to action. 
3. **Clients** `/clients`: case study index with an industry filter, plus `/clients/[slug]` pages with challenge, approach, outcome.
4. **About** `/about`: story, mission, vision, principles, team, offices.
5. **How we work** `/process`: a clear engagement timeline (discover, design, build, launch, operate) and the ways to engage: full product partnership, focused project, embedded engineers, ongoing support.
6. **Contact** `/contact`: the form, direct details, offices, hours, and what happens after you send a message.
7. **Privacy** `/privacy` and **Terms** `/terms`: draft in plain language and mark clearly in the repo as needing legal review.
8. A helpful, on-brand **404** page.

**Header:** logo, Services, Clients, Process, About, the theme toggle, and a "Talk to us" button. It hides on scroll down and returns on scroll up. The mobile menu is full screen with large touch targets.
**Footer:** logo, one-line description, page links, all six services, contact details, three offices, working social links only, legal links.

### Contact form
- Fields: name, work email, company, service interest (six services plus "Not sure yet"), message. Labels always visible.
- Accept a preselected service through the URL, for example `/contact?service=data-ai`.
- Validate on client and server, with specific error messages next to the field. Keep what the user typed if sending fails.
- Protect against spam with a honeypot field and rate limiting, not a visible CAPTCHA.
- Send to `contact@axiimtechnologies.com` with reply-to set to the visitor. Send the visitor a short confirmation.
- Show clear sending, success and failure states. If the email key is missing, fail loudly in development and never show setup messages to visitors.

## Part 7. Quality bar

- **Lighthouse (mobile, production build):** Performance 85+ on Home and 95+ elsewhere; Accessibility, Best Practices and SEO 95+.
- **Core Web Vitals:** LCP under 2.5s, CLS under 0.05, INP under 200ms. The LCP element must be text, not the canvas.
- **3D:** smooth on a typical laptop with integrated graphics. 3D code split out of the initial bundle.
- **Accessibility:** WCAG 2.2 AA. Full keyboard use, visible focus, skip link, correct heading order, 44px touch targets.
- **Responsive:** check 360, 390, 768, 1024, 1440 and 1920px. No horizontal scrolling and no text over busy imagery.
- **Browsers:** current Chrome, Safari (including iOS), Firefox, Edge.
- **SEO:** unique titles and descriptions, canonical URLs, sitemap, robots, a social image per page, and structured data for Organization, Service and Breadcrumb. Old URLs (`/clients`, `/services`, `/about`, `/contact`) must keep working.
- **Security:** sensible security headers, secrets only in environment variables, and a `.env.example`.
- **Motion:** 150 to 250ms for interface feedback, up to 800ms for reveals. Content must never stay invisible if an animation fails to run.

## Part 8. Phases

1. **Foundation:** project setup, tokens, fonts, header, footer, content files, all page routes with real copy.
2. **Static design:** every page fully designed and responsive with no 3D. It must already look excellent at this point.
3. **The object:** build the 3D mark in an isolated `/lab` route (excluded from production). Get the geometry, materials and lighting right, then show me screenshots assembled and exploded before continuing.
4. **Choreography:** home storyboard, inner page scenes, mobile version, fallbacks.
5. **Form, SEO, metadata, legal pages.**
6. **Polish and verification:** tests, Lighthouse, accessibility, cross-device screenshots, copy proofreading.

**Finished means:** the build, type check, lint and tests pass; every link works; the form was tested end to end (or you tell me exactly which key is missing); you have looked at screenshots of every page at mobile and desktop sizes; and the README explains how to run, edit content, set environment variables and deploy. At the end, report the real Lighthouse numbers and anything unfinished.

## Part 9. Content

Use these facts. You may tighten wording and write supporting copy for new sections, in a plain, confident, specific voice with short sentences and no buzzwords. **Never invent** clients, metrics, testimonials, quotes, awards, certifications, partner badges, team members, prices or street addresses. If a section needs a fact I have not supplied, leave the section out and list it for me.

### Company
- Name: Axiim Technologies. Founded 2018.
- Tagline: Engineering partners for digital products
- Headline: Software that ships and stays dependable.
- Subline: From first prototype to production at scale, Axiim helps you design, build, and operate digital products with senior engineering craft.
- Trust line: Trusted across retail, health, energy, and fintech since 2018. *(same approval rule as the case studies)*
- What we do: Senior engineering partners across product, platform, design, and data, aligned to outcomes, not billable noise.
- Mission: We partner with product and engineering leaders to turn complex ideas into reliable, maintainable software.
- Vision: A world where every company can ship digital products with the craft and pace of a great engineering team.
- Closing call to action: Ready to build with Axiim? Tell us where you are in the journey and we'll help you chart the next release.

### Contact
- Email: contact@axiimtechnologies.com
- Phone: +1 (480) 769-2644
- Offices: Toronto, ON; Vancouver, BC; Phoenix, AZ. Partnering with teams worldwide.
- Hours: Monday to Friday, 9:00 to 18:00 local time. Replies within 1 business day.
- LinkedIn: https://www.linkedin.com/company/axiim-technologies/

### Services
1. **Product engineering** (`product-engineering`): Full-stack product teams that own discovery through delivery. We work as an extension of your org, shipping features, improving quality, and reducing time-to-value.
   - For: Startups and scale-ups that need senior builders without long hiring cycles.
   - You get: Shippable increments every sprint; Clear technical ownership and documentation; Architecture that grows with your users
2. **Cloud & DevOps** (`cloud-devops`): We modernize delivery pipelines, harden cloud environments, and make reliability a product feature, not an afterthought.
   - For: Teams moving from manual releases to continuous delivery.
   - You get: CI/CD with confidence and rollback paths; Cost-aware cloud architecture; Observability and incident-ready ops
3. **UI/UX & design systems** (`design-systems`): From product flows to component libraries, we craft experiences that are clear for users and efficient for engineering.
   - For: Product orgs aligning brand, UX, and frontend implementation.
   - You get: Research-backed flows and prototypes; Reusable design tokens and components; Accessible, responsive interfaces
4. **Data & AI** (`data-ai`): We help you put data to work: analytics foundations, ML-assisted features, and responsible automation that serves real workflows.
   - For: Companies ready to move from dashboards to actionable intelligence.
   - You get: Trusted data pipelines; Product features powered by models; Governance and evaluation practices
5. **Staff augmentation** (`staff-augmentation`): Embed senior engineers, tech leads, or specialists into your squads. Same rituals, shared goals, no fluff.
   - For: Teams that need capacity or niche expertise for a defined chapter.
   - You get: Senior talent ready in weeks, not months; Alignment with your tools and process; Knowledge transfer built into the engagement
6. **Support & maintenance** (`support-maintenance`): Keep critical systems healthy after launch with proactive monitoring, dependency hygiene, and prioritized enhancements.
   - For: Product owners who need a steady engineering partner post-launch.
   - You get: SLA-backed response and resolution; Security and dependency updates; Continuous improvement backlog

### Principles
- **Outcome over output.** We measure success by user and business impact, not ticket volume.
- **Senior by default.** Experienced engineers and designers own the hard decisions early.
- **Transparent delivery.** Clear roadmaps, demos, and documentation, no black boxes.
- **Built to last.** Maintainability, security, and operability are part of the definition of done.

### Case studies (approval required)
Store each with `approved: false`. Unapproved items appear in development with a visible "Unapproved" tag and **must not appear in a production build**. I will set them to true once I confirm the client, the result and permission to publish. Design the Home and Clients pages so they still look complete with none approved: show the industries served and a call to action.

| Client | Industry | Work | Result |
|---|---|---|---|
| Northline Retail | Retail & eCommerce | Rebuilt the checkout and inventory sync layer for a multi-brand retailer, cutting cart abandonment and stabilizing peak-season traffic. | 32% faster checkout completion |
| Harbor Health | Healthcare | Delivered a patient scheduling portal with role-based access, audit trails, and integrations into existing clinical systems. | 18% fewer no-shows in pilot clinics |
| VoltGrid Energy | Energy | Built a real-time operations dashboard and alert pipeline for distributed energy assets across three regions. | Incident triage time cut in half |
| Ledgerly Finance | FinTech | Modernized a legacy reporting suite into a secure, API-first platform with automated reconciliations. | Weekly close reduced by 2 days |
| Cascade Logistics | Logistics | Designed and shipped a fleet visibility product with mobile driver tools and exception-based dispatch workflows. | 24% fewer delayed handoffs |
| Brightpath Edu | Education | Launched a learning platform with content authoring, progress analytics, and SSO for district-wide rollouts. | Scaled to 120k active learners |

### Team
- **Amay Shah**, Full stack engineer. Product and engineering leader focused on building teams that ship with clarity.
- **Karamjeet Kaur**, Adobe AEM full stack developer. Adobe AEM full stack engineer experienced in building scalable, cloud-based digital experiences.

Use typographic initials until I supply photos. Do not generate faces.

## Part 10. Questions to ask me first

1. Are the six case studies real, and do you have permission to publish the names and numbers? *(Default: not approved, hidden in production.)*
2. Where is the site hosted now, and where should the new one go? *(Default: build for Vercel, keep it portable.)*
3. Do you have a Resend account, or another email service you prefer? *(Default: Resend, key added later.)*
4. Do you have GitHub and X accounts to link? *(Default: LinkedIn only.)*
5. Do you have team photos, updated job titles, or more people to add? *(Default: the two people above, with initials.)*
6. Do you want a booking link such as Calendly or Cal.com, and analytics? *(Default: neither.)*
