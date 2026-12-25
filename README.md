# Axiim Technologies website

Next.js (App Router), TypeScript, Tailwind CSS, and React Three Fiber. Every page is static HTML. The 3D loads after the page has painted.

## Run it

Needs Node 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:4310
```

| Command | What it does |
|---|---|
| `npm run build` then `npm start` | Production build, served on port 4310 |
| `npm run lint`, `npm run typecheck` | Static checks |
| `npm test` | Playwright and axe, against the production build. Run `npm run build` first |
| `npm run check` | All of the above |
| `npm run stills` | Re-renders the fallback images. Needs `npm run dev` running |
| `node scripts/lighthouse.mjs http://localhost:4310` | Lighthouse, mobile, one page at a time |

The first time you run the tests: `npx playwright install`.

## Edit content

All copy lives in `/content`. You should not need to touch components.

| File | Holds |
|---|---|
| `site.ts` | Headline, mission, contact details, offices, navigation, principles, social links |
| `services.ts` | The six services and their detail pages, including FAQs |
| `case-studies.ts` | Case studies and the industries list |
| `process.ts` | Engagement stages, ways to work, what happens after contact |
| `team.ts` | Team members. Add `photo: "/team/name.jpg"` to replace initials |

Privacy and terms are in `src/app/privacy` and `src/app/terms`. **Both are drafts and need legal review before launch.** The terms still need the legal entity name and governing law.

### Publish a case study

Each entry in `content/case-studies.ts` has `approved: false`. Set it to `true` once the client, the result and permission are confirmed, then rebuild.

- Unapproved entries show in development with a red tag. They are never in a production build, and a test checks this.
- The line "Trusted across retail, health, energy, and fintech since 2018" appears once at least one case study is approved. Check that it is true of the ones you approve.
- The source file contains the unapproved names, so keep the repository private until they are cleared.

## Environment variables

Copy `.env.example` to `.env.local`.

| Name | Needed | Purpose |
|---|---|---|
| `RESEND_API_KEY` | Yes, for the form | Sends the enquiry and the confirmation |
| `CONTACT_FROM` | Yes, for the form | Sender, on a domain verified in Resend |
| `CONTACT_TO` | No | Defaults to contact@axiimtechnologies.com |
| `NEXT_PUBLIC_SITE_URL` | No | Defaults to https://axiimtechnologies.com |

Without a key, visitors see "Your message did not send" with the email address and phone number, and the server logs the reason. In development the form shows the reason too.

The form allows 5 messages per address in 10 minutes. The count is held in memory by each server instance, so on a serverless host it slows abuse but is not a hard limit. Add a firewall rule at the host if you need one.

## Deploy

Built for Vercel, with nothing specific to it.

- **Vercel:** import the repository, add the environment variables, deploy.
- **Anywhere else:** `npm ci && npm run build && npm start` on a Node host. The contact form needs a server, so a purely static export will not work. The host must set `x-forwarded-for`.

Before pointing the domain at it: add the Resend DNS records, send a real test message, and get the legal pages reviewed. The old URLs (`/clients`, `/services`, `/about`, `/contact`) are unchanged.

## How the 3D works

- `src/three/geometry.ts` loads `public/brand/mark-color.svg` and extrudes it, so the object always matches the logo.
- `plates.ts` holds the six plates and their interiors. `models.ts` holds the case study scenes and the office map.
- `stage.ts` is the home page sequence. `components/StageDriver.tsx` turns scroll position into its inputs.
- `World.tsx` is the one shared canvas. `<SceneSlot>` marks a place on a page where it should draw.
- `/lab` shows every scene on its own, in development only.

The pinned home sequence runs on screens at least 1024px wide and 640px tall. Smaller screens, and anyone who prefers reduced motion, get a normal list with a plate beside each service. Without usable WebGL, the images in `public/stills` are shown.

If you change a scene, run `npm run stills`. If you change an office, edit and run `node scripts/build-map.mjs`.

`PROMPT.md` is the original brief and `brand/` holds the master logo files. The site serves its own copies from `public/brand`.
