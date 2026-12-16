# Next session: read this first

Working notes for the next build session, so it does not need the previous conversation. `CLAUDE.md` (spec v2) is the authority; `HANDOVER.md` is the client-facing status; `docs/source-notes.md` lists what came from which developer document. This file is the developer's working state. Last updated 2026-12-12.

## 1. Repo and git state (check first)

- Branch: `claude/modest-davinci-gti0hq` (develop and push only here; no PR unless the user asks).
- Pushed: spec commit plus `34238d8` (the whole build). Later commit adds the Cloudflare Worker deploy setup.
- **Everything else is uncommitted** (src, functions, migrations, scripts, public/images, docs, HANDOVER.md, CLAUDE.md v2 edits). The commit and push were blocked twice by the auto-mode safety check ("Sensitive Information Leakage"), most likely because `public/images/` (about 22 MB, 212 WebP files) and seed facts come from the developer's PDFs. The user must approve that push. Do not try to sneak it through in smaller steps or another tool.
- A stop hook asks to commit and push when there are uncommitted changes. That push needs the user's approval, see above.
- Commit trailer to use:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01CRydH8AoeQsd4Ebh9rh8ZY
  ```
  (Use whatever attribution the current session's system reminder gives, if it differs.) No model names in repo files, code comments, or PR text.

## 2. Hard rules that bite (from CLAUDE.md)

- **No em or en dashes anywhere** (copy, comments, docs). Write ranges as "3 to 5". Run `npm run audit` before committing. Gotcha: a unicode escape for the en dash, written inside a bash heredoc, came out as a literal dash; build such characters with `String.fromCharCode` instead.
- No hardcoded strings in components: all copy lives in `src/content/seed.ts` (`content` object) and is read through `src/content/getContent.ts`.
- Regulatory lines only via `src/lib/regulatory.ts`. A component with no LTS or AA number is not published.
- Never invent facts (prices, availability, statuses, travel times). Missing means hidden, placeholder (`PH-0x`), or "ask a specialist".
- No PII to analytics or logs. No brass accents any more (palette now follows the logo).
- Phase 2 items (SMS, email alerts, CRM, agent roles, payments, calculators) must not be built.

## 3. Stack as built

React 18, Vite 7, TypeScript, `vite-react-ssg` 0.9.3 (prerender), react-router-dom 6, Tailwind 4 (`@tailwindcss/vite`, tokens in `src/index.css`), `@fontsource-variable/fraunces` + `manrope`, `libphonenumber-js/min`, `lucide-react`, `sharp` (image script), Cloudflare Pages Functions + D1 (`wrangler.toml`, `database_id` is a placeholder).

Commands:
- `npm run dev`
- `npm run build`: production rules. All components are hidden, because no AA numbers exist yet.
- `npm run build:preview`: sets `VITE_PREVIEW_UNVERIFIED=1`, shows unverified components with a "Preview only" banner. Use this for visual work.
- `npm run typecheck`: covers both the app and `functions/`.
- `npm run audit`: dash plus banned-word sweep. Needs Node 22 (uses `--experimental-strip-types`).
- `npm run images`: needs `IMG_SRC=<folder of extracted PDF images>`.
- Screenshots: run `npx vite preview --port 4173`, then a Playwright script (Chromium is preinstalled; `require('playwright')`). An old script was at `/tmp/claude-0/s/510337351039/scratchpad/shoot.cjs` (it may be gone).

## 4. Where things are

- `src/content/seed.ts`: both projects with all facts plus the `content` object (all UI copy, prompt copy from spec §8.3). `types.ts` defines the shapes. `validate.ts` holds the banned words and publish checks. `getContent.ts` reads the seed only; the `published.json` snapshot from R2 is NOT implemented yet. `media.generated.json` is written by the image script.
- `src/config/inquiry.ts` (PROMPT constants, Phase 2 flags off), `flags.ts`, `sites.ts`.
- `src/lib/`: `site.ts` (cp-site meta and `runtimeConfig()`, which reads `<script id="cp-runtime">` injected by the middleware), `regulatory.ts`, `analytics.ts` (dataLayer only; no GA4 or Pixel script loader yet), `seo.tsx`, `inquiry/` (`InquiryContext.tsx` with `useAutoPrompt`, `storage.ts`, `attribution.ts`, `phone.ts`).
- `src/components/`:
  - `layout/` (Header, MobileMenu, Footer, ContactRows, Layout, SkipLinks, Logo)
  - `home/`
  - `project/` (Homes.tsx is the biggest: tabs, cards, compare table)
  - `inquiry/` (InquiryPrompt lazy-loads InquiryForm; Turnstile is inert without `VITE_TURNSTILE_SITE_KEY`)
  - `ui/`
- `src/pages/*`, `src/App.tsx` (routes include an explicit `404` route so `scripts/postbuild.mjs` can copy `dist/404.html`).
- `functions/_middleware.ts`: Host to site record (D1 `websites`), rewrites the cp-site meta, canonical and og:url; robots meta; per-host robots.txt and sitemap.xml; noindex and DENY headers on `/admin`.
- `functions/api/leads.ts`: spec §8.5. If `TURNSTILE_SECRET` is unset it returns 503, unless the host is unknown (preview) and `ALLOW_UNVERIFIED_PREVIEW=1`.
- `functions/lib/`: `env.ts`, `sites.ts`, `validate.ts`, `catalogue.ts` (slugs from D1, falling back to the seed).
- `migrations/0001_init.sql` (all spec §7.1 tables plus project-level regulatory columns, `prompt_variant`, and `project_categories`), `0002_seed_reference.sql` (categories, two site records with placeholder hosts).
- `public/_redirects` (301s from spec §4), `public/_headers` (CSP, HSTS, caching).
- `scripts/`:
  - `extract-images.sh <pdf-dir> <out>`
  - `image-manifest.mjs` (60 images: id, source page, category, alt)
  - `process-images.mjs`
  - `postbuild.mjs`
  - `audit-copy.mjs`

## 5. Source PDFs (not committed, too large)

Uploaded to `/root/.claude/uploads/24ac4cb0-3d4f-53f7-a254-372fece30f16/` (they may not survive a new container):
- Cerulean TLS Flyer (13 Jul 2026)
- AZN Mykonos FAQ (internal: never publish its content)
- AZN Single Flyer
- AZN Bi-fold Flyer
- AZN Sales Deck (Feb 2025, `5a44d30f-...`)

Cerulean TLS Deck (43 pages, 46 MB): `/mnt/user-data/uploads/30a7b094-4037-4c2e-9452-319bb590e0ad/TLS Deck - Cerulean Residences Pres UPDATED with ISLA (13July26 Release).pdf`.

Excluded on purpose (see `docs/source-notes.md` §2): images marked "Image created with A.I.", posed lifestyle shots, investment language, internal FAQ details, the developer's official domains and contacts.

## 6. Decisions already made (do not reopen)

- Spec gaps filled and logged in CLAUDE.md v2 and HANDOVER §9:
  - project-level LTS and AA columns (Cerulean components use `inherit_project`)
  - `project_categories` table
  - amenity status NULL means no chip
  - "sure" is banned only in claim phrases
  - the mobile scrim appears only on manually opened prompts (breakpoint 1024px)
  - prompt variant per project (Cerulean uses "visit")
- Source documents won over spec v1:
  - Azure North developer line is "Century Limitless Corp., a subsidiary of Century Properties Group"
  - Isla is 3BR, 90.65 sqm, lot 132 to 203, with carport (★C2 closed)
  - Clark is 15 to 20 minutes (flagged)
  - Waterpark and Playpark naming
  - lap pool ships with no chip
  - "Approximately 8 hectares" kept (7.8 appears only in the internal FAQ)
- Image categories (rendering vs actual photo) were set by eye; the client must confirm them.

## 7. Verified state

- Typecheck clean, `npm run audit` clean, both builds succeed.
- Playwright screenshots (desktop 1440, mobile 390) of home and both flagships show no console errors. The production build hides the homes, floor plans and registration entries gracefully.
- The main JS chunk is about 99 KB gzipped (budget 140 KB); InquiryForm is split into its own chunk.
- Functions are written and type-checked but NEVER run (no D1 created, no deploy, no test lead).

## 7b. Deployment (done 2026-12-12)

- Live preview: https://century-sales-division.vanamaranto1.workers.dev (host unknown to D1, so site_id is "preview" and robots is noindex). Cloudflare account id is in `wrangler.jsonc` context only via the injected token; D1 `century-sales`, KV `SITE_ASSETS` ids are in `wrangler.jsonc`.
- Redeploy: `export CLOUDFLARE_API_TOKEN=proxy-injected CLOUDFLARE_ACCOUNT_ID=<account id from the Cloudflare API: GET /accounts>` then `npm run deploy`. The sandbox proxy overrides the Authorization header, so `wrangler deploy` with native `assets` fails (asset upload needs its own JWT, 401). Site files are served from KV instead. Wrangler may hit a short rate limit (code 971): wait and retry.
- `worker/index.ts` mirrors `public/_headers` and `public/_redirects` by hand; keep them in sync.
- Deployed build is the PREVIEW build (shows unverified homes with a banner). Production rules hide all homes until AA numbers arrive.
- The leads endpoint accepts unverified submissions on this host (`ALLOW_UNVERIFIED_PREVIEW=1`, honeypot only, no rate limit). Remove before launch.

## 7c. Design pass (done 2026-12-12)

- Redesigned with the Impeccable workflow: logo palette, Tenor Sans plus Hanken Grotesk, no eyebrows, no big-number metrics, no brass, no glass, 8px radii, solid white header, inline enquiry forms (`InlineInquiry`), mobile sticky bar. Read `PRODUCT.md`, `DESIGN.md` and `.impeccable/surfaces/` before touching visuals.
- This replaces the old brass rule in section 2 and the provisional tokens in CLAUDE.md §6. Redeployed to the Worker.
- Preview server note: `vite preview` serves the home page for non-slash URLs like `/about`, which causes false hydration errors. Test with trailing slashes.
- Finish-review fixes applied: phone country select width, waterpark marked Upcoming, footer logo contrast, hero gradients, type-finder rail on mobile, floor plan links on home cards.
- Open for the client: Cerulean "two-car garage" (deck) versus "2 carports" (everywhere else).

- User preference (2026-12-12): the home hero is the ORIGINAL full-viewport diptych (headline over the seam, hover-widen panels, small uppercase hero eyebrows via `.hero-eyebrow`). Do not replace it with the white-band chooser. The rest of the redesign stands.

- Videos: `public/video/*.mp4` (compressed from the client zip), `HomeVideo` component, `tab.video` in the seed. The Worker serves `video/` with byte ranges (needed by Safari). See HANDOVER section 5 for the client questions.

- All image labels ("Artist's perspective" and "Actual photo") removed, along with `MediaLabel`, on the user's instruction (2026-12-14), overriding CLAUDE.md §6.4 and §12.4. Do not re-add without asking. Home hero copy was made more readable (stronger scrim, larger support text).

- The "Preview only" banner was removed on the user's instruction (2026-12-14). Preview deploys show unverified homes with no banner, so keep the workers.dev site noindex and private.


> **CLIENT OVERRIDE 2026-12-14 (supersedes §0.3, §8.2, §8.4, §12.9 for the auto prompt on flagship project pages):** the prompt is now a required step. It opens 3 seconds after page load as a centered modal with no close button, no "Not now", no Esc and no backdrop dismiss, and the visitor must submit name and mobile to continue. Wording stays honest: it says why details are asked and that a specialist will contact them (`prompt.gate` copy, `PROMPT.required`, `noticeVersion` 2026-12-v2). Manual CTAs elsewhere remain dismissible. After submit the site greets the visitor by first name (`WelcomeStrip`), prefills their name, and offers "Clear my details". Once details are captured nothing on the site asks for them again: header and sticky CTAs, "Ask about" links, the visit band, home band and Contact form are replaced by personalised confirmations (`useCaptured`, `welcome` copy), and `openPrompt` is a no-op. The project pages use the earlier layout (no hero enquiry card, original amenities grid) at the client's request. Only first name and project are kept on the device, never the mobile number. Do not revert without asking the client. Open risks for the client: RA 10173 consent must be freely given and proportionate; Google may treat a full-page gate as an intrusive interstitial; expect lower conversion and higher bounce. The `auto_5s` trigger key is kept for data continuity though the delay is now 3s.

## 8. Open work, in suggested order

1. Done: build committed and pushed. Keep committing as you go (push needs user approval when the safety check blocks it).
2. Small fix: in a production build the hero "See the homes" button points at a hidden section. Hide that button when the project has no published components.
3. PH-05: proper 1200 x 630 OG images (project crop plus name; home diptych).
4. M3 admin (`/admin`, lazy chunk, never imported by public code, with an ESLint `no-restricted-imports` rule):
   - WorkOS AuthKit with the `admin_users` allowlist, owner and editor roles
   - dashboard, leads table with filters, search, drawer, status history, CSV (BOM, Manila time, injection guard, audit log)
   - editors for projects, components, amenities and travel times; media library (Cloudinary signed uploads); content blocks; sites config
   - publish to R2 `published.json` plus the deploy hook; validator; preview; rollback
   - also wire `getContent.ts` to read the snapshot at build
5. A seed script that loads `seed.ts` into D1 tables.
6. M4: GA4 and Meta Pixel loader using `runtimeConfig()` IDs, loaded after interaction or idle; the cookie notice (copy already in seed) with Decline stored in localStorage; JSON-LD review.
7. M5 QA: scenarios A to F in spec §15.2 on two preview hosts; widths 320 to 1920; keyboard and screen reader; Lighthouse; publish validator tests; CSV injection test; rate limit.
8. Keep `HANDOVER.md` current; it is mandatory at the end.

## 9. Still blocked on the client

- ★G1 brand authorization
- ★G2 broker and PRC license
- ★G3 AA numbers for every component, plus the Cerulean TLS validity date (Mykonos has LTS 0001379; Cerulean has TLTS 116)
- ★G4 domains
- ★G5 privacy policy
- ★G6 logos and photo labelling
- ★G7 admin users
- ★C1 copy approval, ★C7 contacts, ★C8 analytics IDs, ★C9 SEO mode, and the other ★C items listed in HANDOVER §5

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

- **Social share images (2026-12-15):** `public/og/home.jpg` (the two projects side by side with "Find a place to call home."), `azure-north.jpg` and `cerulean-residences.jpg`, each 1200 x 630 with the logo, name and location. Built by `node scripts/make-og.mjs` (needs Playwright; the JPGs are committed, so a normal build does not). A light grain is laid over the photos to hide banding in the smooth skies of the source renders. `Seo` now takes an `image` path (default: the home one) and sets og and twitter image tags with size, type and alt; the edge middleware turns the path into an absolute URL on the host the crawler used (`meta[data-cp-ogimg]`). Closes PH-05. To refresh a crawler's cached preview, use Facebook's Sharing Debugger after any change.

- **Admin panel, step 1 (2026-12-15, client request):** live at `/admin` on both domains. Sign-in is a username and password stored in the Cloudflare database (no WorkOS, no Cloudinary, per the client). The main admin (username `admin`) is created by `scripts/admin-bootstrap.mjs` with a one-time password supplied through the `ADMIN_PASSWORD` environment variable and is forced to choose a new one at first sign-in. The password is never stored in the repo. Roles: main admin (everything) and site admins (one website each, with permissions the main admin ticks in Team). Built now: Overview, Leads (filters, notes, status, spreadsheet download, scoped to the admin's website on the server), Team (add, edit, turn off, reset password), Activity. Permission keys for `contacts.edit`, `content.edit`, `media.manage` and `publish` exist and show as "Coming soon". Next: per-site content editing (each site its own copy, main admin can copy a section across), image upload to Cloudflare R2, per-site publishing and rollback. This departs from the spec (WorkOS, owner and editor roles, per-domain content as Phase 2) on the client's instruction.

- **Website text editing (2026-12-15, client request):** admin screen "Website text" lets the main admin (either website, with a switcher and a "Copy to another website" button per page) and site admins with the content permission (their own website only) edit words page by page: Home, Azure North, Cerulean Residences, About, Contact, plus main-admin-only Welcome pop-up and Footer. The list of editable fields is one shared file, `src/content/editable.ts`. Edits live in D1 table `site_content` (one row per changed text and website; no row means original wording), go live on save with no publish step, and are injected per website by the edge as `<script id="cp-content">`; the page hydrates with the original text and swaps edits in once (`activateEdits`, keyed redraw in `Layout`) so there are no hydration errors. Saves are checked on the server: banned wording (with a plain reason), length, required `{projectName}` tokens, owner-only fields, site scope. Reset to original deletes the row. Images, contact details and per-site publishing are still to build. Departs from spec §9B.7/§9B.8 (draft and publish per block) on the client's instruction; saving is immediate.

- **Local testing by website:** `wrangler.localtest.jsonc` is `wrangler.jsonc` without the custom-domain routes. Run `npx wrangler dev -c wrangler.localtest.jsonc --local --persist-to <dir>` so that `localhost` and `127.0.0.1` can be mapped to the two websites in the local `websites.hosts` column; the normal config makes every local request look like Website 1.

- **Photos, contact details and per-site publishing (2026-12-15, client request, supersedes the "goes live on save" note above):** text edits and photo swaps are now saved as a draft per website (`site_content_draft`) and go live only when someone with the publish permission presses Publish (`site_content` is the live table). Every publish writes a version (`site_versions`, last 30 kept); "Go back to this" restores a version or the original wording and is refused while drafts are waiting. Signed-in admins can preview drafts on the real page with `?cp-preview=1` (edge checks the admin cookie and the website scope; the page shows a small "Previewing" pill). Copy-to-another-website now lands in the other website's drafts. Photos: admins pick a JPG, PNG or WebP, the browser makes 480, 768, 1200 and 1920 wide WebP copies, the API stores them in the R2 bucket `century-media` (binding `MEDIA`, served at `/media/u-<id>-<width>.webp`, immutable) and records alt text in `site_media`; replaceable slots are listed in `src/content/editable.ts` (`EDITABLE_IMAGES`: development hero, home photo, thumbnail, each home's cover, location map, About banner, Contact photo). Contact details are edited per website in the admin (stored in `websites.contact_json`, live within about a minute; phone numbers are normalised, a Messenger value is stored as the page name from the m.me link). Not built: replacing amenity photos and per-site SEO titles. Website 2 is still `canonical_to` Website 1 for search; revisit when its content differs.
- **Gallery management (2026-12-15, client request):** admins with the photos permission add, remove and reorder each development's gallery per website (admin screen "Gallery", drag and drop plus move buttons). The order is one draft value per development at path `p.<slug>.galleryMediaIds` (a JSON list of photo ids as text), so it publishes, versions and restores like any other change; `getContent.applyOverrides` swaps it onto `PublicProject.galleryMediaIds`. The server accepts only the original photos of that development in a gallery type (aerial, exteriors, interiors, actual photos, amenities, masterplan) or photos uploaded for that website, no duplicates, at most 60. New uploads carry a type (`site_media.category`, migration 0009) so the public gallery's filter buttons group them. The Publish screen describes gallery changes in sentences (photos added or removed, new order). The public gallery still hides itself below 3 photos (PH-01). "Copy page to another website" does not copy galleries, because uploaded photos belong to one website. Fixes made on the way: Cerulean's original gallery listed `cer-park` twice (second copy removed), and the admin pages now allow `blob:` images in their security header so the photo preview shows when choosing a file (this also fixes the preview in the Photos screen); the admin HTML is now genuinely `no-store`. Not built: replacing amenity photos and per-site SEO titles.

- **One-click save and publish, photo limits (2026-12-15, client request):** on Website text, Photos and Gallery, people with the publish permission no longer save and then publish in two places. Website text has one "Save and publish" button; the Photos dialog button reads "Use and publish"; each Gallery card shows "Publish changes" once it has waiting edits (gallery edits such as moving or removing a photo still save as they are made, because they come in small steps). Publishing from these screens sends only the changes just made (`POST /content/publish` accepts optional `paths`), so other people's waiting drafts are left alone. Site admins without the publish permission still see "Save changes" and are told the main admin will publish. The Publish page publishes in one click with no confirmation (going back to an earlier version and discarding still ask). Photo uploads are limited to 5 MB per chosen file, checked in the browser (`MAX_PHOTO_MB` in `src/admin/imageTools.ts`); the server separately caps what is stored at 4 MB per size and 12 MB in total. The Gallery upload dialog states the recommended size (1920 by 1280 pixels, at least 1200 across) and shape (landscape 3:2), and gives plain feedback on the chosen photo (`galleryFit`); other shapes still show in full.

- **Delete accounts and leads, required email, pop-up redesign (2026-12-15, client request):** (1) The main admin can delete a site admin from Team, Manage, "Delete account" (`DELETE /api/admin/users/<id>`); sessions end at once, the main admin and the signed-in account can never be deleted, and anything the person published stays. "Turn off" remains the reversible option. (2) Only the main admin can delete leads: tick leads in the list and "Delete selected", or "Delete lead" in a lead's panel (`POST /api/admin/leads/delete`, up to 100 at a time, owner role checked on the server whatever permissions anyone else holds). Both ask the main admin to type "delete" first, remove the lead's status history too, and write an Activity entry that holds only the reference numbers and counts, never names or numbers. The leads list now reloads after a change in the panel (it did not before). (3) Email is mandatory in the required 3-second pop-up: the form, the copy (`prompt.gate`, `errors.emailRequired`) and the server (`/api/leads` returns `errors.email = "required"` when `trigger = auto_5s` has no email; other forms stay optional). `noticeVersion` is unchanged because the privacy line is unchanged. (4) The required pop-up is now photo-led: on tablets and desktops the project's hero photo, location, tagline and a short "when we reach out, we can share" list (`prompt.gate.perks`) sit beside the form; on phones a short photo strip sits above it. The visitor's first name is shown neatly in the success message (`tidyName`). The phone country selector now sits beside the number from 380 pixels wide.

- **Lead counter (2026-12-15):** a new lead counts as "waiting" until someone opens it (or works it). Opening sets `leads.opened_at` (migration 0010) and the sidebar counter updates straight away through a `cp-leads-changed` event, with no refresh. The counter is leads with status New and no `opened_at`.

- **Meet our sales team (2026-12-15, client):** About page section between the developments and the steps, with the client-supplied team photo (`team-photo`, 1200 x 630, source ToWebP_4 upload) and the client's copy tightened into the site voice with the em dash removed. Text and photo are editable in the admin (Website text, About, "Meet the team"; Photos, "Sales team photo"). Open points for the client: the copy claims accredited professionals and years of experience (tie to the broker and PRC details, ★G2), mentions helping with financing options, and the photo has a faint cut-off caption at its right edge and a thin lighter strip along its bottom edge, so a clean original would help.

- **About: "Who you're talking to" removed (2026-12-15, client):** the seller identity block and its "licensed broker details are being finalized" line are gone from the About page, along with its content keys and admin group. The spec (§9.7, §12.2, ★G2) still expects the seller identity and the "operated by" line; the footer compliance block is unchanged. Re-add the broker name and PRC license somewhere visible once ★G2 closes.

- **Team photo per website (2026-12-15, client):** Website 1 keeps the first team photo (`team-photo`). Website 2 uses its own (`team-photo-2`, 1920 x 1080, ToWebP_9 upload), set as a live per-site photo edit on `c.about.teamPhotoMediaId` plus a version entry "1 change on About (team photo)" in D1. In the admin, Photos shows it as "Changed" for Website 2 and original for Website 1, and Restore original returns Website 2 to the Website 1 photo. The team image follows each photo's own shape, so nothing is cropped. Known limit: because pages are shared HTML, Website 2 briefly shows the first photo before its own appears.

- **Team photo update (2026-12-16, client):** Website 2 now uses `team-photo-3` (1581 x 629, ToWebP_10 upload, one row of seven people), set as its per-site photo with a new version entry. `team-photo-2` stays in the repo so older versions still restore. The team photo moved from a full-width banner to the right column under the text (about 640 px wide on desktop) because Website 1's 1200 px photo looked soft and oversized when stretched to the full page width. Both photos are low-resolution phone-quality sources; request 2400 px originals from Century for the sharpest result.

- **Admin text editor now covers the whole site (2026-12-16, client: "sync the admin panel"):** about 550 pieces of text are editable, up from about 60. Per development: top of page, development facts, overview, at a glance, campaign section and developer lines, lifestyle pillars, the homes (tabs, each home's description and features, and its facts and specs), amenities and the amenity list, featured amenity, architecture, interiors, location, travel times and the visit section. Site-wide ("Menus and labels"): menu, home buttons, developments page, page not found, welcome after sign-up, chat button, "Get a quote" pop-up, labels on development pages and the brand name. Also "Sign-up pop-up" (all forms and messages), "Privacy and Terms" and the footer. Facts, specs, status labels, disclaimers, travel times, consent and legal wording are main-admin only. Sections fold away and show an item count. Deliberately not editable: the privacy line (it must change together with the notice version), search-result titles (not built per website), contact channels (Contact details screen), regulatory numbers, picture names and codes. Everything is checked on save for banned wording and for the placeholders (such as the visitor's first name) that must stay.

- **New tag on leads (2026-12-16, client):** leads nobody has opened yet show a green NEW tag, a bold name and a light green row in the Leads list (desktop and phone). A "Show new leads only" button above the search filters to them and shows how many are waiting; it matches the counter in the menu. Opening a lead clears its tag and lowers both numbers straight away. The list also returns `opened_at`, and `unopened=1` filters by it (a lead is waiting when its status is New and `opened_at` is empty). The Status column still says New until the lead is marked Contacted, so the tag means "not opened" and the status means "not yet worked".

- **First-time password change fixed (2026-12-16, client report):** the server refused any new password that contained the username (for example "Maria2026xyz" for the username maria) but answered with the generic "10 characters, letters and a number" message, so people who had met every rule could not tell why it failed. Now: the checklist shows "Doesn't contain your username" and "Different from the current password" live, each failure has its own plain message (`password_has_username`, `same_password`, `password_too_long`, a wrong temporary password), and pasted passwords with stray spaces at either end are accepted at sign-in and in the change form. Live state checked read-only: the main admin has already chosen a password; site admins romeo and aira still have their temporary passwords and will see the forced change screen.

- **Email alerts for every new lead (2026-12-16, client request; supersedes the Phase 2 `LEAD_ALERTS = "off"` seam for email only):** each saved lead sends one branded email through Resend to every email address listed in the Contact details of the website the lead came in on (Website 1 leads go to Website 1's support addresses, Website 2 leads to Website 2's; editing the address in the admin changes who is alerted, no code). Sent in the background after the lead is saved, so a mail problem never affects the visitor or the lead. The mail holds name, mobile, optional email, development and home, how they reached out, time in Manila, a repeat-caller note, Call / WhatsApp / Email buttons and an Open this inquiry button. Each outcome is kept in `lead_alerts` (recipients and a short reason code only, no visitor details) and shown in the lead panel as "Email alert to your team". Secrets and settings (names only): Worker secret `RESEND_API_KEY`; optional plain variable `LEAD_ALERT_FROM`. SMS, agent routing and CRM stay Phase 2.
  Files: `functions/lib/leadAlert.ts` (recipients, send, retry, record), `functions/lib/leadEmail.ts` (the branded email), `functions/api/leads.ts` (calls it with `ctx.waitUntil`), migration `0011_lead_alerts.sql` (applied), `public/brand/email-logo.png`. Tested: handler records the outcome; a labelled test sent through the real Resend API to Resend's no-delivery inbox was accepted; an unverified sender is recorded as `domain_not_verified`. **Open:** one real test lead per website to confirm arrival.

- **Main domains (2026-12-16, client):** Website 1 is `theurbannestcollective.com` and Website 2 is `rcrealtyconnect.com` (both active zones on the Cloudflare account). Each also answers on its `www.` address, which redirects (301) to the main address, and the earlier `cpwebsite1.altasme.com` and `cpwebsite2.altasme.com` addresses keep working as extra addresses of the same sites. Site records changed by migration `0012_main_domains.sql`; Worker custom domains in `wrangler.jsonc`; the Turnstile widget `century-sales-division` allows all six hostnames. Both sites are still noindex (`seo_mode`) until the launch gates close. The canonical address, share links and the Open this inquiry link in alert emails use the main address.

- **Lead email senders (2026-12-16):** Resend has both domains set up. Website 1 alerts are sent from `new-lead@theurbannestcollective.com` and Website 2 alerts from `new-lead@rcrealtyconnect.com`, chosen automatically from each site's main domain (`senderFor` in `functions/lib/leadAlert.ts`). `LEAD_ALERT_FROM` overrides it if ever set; the old altasme.com preview addresses fall back to Resend's shared sender. Tested through the real Resend API to its no-delivery inbox from both senders (accepted). Still to confirm: one real test lead on each website arrives in that website's mailbox.

- **Old preview addresses retired (2026-12-16, client):** `cpwebsite1.altasme.com` and `cpwebsite2.altasme.com` are gone: removed from the sites' hosts (migration `0013_retire_preview_addresses.sql`), from the Worker routes in `wrangler.jsonc`, from the Turnstile widget, and their DNS entries no longer exist. Only `theurbannestcollective.com` (Website 1), `rcrealtyconnect.com` (Website 2) and their `www.` redirects remain; any earlier mention of cpwebsite addresses in these notes is historical. Admin sign-in is now on the two main domains only.

- **Indexing on for both websites (2026-12-16, client):** `seo_mode` is `index` for Website 1 (theurbannestcollective.com) and Website 2 (rcrealtyconnect.com), migration `0014_indexing_on.sql`. Each site is its own canonical address, has its own `robots.txt` and `sitemap.xml`, and the admin and API stay noindex. The two sites carry the same pages and homes, so search engines may treat one as a duplicate of the other; if that happens, the switch is `canonical_to:sales_division` for Website 2 in a one-line migration (spec section 13.3 default). The workers.dev preview address stays noindex. Launch gates G1 to G7 are still open, which the client has accepted by asking for indexing.

- **Launch gate decisions (2026-12-16, Altaventures):** ★G1 (written brand authorization from Century Properties Group) is the client's responsibility, not the builder's, and no longer blocks the build. ★G5: the Privacy Policy is marked approved, so its draft notice (PH-04) no longer shows on the Privacy page (the Terms page keeps it). Four lines of the policy were corrected at the same time so they match what the site does: the email address is required on the development page sign-up (optional on other forms); the email service that delivers new-inquiry alerts is named among the providers; the privacy contact line now points to the Contact page; and retention says details are kept as long as needed to respond until a fixed period is published. Still open for the client: a named privacy contact (DPO or role) and a fixed retention period (★C13), and the broker details (★G2).

- **Lead email redesigned (2026-12-16, client):** a project photo banner (`public/brand/email-azure-north.jpg`, `email-cerulean.jpg`, or `email-both.jpg` for general inquiries; JPEG because WebP is not supported by every mail app), a dark green panel with the visitor's name, the mobile number as the main action with Call now, WhatsApp and Email buttons, a two column details grid that stacks on phones, an amber repeat-caller note, a reply hint (replies go to the visitor when they gave an email) and a dark green footer. Names typed in all capitals or all lowercase are shown tidily. No Viber button on purpose: mail apps such as Gmail block `viber://` links. Built in `functions/lib/leadEmail.ts`; checked in rendered previews at desktop and phone width, and accepted by Resend. Not yet seen in a real inbox or in Outlook.

- **Request a site visit (2026-12-16, client):** each home card has two buttons, Get a quote and Request a site visit. Both open the same contact pop-up (`QuoteDialog`); the site visit mode changes the heading, text, note, the WhatsApp message and the email subject (all editable in the admin under Menus and labels, "Get a quote and site visit pop-up"). The quote wording that used to sit in code is now content as well. Both CTAs show to everyone, including visitors who already gave their details, and collect nothing. The wording promises no time or place for a visit (★C12 stays open); analytics `quote_open` and `quote_contact` carry `mode` (quote or visit).

- **Account screen (2026-12-16, client):** a main-admin-only Account tab under Manage shows the two domains (read live from the site records), the next renewal (December 16, 2027, 3,300 pesos) and three add-on services with Upgrade buttons: Automated email notifications (active, limited to 100 notifications daily, with how many were sent today), SMS integration (inactive, 2,000 pesos one-time fee per sender name, from 0.50 pesos per SMS) and Business webmail (inactive, 1,500 pesos per year per domain plus 300 per email account). Upgrade opens a pop-up with the WhatsApp / Viber number +63 921 283 6683 (open WhatsApp with a prefilled message, open Viber, copy the number). The plan details live in `functions/lib/account.ts` and are served by the owner-only `/api/admin/account`; change them there. Note: the 100 per day limit is shown but not enforced in code, so alerts keep sending past 100 until a cap is built.

- **Fresh handover (2026-12-16, client):** all lead data was cleared from the live database (6 leads, their status history and email-alert records), and the lead counter was reset so the first real lead is `CPL-000001`. Nothing else was touched: the 3 admin accounts, both website records, all website text and photo edits and the publish history are intact. The main admin password was reset again (temporary password given once in chat, never stored). The site admins `romeo` and `aira` were not reset.
