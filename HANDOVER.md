# HANDOVER: Century Properties Sales Division · Vista (Phase 1)

> **Status: build in progress (milestones M0 to M2 largely done, M3 to M6 open).** This file is kept current as the build moves; sections marked "open" are not finished work.

**Built by:** Altaventures Business Development Services
**Handover date:** n/a (build in progress, last updated 2026-12-12) · **Spec version built:** v2
**Website A:** not yet assigned, ★G4 (site_id sales_division) · **Website B:** not yet assigned, ★G4 (site_id sales_team)
**Preview URLs:** https://century-sales-division.vanamaranto1.workers.dev (Cloudflare Worker, preview build, deployed 2026-12-12) · **Repo:** altasme/centuryproperties, branch `claude/modest-davinci-gti0hq` · **Admin:** not yet built (M3)

## 1. What was delivered
- **Public pages (prerendered):** Home, `/projects`, `/projects/azure-north`, `/projects/cerulean-residences`, About, Contact, Privacy, Terms, 404. Redirects from the old draft URLs in `public/_redirects`.
- **Flagship pages:** every section in spec §9.3 to §9.5, built from developer documents (see `docs/source-notes.md`): hero, key facts, overview, homes with tabs and compare table, Cerulean pillars, feature blocks, amenities with status chips, location and travel times, gallery with lightbox, floor plans with disclaimer, deliverables, interiors, regulatory panel, visit band, cross-link.
- **Images:** 60 images taken from the developer PDFs, served as WebP at 480/768/1200/1920 from `public/images/` (Cloudinary is the target for admin uploads in M3). Labels ("Artist's perspective", "Actual photo") come from each image's category in `scripts/image-manifest.mjs`.
- **Inquiry system:** prompt with exact §8.2 logic (visible-time timer, session and dismiss rules, lightbox and typing guards), both copy variants, general inquiry with project chips, form validation, honeypot, Turnstile widget (inert until a site key is set), attribution capture, analytics events (no PII).
- **Edge and API:** `functions/_middleware.ts` (Host to site, canonical, robots meta, per-host robots.txt and sitemap.xml, runtime config for contact rows and analytics IDs), `functions/api/leads.ts` (spec §8.5 steps 1 to 8), D1 migrations in `migrations/`.
- **Components published:** **none in a production build.** No component has an Advertisement Approval number yet (★G3), so the publish rule hides every component. The preview build (`npm run build:preview`) shows them with a "Preview only" banner for client review.
- **Placeholders shipped:** PH-01 (gallery hides below 3 images), PH-02 (Why Century hidden), PH-03 (floor plans for components without plans), PH-04 (draft banner on Privacy and Terms), PH-06 (text location block plus the developer's location map where supplied), PH-07 (contact rows hidden). PH-05: OG image is the project hero at 1200 wide, not yet a cropped 1200 x 630 card (open).

## 2. Run and deploy
- Install `npm install` · Dev `npm run dev` · Build `npm run build` (production rules) or `npm run build:preview` (shows unverified components) · Typecheck `npm run typecheck` · Copy audit `npm run audit` · Migrations `npx wrangler d1 migrations apply century-sales`
- Images: `scripts/extract-images.sh <pdf-folder> <work-folder>` then `IMG_SRC=<work-folder> npm run images`.
- Deploy (current preview): Cloudflare Worker `century-sales-division` (`worker/index.ts`, config `wrangler.jsonc`). `npm run deploy` builds the preview build, uploads `dist/` to the `SITE_ASSETS` KV namespace (`scripts/upload-kv.mjs`), then runs `wrangler deploy`. D1 database `century-sales` has migrations 0001 and 0002 applied. The Worker reuses the handlers in `/functions`. Native Workers static assets or Cloudflare Pages remain options for production; KV serving was used because the asset upload API could not be used from the build sandbox.
- The preview deployment sets `ALLOW_UNVERIFIED_PREVIEW=1`, so the lead form works without Turnstile. Remove that variable and set `TURNSTILE_SECRET` before any real launch.
- Secrets (names only): `WORKOS_API_KEY`, `WORKOS_CLIENT_ID`, `WORKOS_COOKIE_PASSWORD`, `TURNSTILE_SECRET`, `CLOUDINARY_API_SECRET`, `DEPLOY_HOOK_URL`, `R2_SNAPSHOT_READ_TOKEN`. Public build variable: `VITE_TURNSTILE_SITE_KEY`. Preview only: `ALLOW_UNVERIFIED_PREVIEW=1` lets the lead API accept submissions on unknown hosts before Turnstile is set up; never set it in production.

## 3. How admins work
- Open (M3): admin panel, WorkOS sign-in, publish pipeline, leads table and CSV export are not built yet. Until then content is edited in `src/content/seed.ts` and redeployed.

## 4. Phase 2 activation map
| Constant | Now | Flip to | Turns on | Inputs needed |
|---|---|---|---|---|
| LEAD_ALERTS | off | email | New-lead alerts | Alert inbox per site, Resend domain verification |
| AGENT_ROUTING | off | by_project | Agent accounts and assignment | Agent list, routing rules |
| CRM_SYNC | off | webhook | CRM push | CRM endpoint and auth |

## 5. Withheld, flagged, and draft content
- Components unpublished (missing AA): Monaco, Bali, Barbados, Mykonos (has LTS 0001379), Townvillas, The Marina, The Coral, The Isla (Cerulean has TLTS 116, no AA and no TLS validity date).
- Cerulean discrepancies (★C2): closed by the 13 July 2026 release; The Isla is 3 bedrooms, 90.65 sqm, lot 132 to 203, with carport.
- Amenity statuses from the 2025 Azure North deck: available: man-made beach, wave pool, beach pool and bar, clubhouse, function rooms. No chip: lap pool. Upcoming: Azure North Waterpark, basketball court (Playpark), pet park, kids' playground, gazebo and al fresco retail. Cerulean: all "Planned".
- Draft copy awaiting approval (★C1): all page copy, adapted from the developer documents.
- Image categories (rendering vs actual photo) were set by eye and need client confirmation (★G6).
- Open content blockers: ★C1, ★C5 (other floor plans), ★C6, ★C7, ★C8, ★C9, ★C10, ★C11, ★C13, ★C14, ★C15 (Clark now 15 to 20 minutes per the flyer).

- Videos (supplied 2026-12-12, `AZN - Mykonos.zip`): three vertical developer ad reels (Barbados, Mykonos, Townvillas) play on request in the Azure North homes tabs, tied to each tab so they follow the same publish gate as the homes. Client to confirm before launch: the reels show people who appear to be AI generated (spec §12.8 bans fabricated people), burned-in sales captions (for example a rental-units line and "90 mins from Manila"), and a fine-print line on the end cards that should match the final LTS and AA numbers. Remove a reel by deleting its `video` entry in `src/content/seed.ts`.

- Client decision (2026-12-14): the "Artist's perspective" image label and its footer and Terms sentences were removed everywhere on the client's instruction. Spec §6.4 and §12.4 required them; the "Actual photo" label was removed too, so no image carries any label. Confirm with Century legal or compliance before launch.

- Client decision (2026-12-14): the "Preview only. Registration numbers pending" banner on homes was removed everywhere. Production builds still hide any home that lacks LTS and AA numbers (`npm run build`); only the preview build (`build:preview`, used for the workers.dev site) shows them, now without a banner. Do not point a public domain at the preview build.

## 6. Launch-integrity status
- [ ] ★G1 brand authorization: not received
- [ ] ★G2 broker name and PRC license: not received
- [ ] ★G3 LTS/AA per component: Monaco [ ] Bali [ ] Barbados [ ] Mykonos [ ] (LTS only) Townvillas [ ] Cerulean Ph1 [ ] (TLTS only, validity date unknown)
- [ ] ★G4 domains: not received
- [ ] ★G5 privacy policy: not received; noticeVersion 2026-12-v1
- [x] Banned-word sweep 2026-12-12 (`npm run audit`) · [x] Dash audit 2026-12-12 · Placeholder sweep: remaining PH-01 to PH-07

## 7. Inquiry system verification
- Scenarios A to F (spec §15.2): not yet run (needs deployed preview hosts and D1).
- Preview deployment: lead API verified end to end on the workers.dev host (valid submission stored in D1 with site_id preview, invalid one rejected with field errors); the test row was deleted. Scenarios A to F still need two real hosts.
- Turnstile active: no (site key and secret pending) · WAF rate limit rule: not yet created.
- Test leads archived after launch: n/a.

## 8. Analytics
- GA4 property: not set (★C8). Events push to `dataLayer` only. GA4 and Pixel script loading and the cookie notice are open (M4).
- No PII sent: confirmed by design (`lib/analytics.ts` allows only whitelisted parameters).


> **CLIENT OVERRIDE 2026-12-14 (supersedes §0.3, §8.2, §8.4, §12.9 for the auto prompt on flagship project pages):** the prompt is now a required step. It opens 3 seconds after page load as a centered modal with no close button, no "Not now", no Esc and no backdrop dismiss, and the visitor must submit name and mobile to continue. Wording stays honest: it says why details are asked and that a specialist will contact them (`prompt.gate` copy, `PROMPT.required`, `noticeVersion` 2026-12-v2). Manual CTAs elsewhere remain dismissible. After submit the site greets the visitor by first name (`WelcomeStrip`), prefills their name, and offers "Clear my details". Once details are captured nothing on the site asks for them again: header and sticky CTAs, "Ask about" links, the visit band, home band and Contact form are replaced by personalised confirmations (`useCaptured`, `welcome` copy), and `openPrompt` is a no-op. The project pages use the earlier layout (no hero enquiry card, original amenities grid) at the client's request. Only first name and project are kept on the device, never the mobile number. Do not revert without asking the client. Open risks for the client: RA 10173 consent must be freely given and proportionate; Google may treat a full-page gate as an intrusive interstitial; expect lower conversion and higher bounce. The `auto_5s` trigger key is kept for data continuity though the delay is now 3s.

## 9. Known limitations and conflicts noted
- Spec v1 vs developer documents: resolved in spec v2, listed in `docs/source-notes.md` §3 (developer line, Isla, Clark time, Waterpark naming, lap pool).
- Spec gaps filled: project-level regulatory columns; `project_categories` table; amenity status may be NULL; banned word "sure" matched only in claim phrases; mobile scrim only on manually opened prompts.
- Design pass (2026-12-12): the client logo is now used, and the palette and type derive from it (deep teal #04473F, leaf green action #177A3E, Tenor Sans plus Hanken Grotesk). This supersedes the provisional spec §6 colors, the brass accents and the Fraunces and Manrope pair. Direction: conventional premium property site; see `PRODUCT.md` and `DESIGN.md`. Enquiry forms now also appear inline (home band, visit band, Contact) besides the prompt.
- Prompt state is per domain and per browser by design; a visitor may be asked on both sites.
- SEO mode: default A index, B canonical to A (★C9). Both site records use placeholder hosts in `migrations/0002_seed_reference.sql`.

## 10. Recommended next steps (plain language for the Sales Division)
- Send the Advertisement Approval numbers and the Cerulean license validity date: without them no home can be shown on the live sites.
- Turn on new-lead alerts after launch: the first reply within minutes matters more than any design choice.
- Confirm which photos are actual photos and which are renderings, and which Azure North amenities are open today.

- **Get a quote (2026-12-14):** every home card has a "Get a quote" button that opens `QuoteDialog` (`src/components/inquiry/QuoteDialog.tsx`, copy and contacts in `content.quote`). It lists the specialist contact channels supplied by the client (corrected set: Viber and WhatsApp on one number, call on another, Messenger, email, Facebook page; see `content.quote.specialists`), always shown, always closable, collects no data. The specialist is named generically until the client confirms a name and role. Contacts need Century approval (★C7, ★G1). The pop-up shows no prices.

- **Voice (2026-12-14):** site copy now speaks directly to the visitor ("we", "you", "talk to us"), not in corporate third person. The home hero headline "Find a place to call home." is fixed by the client and must not change. Facts, specs, travel times, attributions and legal text were not altered. The privacy line was reworded ("We'll use these details to reach you about {projectName} only."), so `noticeVersion` is now 2026-12-v3.

- **Azure North hero (2026-12-14):** `azn-hero` is now a client-supplied render (1672 x 941, encoded at quality 88), replacing the deck image. Source is not in the repo; the build reads it from `custom/azn-hero.webp` in the extraction folder, and `ONLY=azn-hero` rebuilds just this image. The client should supply a 3840 x 2160 master and a 4:5 phone crop for a sharper result; confirm the new render is an approved developer image (provenance of this file is unknown).

- **Chat widget and Shop image (2026-12-14):** a floating "Chat with us" button (`src/components/inquiry/ChatWidget.tsx`, copy in `content.chat`) opens a panel with Messenger, Viber, WhatsApp and the mobile number, read from `quote.specialists`. It collects nothing. It is hidden on project pages until the required sign-up step is done, and sits above the mobile sticky bar on the home page before sign-up. The Cerulean Shop pillar uses the aerial village render (`cer-aerial-village`), chosen by the client as a stopgap. The supplied material has no retail image (the Show Village renders are pools), so ask Century for Lifepark renders.

- **Scroll fix (2026-12-14):** the project section bar used `scrollIntoView` to centre its active chip, which also nudged the whole page back up (the page has scroll padding) each time the highlighted section changed. It now scrolls only its own chip row. Do not reintroduce `scrollIntoView` on anything inside the sticky nav.

- **Two domains and per-domain contacts (2026-12-14):** Website A is `cpwebsite1.altasme.com` (site_id `sales_division`) and Website B is `cpwebsite2.altasme.com` (site_id `sales_team`), both attached to the Worker as custom domains in `wrangler.jsonc` (the `altasme.com` zone is on the same Cloudflare account; `workers_dev` stays true so the old workers.dev preview still works). Hosts, SEO mode and per-site specialists live in the D1 `websites` table (`migrations/0003_site_hosts_and_contacts.sql`). The edge injects the site's record into each page (`cp-runtime`), and `src/lib/useSpecialists.ts` makes the Contact page, quote pop-up, chat widget and visit buttons show that site's contacts after the page loads (first render uses the build seed, Website A's list, so hydration matches). Website B uses the 0927-129-2706 (Viber, WhatsApp), 09241642386 (call), romeoreyes.century@gmail.com, and the 1N1JnSU25E Facebook and Messenger details; Website A keeps the original set. Change a site's contacts with an UPDATE on `websites.contact_json` until the admin Sites screen exists.
- **Both domains are set to `noindex` for now** (`seo_mode`), because the launch gates are open and the preview shows homes without approval numbers. Flip to the spec default (A `index`, B `canonical_to:sales_division`) with one UPDATE when the client approves launch. `altasme.com` has Cloudflare's managed robots.txt enabled, which prepends its own rules to ours.
- **Bot check is live on both domains:** a Turnstile widget (`century-sales-division`, domains cpwebsite1 and cpwebsite2) is configured. The public site key is in `.env.production`; the secret is the Worker secret `TURNSTILE_SECRET` (never in the repo). The workers.dev preview skips Turnstile (honeypot only, `ALLOW_UNVERIFIED_PREVIEW`). A bad token returns 400 on both domains. **Not verified:** a real lead submission on the custom domains, because the sandbox cannot reach Turnstile to get a valid token. Test one real submission on each domain in a normal browser, check the lead shows site `sales_division` or `sales_team` in D1, then archive the test lead. If the sign-up step fails on a domain, check the `TURNSTILE_SECRET` secret and the widget's domain list first.
- **Domain ownership (★G4):** these are Altaventures subdomains used for build and review. The spec requires the client's own domains at launch, so add them to `websites.hosts`, the Worker routes and the Turnstile widget, and re-run the checks.

- **Homes always shown (2026-12-14):** on the client's instruction the LTS/AA gate no longer hides homes (see the override note in `CLAUDE.md`). `VITE_PREVIEW_UNVERIFIED` is gone and `npm run build` equals `build:preview`. Registration lines render only for numbers on file (today: Mykonos Tower License to Sell No. 0001379; Cerulean target completion). The "See the homes" button no longer points at a missing section.

- **Townvillas image (2026-12-14):** no PDF has a Townvillas render, so the card cover (`azn-townvillas`) is a 1080 wide still from the developer Townvillas reel, cropped above its caption bar, and the reel poster is now the exterior title frame (it was a frame with the smiling couple). Ask Century for the original Townvillas render. `scripts/process-images.mjs` with `ONLY=` now also appends brand-new ids (before, a new id was silently dropped from `media.generated.json`).

- **Developer page used as a source (2026-12-14, at the client's request):** `century-properties.com/residences/azure-north`. Taken from it: six images (Townvillas render, Mykonos render, three tower and estate photos, a balcony pavilion photo), the **Clark International Airport time of 40 to 50 minutes** (this resolves the open question: the February 2025 flyer said 15 to 20; the developer's current page and travel list say 40 to 50), "Pre-selling" for the Townvillas, the Mykonos "intimate, low-density" line and the "first and only beachfront residential towers in Pampanga" line (both worded as the developer's own description). The page also confirms the estate is about 8 hectares. **Left out on purpose:** "award-winning" and the award image, "Remaining units are available at Barbados Tower" (availability), "Remarkable price" and the "Why Invest" block (banned investment wording), the four YouTube videos (one is from June 2024), and anything from the developer's other projects. **Not used yet:** the developer's "AZN Project Update as of September 2026" PDF (6 MB, hosted on their site); the site has no brochure download button yet, so adding it is a small feature if the client wants it.

- **Developer Cerulean page used as a source (2026-12-14, at the client's request):** `century-properties.com/residences/cerulean-residences`. Taken from it: higher resolution (2560 wide) exterior renders for The Marina, The Coral and The Isla, a sharper lap pool render (the old one was 612 pixels), a sharper landscaped park render, and the central amenity aerial. Facts on that page match ours for the Marina, the Coral, travel times, amenities and the four S's. **Conflict, kept ours:** the page still lists The Isla as 2 bedrooms plus a study, 88.07 sqm, lot 108 to 189 sqm (a copy of The Coral). We keep the July 2026 release (3 bedrooms, 90.65 sqm, lot 132 to 203 sqm), which is newer; tell the client their web page is out of date. **Left out on purpose:** the lifestyle photos of people (athletes, a meditating woman, children in the water; they look stock or AI-made), "lasting value and exceptional growth potential", the floor plan images (we already have separate floor plans from the deck), and its small unlabeled location map. **No retail image exists there either,** so the Shop card still needs Lifepark renders from Century.

- **Update to the Cerulean source note (2026-12-14, on the client's instruction):** the developer's people and lifestyle photos are now used: runner (Jogging track), gym, billiards hall, archery, pebble walk (Landscaped parks), wave pool, splash play and waterslides on the amenity cards, plus the yoga lawn, park and wave pool in the gallery. Several carry a small star mark in a corner (an image generator's watermark), which points to AI-made images, so they conflict with spec rule 12.8 (no fabricated imagery or people). Kept on the client's decision; the mark is not cropped out. The developer's location map is now the Cerulean map (road and area labels, numbered dots with no key on the image). A "Move up, live better." section shows the developer's four LIVE lines as attributed quotes (growth potential wording only as the developer's own words, per spec 7.3). Azure North's "Why Invest" block stays out because it leans on price talk.

- **Two doors intro (2026-12-15, client request):** home page only, about 1.7 seconds. White doors with the logo and a hairline seam open outward onto the two project photos while the headline rises. It plays once per browser session, is skipped by any tap, key press or scroll, and never plays with reduced motion, on project pages or without JavaScript. A tiny script in `index.html` decides before first paint; the overlay is prerendered but hidden by CSS (`html[data-intro]`), and ends on its own through a CSS animation even if the app fails to load. Files: `src/components/home/IntroDoors.tsx`, the "Two doors" block at the end of `src/index.css`, and the `intro-rise` and `intro-zoom` classes in `DiptychHero.tsx`. **Departs from spec 6.4 ("subtle and slow, nothing loops")** at the client's request; watch bounce rate and remove by deleting the `IntroDoors` line in `Home.tsx` and the head script.

- **Website 1 numbers corrected (2026-12-15, client):** Viber and WhatsApp are +63 977 483 0205; the Call channel is +63 951 160 9618. Applied in `seed.ts` and to D1 through migrations `0004` and `0005`. Website 2 is unchanged.
