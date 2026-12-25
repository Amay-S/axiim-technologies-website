# Axiim Technologies website

Next.js (App Router), TypeScript, Tailwind CSS, and React Three Fiber. The build is static HTML. The 3D loads after the page has painted.

## Run it

Needs Node 20.9 or later.

```bash
npm install
npm run dev        # http://localhost:4310
```

| Command | What it does |
|---|---|
| `npm run build` | Builds the static site into `out/`, then checks that no unapproved name, claim or key is in it |
| `npm run preview` | Serves `out/` on http://localhost:4320 with Apache and the site's `.htaccess`, as on the live server |
| `npm run lint`, `npm run typecheck` | Static checks |
| `npm test` | The form's PHP tests, then Playwright and axe against the build. Run `npm run build` first |
| `npm run test:php` | Only the PHP tests. They are skipped if the machine has no `php` command; the deploy workflow always runs them |
| `npm run check` | All of the above |
| `npm run stills` | Re-renders the fallback images. Needs `npm run dev` running |
| `node scripts/lighthouse.mjs http://localhost:4320` | Lighthouse, mobile, one page at a time |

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

### The clients page

It is off for now: not built, not linked, not in the sitemap, and `/clients` leads to the home page. It is built again once a case study is approved. At that point add `{ label: "Clients", href: "/clients" }` back to `nav` in `content/site.ts` and remove the `clients` rule from `public/.htaccess`.

## Deploy

The site is plain files plus one small PHP script for the contact form.

1. You push to `main`.
2. GitHub Actions (`.github/workflows/deploy.yml`) checks the code, tests the form on a real PHP, builds the site and checks the output. If any step fails, nothing is published.
3. It publishes only the finished files to the `deploy` branch.
4. Hostinger pulls `deploy` into `public_html`.

Never check out, edit or merge `deploy` by hand. Every deploy replaces it.

### Connect Hostinger (once)

In hPanel, open **Websites**, then the dashboard of axiimtechnologies.com.

1. **Back up.** Files, Backups: create or download a backup of the files. Or in File Manager, compress `public_html` and download it.
2. **PHP version.** Advanced, PHP Configuration: choose 8.1 or later.
3. **SSL.** Security, SSL: check that a certificate is active for the domain, before the new site goes live. The site sends every visitor to https.
4. **Empty `public_html`**, including hidden files. Hostinger's Git needs an empty folder.
5. **Give Hostinger access** (the repository is private). Advanced, Git: generate the SSH key under Private Git repository and copy it. In GitHub, open the repository's Settings, Deploy keys, Add deploy key, and paste it. Leave write access off.
6. **Connect.** Back in Advanced, Git, create a repository:
   - Repository: `git@github.com:Amay-S/axiim-technologies-website.git`
   - Branch: `deploy`
   - Directory: leave empty, which means `public_html`
7. **Turn on auto-deploy.** Next to the new repository choose Auto deployment and copy the webhook address. In GitHub: Settings, Webhooks, Add webhook, paste it as the Payload URL, content type `application/json`, only the push event.
8. **Add the email key**, as below.

### The contact form

`contact.php` sends through [Resend](https://resend.com). The key lives in a file **one level above** `public_html`, where the web server cannot serve it and deploys do not touch it.

1. In Resend, verify axiimtechnologies.com (it gives you DNS records to add) and create an API key with sending access.
2. In hPanel's File Manager, open the folder that contains `public_html` (`domains/axiimtechnologies.com`).
3. Create `axiim-config.php` there with the contents of `server/axiim-config.example.php`, and fill in the key.
4. Set its permissions to 600.
5. Send a message through the live form and check that it arrives.

Without the file, visitors see "Your message did not send" with the email address and phone number, and the reason is in the PHP error log.

The script repeats every check the browser makes, drops bots with a hidden field, refuses line breaks in one-line fields (so nobody can add email headers), and allows 5 messages per visitor in 10 minutes and 60 per hour in total. The count is kept in `axiim-data/`, next to the config. If you put a proxy such as Cloudflare in front of the site, set `client_ip_header` in the config, or all visitors share one limit.

Security headers, the 404 page, caching and the https redirect are in `public/.htaccess`.

## How the 3D works

- `src/three/geometry.ts` loads `public/brand/mark-color.svg` and extrudes it, so the object always matches the logo.
- `plates.ts` holds the six plates and their interiors. `scenes.ts` holds the scenes of the inner pages. `models.ts` holds the case study scenes and the office map.
- `glass.ts` holds the glass and polished metal, the hero and the services scene, with the grid, light pulses and backdrop.
- `World.tsx` is the one shared canvas. `<SceneSlot>` marks a place on a page where it should draw.
- `/lab` shows every scene on its own, in development only.

Nothing holds the scroll. Phones and slow computers get a cheaper glass without refraction, and reduced motion shows still scenes. Without usable WebGL, the images in `public/stills` are shown.

If you change a scene, run `npm run stills`. If you change an office, edit and run `node scripts/build-map.mjs`.

`PROMPT.md` is the original brief and `brand/` holds the master logo files. The site serves its own copies from `public/brand`.
