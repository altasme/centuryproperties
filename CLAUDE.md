# CLAUDE.md: Century Properties Sales Division (Dual-Domain Real Estate Platform)

> Build spec. **Single source of instruction for this build.** When this file and any earlier doc conflict (including "CENTURY PROPERTIES, SALES DIVISION: Full Website & Shared Admin System Build Specification"), **this file wins**: note the conflict in `HANDOVER.md` §9, proceed.
> **Client:** Century Properties, Sales Division · **Builder:** Altaventures Business Development Services · **Package:** Vista (two independent websites, one shared system)
> **One line:** Two premium, independently branded entry points (Website A and Website B) to one shared platform that showcases two flagship developments, Azure North and Cerulean Residences, each with its own immersive landing page, and turns interested visitors into well-attributed inquiries through a quiet, helpful prompt rather than a sales pop-up.
> **Scope: Phase 1 = the full Vista scope (public sites, shared backend, admin, centralized leads).** Lead routing, notifications, CRM, and agent accounts are Phase 2: spec reserved in §16, seams reserved as constants in §16.1. Do not build them in Phase 1.

**v2 · 2026-12-12**: Seed corrected from the developer documents supplied 2026-12-12 (Cerulean TLS deck and flyer, 13 July 2026; AZN Mykonos and Waterpark launch deck and flyers, February 2025; see `docs/source-notes.md`). Isla specs updated and ★C2 closed; Mykonos sizes, LTS and completion added (★C4 partly closed); Azure North developer line, Clark travel time, and Waterpark naming follow the source; project-level regulatory fields and `project_categories` added to the schema; amenity status may be NULL (no chip); prompt variant set per project; scrim only on manually opened mobile prompts; "sure" blocked only in claim phrases.

**v1 · 2026-12-12**: Initial locked spec, converted from the Altaventures draft "Full Website & Shared Admin System Build Specification". Restructured around two flagship projects on the homepage, each with its own landing page, and a redesigned 5-second inquiry prompt. Every change from that draft, and why, is logged in Appendix C. _(Bump + changelog line on every revision.)_


> **CLIENT OVERRIDE 2026-12-14 (supersedes §0.3, §8.2, §8.4, §12.9 for the auto prompt on flagship project pages):** the prompt is now a required step. It opens 3 seconds after page load as a centered modal with no close button, no "Not now", no Esc and no backdrop dismiss, and the visitor must submit name, mobile and email to continue (email made mandatory 2026-12-15; the server refuses a required pop-up submission without one, while the other forms keep it optional). Wording stays honest: it says why details are asked and that a specialist will contact them (`prompt.gate` copy, `PROMPT.required`, `noticeVersion` 2026-12-v2). Manual CTAs elsewhere remain dismissible. After submit the site greets the visitor by first name (`WelcomeStrip`), prefills their name, and offers "Clear my details". Once details are captured nothing on the site asks for them again: header and sticky CTAs, "Ask about" links, the visit band, home band and Contact form are replaced by personalised confirmations (`useCaptured`, `welcome` copy), and `openPrompt` is a no-op. The project pages use the earlier layout (no hero enquiry card, original amenities grid) at the client's request. Only first name and project are kept on the device, never the mobile number. Do not revert without asking the client. Open risks for the client: RA 10173 consent must be freely given and proportionate; Google may treat a full-page gate as an intrusive interstitial; expect lower conversion and higher bounce. The `auto_5s` trigger key is kept for data continuity though the delay is now 3s.

> **CLIENT OVERRIDE 2026-12-14 (supersedes §0.5, §12.1 and the LTS/AA publish validator for homes):** the client does not want homes withheld for missing License to Sell or Advertisement Approval numbers. Every published home shows in every build, the "preview only" marker and the "registration details pending" line are gone, and a registration line renders only for numbers that are actually on file (`lib/regulatory.ts`). Never invent or guess a number. Do not revert without asking the client. Open risk for the client: DHSUD guidance expects the License to Sell and Advertisement Approval numbers on project advertising (RA 9646, PD 957); ★G3 stays open.

> **CLIENT OVERRIDE 2026-12-15 (supersedes §3 Auth and Media, §9B.1 roles and the Phase 2 note on per-domain content):** the admin runs entirely on Cloudflare. Sign-in is username and password held in D1 (no WorkOS), images will live in Cloudflare R2 (no Cloudinary). Roles are one main admin and any number of site admins, each tied to one website with permissions the main admin sets in Team. Site admins edit text and images only for their own domain and see only that domain's leads. Admin screens use plain language, no technical terms. Edits are saved as drafts per website and published by a person with the publish permission; every publish is a restorable version; uploaded photos are stored in R2 (`century-media`). Each website's gallery (which photos, in what order) is editable the same way.

> **Email alerts for every new lead (2026-12-16, client request; supersedes the Phase 2 `LEAD_ALERTS = "off"` seam for email only):** each saved lead sends one branded email through Resend to every email address listed in the Contact details of the website the lead came in on (Website 1 leads go to Website 1's support addresses, Website 2 leads to Website 2's; editing the address in the admin changes who is alerted, no code). Sent in the background after the lead is saved, so a mail problem never affects the visitor or the lead. The mail holds name, mobile, optional email, development and home, how they reached out, time in Manila, a repeat-caller note, Call / WhatsApp / Email buttons and an Open this inquiry button. Each outcome is kept in `lead_alerts` (recipients and a short reason code only, no visitor details) and shown in the lead panel as "Email alert to your team". Secrets and settings (names only): Worker secret `RESEND_API_KEY`; optional plain variable `LEAD_ALERT_FROM`. SMS, agent routing and CRM stay Phase 2.

> **Team member skip and Preview as a visitor (2026-12-16, client request; an exception to the required sign-up pop-up):** while an admin is signed in, the browser is marked as a team member (`century_team_member`, renewed every 5 minutes while the admin app is open, lapses 8 hours after the last activity, cleared on sign out), and the required auto pop-up on development pages skips it, so no test lead is created and no alert email is sent. The admin sidebar has a Preview as a visitor switch (`century_preview_as_visitor`) that turns the pop-up back on for that browser, with a hint that anything submitted is a real lead. It is a per-browser convenience, not security: anyone could set the marker themselves, which only hides the pop-up for them. Manual forms and buttons still work for team members. Code: `src/lib/inquiry/team.ts`.

---

## 0. Prime directives

1. **One application, one database, two domains.** Website A and Website B are the same build served on two hostnames. The site is resolved from the request `Host` header at the edge, never from anything the browser sends. Never fork the codebase, never create a second database, never create a second admin (§3, §8.6).
2. **Two flagship projects lead the experience.** The homepage features exactly the projects flagged `is_flagship` (launch: Azure North and Cerulean Residences). Each flagship has its own landing page. Residential components (towers, mid-rise, townvillas, house models) live inside their parent landing page, not as competing pages (§4, §9).
3. **The inquiry prompt is a courtesy, not a trap.** It appears after 5 seconds of visible time on a project landing page, never steals focus, never blocks the page, never gates content, and says plainly that a person will get in touch. Soft tone is required; disguising the purpose is prohibited (§8).
4. **Never hardcode content in components.** All copy, project data, amenities, regulatory numbers, and SEO strings come from the content layer (`getContent.ts`), seeded from `src/content/seed.ts` and managed in the admin panel (§7).
5. **This is a regulated advertising surface.** Every published project or component shows its DHSUD License to Sell (LTS) number and Advertisement Approval (AA) number. A component with either number missing cannot be published; the admin publish validator enforces it (§12, ★G3).
6. **Launch integrity is a hard constraint (§12).** No invented prices, availability, inventory counts, financing terms, completion dates, travel times, amenity statuses, yields, or appreciation claims. Unverified items stay unpublished or become an "ask a specialist" prompt. Never a plausible fake.
7. **Lead data is personal data under RA 10173.** Collected only through `/api/leads`, readable only by authenticated admins, never exposed to the public bundle, never sent to analytics tools (§8.5, §11, §12).
8. **`HANDOVER.md` is mandatory (§18 + Appendix A).** The build is not done without it.
9. **No em dashes or en dashes** anywhere in copy, code comments, or documentation produced for this build. Ranges are written "3 to 5". Brand names containing a dash in source material are rewritten with a comma or colon ("Century Properties, Sales Division").

**Priority order when trade-offs arise:** 1 regulatory accuracy and launch integrity, 2 lead data security, 3 visual quality of the two flagship experiences, 4 inquiry rate on project pages, 5 mobile speed, 6 admin convenience, 7 Phase 2 readiness.

---

## 1. Scope: in-bounds now vs deferred

**Why this build includes a backend in Phase 1 (house-rule exception, logged):** Altaventures' default puts forms, databases, and CMS in Phase 2. The client contracted the Vista package, whose deliverable is the shared backend, centralized lead management, and admin panel. Phase 1 therefore covers the full draft scope; Phase 2 is the "Future-Ready Enhancements" list from the draft (§20 of the draft).

| | **Phase 1: VISTA, BUILD NOW** | **Phase 2: DO NOT BUILD** |
|---|---|---|
| Public sites | Website A + Website B on one Cloudflare Pages project, host-aware | Per-domain content variants (only if SEO strategy requires, §13.3) |
| Pages | Home, two flagship landing pages, Projects index, About, Contact, Privacy, Terms, 404 | Component detail sub-pages (data model ready, `has_detail_page` off) |
| Inquiries | 5-second inquiry prompt + manual inquiry CTAs, saved to D1 with full attribution | Email/SMS alerts, auto-assignment, CRM sync, Messenger |
| Admin | WorkOS AuthKit login, dashboard, projects, components, amenities, media, content, leads, CSV export, site config | Agent accounts, agent dashboards, lead ownership, activity timelines beyond status history |
| Analytics | GA4 (one property, one data stream per domain), optional Meta Pixel | Campaign performance reports, advanced analytics |
| Commerce | None | None (reservations, payments, calculators excluded entirely) |

**Hard rule for the build assistant:** if you are about to write SMS, email sending, an agent role, a CRM webhook, a payment flow, a mortgage calculator, a reservation form, a live inventory fetch, or a visitor account system: stop. It is Phase 2 or out of scope entirely. Flag and defer.

---

## 2. Blocking inputs

Split into **hard launch gates** (cannot ship as fakes) and **content blockers** (ship as hidden section, labeled placeholder, or "ask a specialist" prompt).

### Hard launch gates

| # | Item | Why it blocks | Needed from client |
|---|---|---|---|
| ★G1 | **Written authorization from Century Properties Group** to operate both domains under the Century Properties name, logo, and project assets | Two independent domains carrying a developer's brand, run by a sales unit, can read as the official corporate site. Without written authority this is a trademark and misrepresentation exposure for the client and for Altaventures as builder | Letter or email from CPG corporate marketing or brand team approving: both domain names, use of logo and project assets, and the "operated by" footer line (§9.9). Domain names must not imply they are the corporate site (avoid `centuryproperties.ph`-style names) |
| ★G2 | **Seller identity for the footer and Contact page**: supervising licensed real estate broker (name, PRC license number), and confirmation that the Sales Division is authorized by the developer to market these projects | RA 9646 (RESA) makes advertising real estate without PRC license or accreditation an offense; salespersons must work under a licensed broker. Buyers increasingly verify sellers against the DHSUD and PRC lists | Broker name, PRC license no. and validity; Sales Division accreditation reference with Century; exact display wording approved |
| ★G3 | **DHSUD LTS and Advertisement Approval numbers per published project and component** | DHSUD guidance requires project advertisements to show the project, location, LTS number, and advertisement approval information; advertising is allowed only after the LTS and ad approval are issued | For each of: Resort Residences (Monaco, Bali, Barbados), Mykonos Tower, Azure North Townvillas, Cerulean Residences Phase 1: LTS number, LTS type (regular, temporary), validity or expiry date, AA number. Cerulean's draft entry is a **Temporary LS (Region 4A TLTS 116)**; a TLS has a limited validity period, so its expiry date is required and the admin warns 30 days before it |
| ★G4 | Domain A and Domain B names, registrant confirmation, DNS access | Nothing deploys without them | Both domains, who owns them (registrant must be the client, not Altaventures), DNS admin contact |
| ★G5 | **Approved Privacy Policy, privacy contact (DPO or role), and confirmed lead use** | The prompt's privacy line says how details will be used (§8.3). That sentence must be true | Approved policy text (Appendix B.2 outline provided); DPO name or role + email; confirmation that leads are used only to respond about the project inquired, or the wider use they want disclosed |
| ★G6 | Official Century Properties logo (vector) and, per flagship, a hero image plus at least 6 approved gallery images | A premium real estate site cannot launch on placeholders in the hero; palette tokens (§6) are extracted from the logo | Logo files; project logos; hero and gallery images with usage rights; labels for which images are renderings vs actual photos |
| ★G7 | Admin user list | No admin access without it | Name + email of each admin, who is `owner` (§9B.1) |

**Why ★G3 is per component, not per project:** Azure North's components are at different stages (two completed towers, one in turnover, one pre-selling mid-rise, a limited townvilla collection). Each may sit under its own LTS. The data model (§7) attaches regulatory numbers to each component, so one missing number hides only that component.

### Content blockers (ship as hidden, placeholder, or prompt)

| # | Item | Behavior until resolved |
|---|---|---|
| ★C1 | Approved corporate copy: Sales Division intro, "Why Century Properties" facts, About Us | Draft copy from §9 ships to preview only; "Why Century" proof points hidden until each fact is approved (no "four decades" line until confirmed for this surface) |
| ★C2 | ~~Cerulean house model discrepancies~~ **Closed in v2** by the 13 July 2026 release: The Isla is 3 bedrooms, 90.65 sqm, lot 132 to 203 sqm, with carport | Renders as supplied. Coral and Isla now differ; no qualifying note needed |
| ★C3 | Azure North Waterplay Park status | Renders with "Upcoming" status chip (`availability_status = 'upcoming'`) |
| ★C4 | Mykonos Tower floor plans for every unit variant (sizes and typical plans now supplied: Studio 26.34 to 28.15 sqm, 1BR 44.33 sqm) | Sizes and the two typical plans shown with the typical-plan disclaimer; other variants via PH-03 |
| ★C5 | Floor plan images per component, with developer disclaimers | PH-03 prompt in the floor plan slot |
| ★C6 | Brochures (PDF) | Download buttons hidden |
| ★C7 | Contact numbers, email, office address, office hours, social links per site (A and B may differ) | Contact page shows the inquiry CTA only; footer contact rows hidden |
| ★C8 | Analytics IDs: GA4 property + two web data streams; Meta Pixel (optional) | Events push to `dataLayer` only (§11) |
| ★C9 | SEO mode decision (§13.3) | Default: Website A indexable, Website B canonical to A |
| ★C10 | Brand guidelines, fonts, official colors | Provisional tokens (§6), replaced from logo extraction on ★G6 |
| ★C11 | Response-time promise for inquiries ("within 24 hours" etc.) | Prompt success message makes no time promise |
| ★C12 | Showroom / site visit availability per project | Prompt uses the "details" copy variant, not the "visit" variant (§8.3) |
| ★C13 | Lead retention period | Default proposal (archive after 12 months, delete after 24) shown in admin as **draft policy**; no automatic deletion runs until approved |
| ★C14 | Project videos, aerial photos, masterplans, location map image | Sections render without them; no stock or AI imagery |
| ★C15 | Published travel-time list re-confirmation (Azure North, Cerulean) | Renders as supplied with "developer-published estimate" label |

### 2.1 Placeholder Registry

Every placeholder is a `Placeholder` component instance keyed by ID, so one grep (`PH-`) finds all of them before launch.

| ID | Location | Renders as | Closed by |
|---|---|---|---|
| PH-01 | Gallery slots with fewer than 6 approved images | Gallery shows only real images; if fewer than 3, section hidden | ★G6 / ★C14 |
| PH-02 | "Why Century Properties" proof points | Section hidden entirely | ★C1 |
| PH-03 | Floor plan slot per component | Card: "Current floor plans are shared by our specialists, as layouts are updated per release." + "Ask for floor plans" (opens prompt, `trigger = cta_floorplan`) | ★C4 / ★C5 |
| PH-04 | Privacy page and Terms page | Banner "Draft, pending approval by Century Properties Sales Division" | ★G5 |
| PH-05 | OG share images | Project hero image cropped 1200 x 630 with project name; homepage uses diptych of both heroes | ★G6 |
| PH-06 | Location map | Text location block with "Open in Google Maps" link to the official address string only (no hand-placed pin) | ★C14 |
| PH-07 | Contact rows | Hidden | ★C7 |

---

## 3. Tech stack (LOCKED)

| Layer | Choice |
|---|---|
| Framework | React 18 + Vite + TypeScript |
| Rendering | **Build-time prerender** (`vite-react-ssg`) of all public routes from the published content snapshot. Reason: real estate discovery is search- and share-driven; Facebook's crawler does not run JavaScript; prerendered HTML keeps LCP low on mobile. Admin is a client-rendered, code-split chunk under `/admin`, never prerendered and never in the public bundle |
| Content publish | Admin "Publish" writes `published.json` snapshot to R2 and calls the Cloudflare Pages deploy hook. Live in about 3 to 6 minutes. Visitors never hit D1 to read content |
| Host awareness | `functions/_middleware.ts` resolves `Host` to a site record, then `HTMLRewriter` injects per-site canonical, `og:url`, robots meta, GA4 stream ID, contact rows, and `<meta name="cp-site" content="sales_division">`. Serves per-host `robots.txt` and `sitemap.xml` |
| Styling | Tailwind CSS, tokens as CSS variables (§6), per-project theme scopes |
| Backend | Cloudflare Pages Functions: `/api/leads` (public, write-only), `/api/admin/*` (authenticated) |
| Database | Cloudflare D1 (single database, §7) |
| Auth | WorkOS AuthKit, email allowlist from `admin_users`, server-side session check on every `/api/admin/*` call |
| Spam control | Cloudflare Turnstile (invisible/managed mode) + honeypot field + WAF rate-limit rule on `/api/leads` (5 requests per minute per IP) |
| Media | Cloudinary for images (signed uploads from admin, `f_auto,q_auto`, responsive `srcset`, width presets 480/768/1200/1920). R2 for PDFs (brochures) |
| Phone validation | `libphonenumber-js` (min metadata), client and server |
| Fonts | Self-hosted via `@fontsource` (Fraunces variable, Manrope), Latin subset, preloaded. No Google Fonts CDN |
| Icons | `lucide-react`, tree-shaken |
| Analytics | GA4 + optional Meta Pixel via `lib/analytics.ts`, inert until IDs set (★C8) |
| Hosting | Cloudflare Pages, one project, both custom domains attached |

**The Supabase-style rule applies to D1 too:** database bindings are used only inside Function handlers, never at module top level, so builds never need database access except the snapshot fetch.

**Secrets (Pages environment, never in the repo or bundle):** `WORKOS_API_KEY`, `WORKOS_CLIENT_ID`, `WORKOS_COOKIE_PASSWORD`, `TURNSTILE_SECRET`, `CLOUDINARY_API_SECRET`, `DEPLOY_HOOK_URL`, `R2_SNAPSHOT_READ_TOKEN` (build only).

---

## 4. Information architecture

**Model:** a two-flagship showcase. The homepage introduces the Sales Division and presents Azure North and Cerulean Residences as two destinations. Each flagship landing page is a complete, self-contained sales page. Components (towers, mid-rise, townvillas, house models) are sections inside their parent page with shareable anchors.

**Header nav (desktop):** Azure North · Cerulean Residences · About · Contact · CTA button "Talk to a specialist".
**Mobile:** logo + menu button; full-screen menu with the same links, the CTA at the bottom, and project thumbnails beside the two project links.

| Route | Content | Auto prompt? |
|---|---|---|
| `/` | Home (§9.2) | No. Manual CTAs only |
| `/projects/azure-north` | Flagship landing page (§9.4) | **Yes, after 5s** |
| `/projects/cerulean-residences` | Flagship landing page (§9.5) | **Yes, after 5s** |
| `/projects` | Projects index (§9.6) | No |
| `/about` | About the Sales Division (§9.7) | No |
| `/contact` | Contact (§9.8) | No |
| `/privacy`, `/terms` | Legal pages | Never (no CTA either) |
| `*` | 404 with links to both flagships | No |
| `/admin`, `/admin/*` | Admin SPA (§9B) | Never |

**Component anchors (shareable, used by home tiles and ads):** `/projects/azure-north#resort-residences`, `#mykonos`, `#townvillas`; `/projects/cerulean-residences#the-marina`, `#the-coral`, `#the-isla`.

**Redirects (301, so links from the old draft's URL plan never break):** `/projects/resort-residences-azure-north` → `/projects/azure-north#resort-residences`; `/projects/azure-north-townvillas` → `/projects/azure-north#townvillas`.

**Why "Our Projects" left the main nav:** with two projects, a directory link is one extra tap between the visitor and the page they came for. The two projects are the nav. `/projects` still exists for footer, SEO, and future growth, and the nav switches back to an "Our Projects" item automatically when published projects exceed 4 (`NAV_MODE = "auto"`).

**Never on this site:** price lists, reservation forms, payment routes, visitor accounts, inventory tables, mortgage calculators.

---

## 5. File structure

```
src/
  main.tsx
  App.tsx                      # routes from §4; /admin lazy-loaded
  index.css                    # Tailwind entry + tokens + project theme scopes (§6)
  content/
    seed.ts                    # initial catalogue (§7.3); used to seed D1 and as build fallback
    getContent.ts              # reads published.json snapshot at build; falls back to seed.ts
    types.ts                   # shared shapes for public site, admin, and API
  config/
    sites.ts                   # SITE_DEFAULTS; real values come from D1 websites table via middleware
    inquiry.ts                 # PROMPT constants (§8.1)
    flags.ts                   # NAV_MODE, phase 2 constants (§16.1)
  lib/
    site.ts                    # reads <meta name="cp-site">; the ONLY client-side source of site identity
    inquiry/                   # promptController.ts, storage.ts, attribution.ts, phone.ts
    analytics.ts               # GA4 + Pixel + dataLayer wrapper; never PII
    seo.ts                     # titles, descriptions, OG, JSON-LD
    regulatory.ts              # formats LTS/AA lines; single source for compliance rendering
  components/
    layout/    (Header, MobileMenu, Footer, ComplianceBlock, SkipLink)
    home/      (DiptychHero, Intro, FlagshipFeature, HomeTypeFinder, WhyCentury, InquiryBand)
    project/   (ProjectHero, SectionNav, KeyFacts, Overview, Components, ComponentCard,
                SpecTable, Amenities, AmenityChip, Location, TravelTimes, Gallery, Lightbox,
                FloorPlans, RegulatoryPanel, VisitBand, AlsoFromCentury, LifestylePillars)
    inquiry/   (InquiryPrompt, InquiryForm, PhoneField, PromptSuccess)
    ui/        (Button, Chip, Placeholder, Disclaimer, Tabs, Accordion, ResponsiveImage)
  pages/       (Home, Project, Projects, About, Contact, Privacy, Terms, NotFound)
  admin/       (lazy chunk: AdminApp, routes, pages, components; see §9B)
functions/
  _middleware.ts               # host resolution, HTMLRewriter injection, robots/sitemap
  api/leads.ts                 # POST only
  api/admin/[[path]].ts        # authenticated router
  lib/ (auth.ts, validate.ts, phone.ts, csv.ts, publish.ts, audit.ts)
migrations/                    # D1 SQL migrations, numbered
public/
  fonts/ images/ og/
```

**Rules:** no hardcoded strings in components; public components import content only through `getContent.ts`; regulatory lines render only through `lib/regulatory.ts`; site identity on the client comes only from `lib/site.ts`; nothing in `src/admin/` is imported by public code (enforced by an ESLint `no-restricted-imports` rule).

---

## 6. Brand system (LOCKED method; values provisional until ★G6 / ★C10)

On receipt of the logo, extract with the house two-pass method (32-step bucket clustering, then per-color RGB mask averaging), replace the provisional values, and re-measure every pair below. If Century supplies brand guidelines, those win over extraction.

**Direction: quiet luxury, editorial, image-led.** The photography does the selling; the interface stays out of its way. Large imagery, generous white space, a refined serif for display, restrained color, one action color.

### 6.1 Sales Division (global) tokens

```
--cp-green:      #0E5A3A   /* PROVISIONAL. Primary brand + primary button fill (white text) */
--cp-green-deep: #0A3D28   /* PROVISIONAL. Footer, inquiry band, dark sections */
--brass:         #B8925A   /* Decorative hairlines and numerals on DARK backgrounds only */
--brass-ink:     #7A5A2B   /* The only brass allowed as text on light backgrounds */
--stone:         #F6F4EF   /* Alternate section background */
--white:         #FFFFFF
--ink:           #17211D   /* Body text */
--muted:         #56635D   /* Secondary text, disclaimers */
```

### 6.2 Project theme scopes

Applied by `<main data-theme="azure-north">`. They recolor accents, section tints, and chips inside the landing page only; header, footer, and the inquiry button stay Sales Division green so the brand reads as one.

```
[data-theme="azure-north"]  --p-accent: #0B5A86; --p-deep: #073A57; --p-tint: #EAF4F8;  /* resort lagoon */
[data-theme="cerulean"]     --p-accent: #13708F; --p-deep: #0C4A60; --p-tint: #F5EFE4;  /* coastal, sand */
```

Project theme values are provisional until extracted from each project's official logo and brochure (★G6). The admin stores a theme preset per project, not free hex input, so an editor cannot break contrast.

### 6.3 Measured contrast (WCAG 2.1)

| Pair | Ratio | Use |
|---|---|---|
| White on cp-green | 8.26:1 | Primary button, chips: passes |
| White on cp-green-deep | 12.27:1 | Footer, inquiry band: passes |
| Ink on white / stone | 16.51 / 15.02:1 | Body: passes |
| Muted on white / stone | 6.29 / 5.72:1 | Disclaimers: passes AA |
| Brass on cp-green-deep | 4.26:1 | Large numerals and hairlines only (passes AA large text, 3:1); never body text |
| **Brass on white** | **2.88:1** | **Fails. Never brass text or icons on light backgrounds** |
| Brass-ink on white / stone | 6.32 / 5.75:1 | Eyebrow labels on light: passes |
| Azure accent on white / tint | 7.44 / 6.66:1 | Passes |
| White on azure deep | 11.99:1 | Passes |
| Cerulean accent on white | 5.61:1 | Passes |
| Cerulean accent on sand tint | 4.90:1 | Passes AA (keep text at 16px+) |
| White on cerulean deep | 9.70:1 | Passes |
| Muted on sand / lagoon | 5.50 / 5.63:1 | Passes |

### 6.4 Type, layout, motion

- **Type (provisional until ★C10):** Fraunces (variable, optical size on, weights 350 to 500) for display and headings; Manrope 400/500/600 for body and UI. Body 17px desktop, 16px mobile, never below 14px (disclaimers included). Display sizes fluid with `clamp()`, hero H1 up to 72px desktop, 40px mobile. Numerals in key facts use Fraunces with `font-variant-numeric: lining-nums`.
- **Grid:** 12 columns, max content width 1280px, image-led sections allowed to bleed full width. Section vertical rhythm 96px desktop, 64px mobile.
- **Buttons:** primary = `--cp-green` fill, white text, 999px radius (pill), min height 48px, 3px focus ring in `--p-accent` or `--cp-green`. Secondary = outline in current text color. Text links underline on hover and focus.
- **Imagery:** real project imagery only. Every rendering carries an "Artist's perspective" label (automatic from `media_category`). Actual photos may carry "Actual photo" label. No stock people, no AI-generated scenes, no composite skies or added amenities.
- **Motion:** subtle and slow. Images fade and rise 12px on first reveal (once), hero image slow scale 1.0 to 1.04 over 12s, section nav underline slides. Nothing loops, nothing bounces, nothing counts up. `prefers-reduced-motion` disables all of it.
- **Voice:** warm, assured, specific, unhurried. Short sentences. The site sounds like a knowledgeable host, not a closer.
- **Banned vocabulary in all copy (blocking on publish for hero, project, and component fields; warning elsewhere):** "guaranteed", "sure" (v2: only in claim phrases such as "sure profit" or "sure investment", so "make sure" passes), "ROI", "return on investment", "appreciation", "rental yield", "passive income", "best investment", "lowest price", "cheapest", "hurry", "limited time", "last few units", "only X left", "sold out soon", "act now", "don't miss", "free" (unless a developer-approved promo states it), "instant approval", "no down payment".

---

## 7. Content and data model

### 7.1 D1 schema (migrations, abbreviated; all tables have `created_at`, `updated_at` unless noted)

```sql
websites(id TEXT PK,               -- 'sales_division' | 'sales_team' (site_identifier, configurable)
  site_name TEXT, hosts TEXT,      -- JSON array: ["domain-a.ph","www.domain-a.ph"]
  primary_host TEXT, seo_mode TEXT, -- 'index' | 'canonical_to:<site_id>' | 'noindex'
  ga4_stream_id TEXT, meta_pixel_id TEXT,
  contact_json TEXT,               -- phone, email, address, hours, socials (★C7), may differ per site
  is_active INTEGER)

projects(id TEXT PK, slug TEXT UNIQUE, name TEXT, theme TEXT, is_flagship INTEGER,
  location_text TEXT, location_city TEXT, location_province TEXT,
  developer_line TEXT,             -- verbatim: "Century Limitless Corp., a subsidiary of Century Properties Group"
  category_id TEXT, project_status TEXT NULL,
  development_size TEXT NULL, completion_text TEXT NULL,  -- text, verbatim from LTS, never computed
  lts_number TEXT NULL, lts_type TEXT NULL, lts_valid_until TEXT NULL, aa_number TEXT NULL,  -- v2: used by components with regulatory_scope = inherit_project
  prompt_variant TEXT NULL,        -- v2: 'details' | 'visit'; NULL = PROMPT.copyVariant
  tagline TEXT, short_description TEXT, overview_md TEXT,
  hero_media_id TEXT, logo_media_id TEXT, og_media_id TEXT NULL,
  seo_title TEXT, seo_description TEXT,
  is_published INTEGER, display_order INTEGER)

project_components(id TEXT PK, project_id TEXT, slug TEXT, name TEXT,
  component_type TEXT,             -- 'tower' | 'midrise' | 'townvilla' | 'single_attached' | 'single_detached'
  group_label TEXT NULL,           -- e.g. 'The Resort Residences' groups Monaco/Bali/Barbados
  description_md TEXT, status TEXT NULL,   -- admin-set label, never inferred
  unit_types TEXT NULL,            -- JSON ["Studio","1BR","2BR"]
  floor_area_sqm REAL NULL, lot_area_min_sqm REAL NULL, lot_area_max_sqm REAL NULL,
  bedrooms INTEGER NULL, bedrooms_note TEXT NULL, baths INTEGER NULL, carports INTEGER NULL,
  features_json TEXT NULL,         -- extras: utility room, study, etc.
  rooms_json TEXT NULL,            -- {"Ground floor":[...],"Second floor":[...]}
  unit_count_text TEXT NULL,       -- "Limited collection of 49 homes" verbatim, never computed
  lts_number TEXT NULL, lts_type TEXT NULL, lts_valid_until TEXT NULL, aa_number TEXT NULL,
  regulatory_scope TEXT NULL,      -- 'own' | 'inherit_project' (when one LTS covers the whole project)
  has_detail_page INTEGER DEFAULT 0,
  cover_media_id TEXT NULL, is_published INTEGER, display_order INTEGER)

amenities(id TEXT PK, project_id TEXT, name TEXT, description TEXT NULL,
  category TEXT,                   -- project-defined: 'Active' | 'Meditative' | 'Immersive' | 'Resort' ...
  availability_status TEXT NULL,   -- 'available' | 'upcoming' | 'phase_dependent' | NULL (not yet confirmed: no chip)
  is_hoa_amenity INTEGER,          -- 0 for Cerulean SHOP commercial park
  media_id TEXT NULL, display_order INTEGER)

travel_times(id TEXT PK, project_id TEXT, destination TEXT, estimate_text TEXT,  -- "3 minutes", "40 to 50 minutes"
  group_label TEXT NULL, display_order INTEGER)

project_pillars(id TEXT PK, project_id TEXT, key TEXT, title TEXT, body TEXT,
  ownership_note TEXT NULL, display_order INTEGER)   -- Cerulean SLEEP/SWIM/SPORTS/SHOP

media(id TEXT PK, provider TEXT, public_id TEXT, url TEXT, kind TEXT,  -- 'image' | 'pdf' | 'video'
  width INTEGER, height INTEGER, bytes INTEGER, alt_text TEXT, caption TEXT NULL,
  media_category TEXT,             -- overview|aerial|exterior_render|interior_render|actual_photo|amenity|floor_plan|location_map|masterplan|brochure
  disclaimer_key TEXT NULL, uploaded_by TEXT, uploaded_at TEXT)

project_media(id TEXT PK, project_id TEXT, component_id TEXT NULL, amenity_id TEXT NULL,
  media_id TEXT, display_order INTEGER)

content_blocks(key TEXT PK, draft_json TEXT, published_json TEXT, updated_by TEXT)
  -- keys: home_hero, home_intro, why_century, home_inquiry_band, about, contact, footer,
  --       privacy, terms, prompt_copy, disclaimers, seo_defaults

leads(id INTEGER PK AUTOINCREMENT, ref TEXT UNIQUE,      -- 'CPL-000123'
  first_name TEXT, mobile_e164 TEXT, mobile_raw TEXT, email TEXT NULL,
  project_id TEXT NULL, component_id TEXT NULL,          -- NULL project = "General inquiry / undecided"
  site_id TEXT, source_host TEXT, landing_page TEXT, submit_page TEXT, referrer_url TEXT NULL,
  utm_source TEXT NULL, utm_medium TEXT NULL, utm_campaign TEXT NULL, utm_content TEXT NULL, utm_term TEXT NULL,
  gclid TEXT NULL, fbclid TEXT NULL,
  visitor_id TEXT, trigger TEXT,                         -- 'auto_5s' | 'cta_hero' | 'cta_floorplan' | ...
  time_on_page_ms INTEGER NULL, notice_version TEXT,     -- privacy line version shown at submit
  status TEXT DEFAULT 'new', admin_notes TEXT NULL,
  possible_duplicate_of TEXT NULL,                        -- earlier ref, same mobile within 90 days
  submitted_at TEXT, updated_at TEXT, archived_at TEXT NULL)
  -- indexes: (submitted_at), (status), (site_id), (project_id), (mobile_e164), (email)

lead_status_history(id INTEGER PK, lead_id INTEGER, from_status TEXT, to_status TEXT,
  changed_by TEXT, changed_at TEXT)   -- no created_at/updated_at

admin_users(id TEXT PK, name TEXT, email TEXT UNIQUE, workos_user_id TEXT NULL,
  role TEXT,                        -- 'owner' | 'editor'
  is_active INTEGER)

audit_log(id INTEGER PK, actor TEXT, action TEXT, target TEXT, meta_json TEXT, at TEXT)
  -- logs: publish, lead export, lead delete, regulatory field edit, admin user change
```

**Draft changes from the brief's §11:** `project_components` replaces `property_types` (one flexible table serves towers and house models, nullable specs, as the brief required); regulatory fields added per component; `travel_times`, `project_pillars`, and `content_blocks` added so nothing on the page is hardcoded; `leads.trigger`, `time_on_page_ms`, `notice_version`, `possible_duplicate_of`, `gclid`, `fbclid` added; `lead_status_history` and `audit_log` added for accountability over personal data. `project_categories(id TEXT PK, name TEXT, display_order INTEGER)` (v2: now in the migration) is kept as a small lookup table (Condominium, Mid-Rise Residences, Townhomes / Townvillas, House and Lot, Residential Estates).

### 7.2 Content rules

- Every public string comes from D1 (via the published snapshot) or `content_blocks`. The seed (§7.3) is the first published state.
- Text fields that state facts (`development_size`, `completion_text`, `unit_count_text`, `estimate_text`) are **strings stored verbatim**, never computed, so the site can never derive a claim (no "ready in 3 years", no "only 12 left").
- `status` labels are chosen from an admin-managed list and never inferred from dates (draft §5.5, kept).
- Publishing is per record and per block. The snapshot only includes `is_published = 1` records that pass the publish validator (§12).
- Same shapes serve the public site, the admin preview, and the API (`src/content/types.ts`).

### 7.3 Seed catalogue (initial content, from the client draft; all editable)

**Category order:** Residential Estates, Condominium, Mid-Rise Residences, Townhomes / Townvillas, House and Lot.

#### Project 1: Azure North (`/projects/azure-north`, theme `azure-north`, flagship)
- **Location:** San Fernando, Pampanga · **Developer line:** "Century Limitless Corp., a subsidiary of Century Properties Group" (v2, per AZN-BIFOLD) · **Development size:** "Approximately 8 hectares" · **Category:** Residential Estates
- **Tagline (draft, ★C1):** "Resort living, minutes from the heart of Pampanga."
- **Short description (draft):** "A tropical, resort-inspired estate in San Fernando with its own man-made beach and wave pool, and homes from studios to four-storey townvillas."
- **Overview (draft):** "Azure North brings the feeling of a resort holiday into everyday life. Set on approximately 8 hectares in San Fernando, Pampanga, the estate is built around a man-made beach and wave pool, with condominium towers, a mid-rise enclave, and a limited collection of premium townvillas. It sits near the San Fernando exit of NLEX, across SM City Pampanga and Robinsons Starmills."
- **Key facts strip:** San Fernando, Pampanga · Approx. 8 hectares · Condominiums, mid-rise, townvillas · Near NLEX San Fernando exit
- **Components:**
  - Group "The Resort Residences" (high-rise condominium; `#resort-residences`): **Monaco Tower** (status "Completed"), **Bali Tower** ("Completed"), **Barbados Tower** ("Ongoing turnover"). Unit types: Studio, 1BR, 2BR. Description (draft): "Three high-rise towers wrapped around the beach lagoon, with wrap-around balconies and floor-to-ceiling windows. About 75% of residential units face inward toward the lagoon, as described by the developer." Barbados floor plans when supplied; typical-plan disclaimer always shown. **No availability claim:** the draft's "remaining units available" is not shown as text; availability belongs to the specialist conversation.
  - **Mykonos Tower** (mid-rise; `#mykonos`): status "Pre-selling". Unit types: Studio, 1BR. Description (draft): "The first mid-rise building in Azure North's mid-rise enclave." v2: 12 storeys; Studio 26.34 to 28.15 sqm, 1BR 44.33 sqm; typical floor plans; standard bare deliverables; License to Sell No. 0001379; completion date December 2028 (AA number still required, ★G3).
  - **Azure North Townvillas** (`#townvillas`): `unit_count_text` "A limited collection of 49 homes". Configurations: three-storey and four-storey homes. Description (draft): "The space and privacy of a house and lot, inside the security and resort setting of Azure North."
- **Amenities (category "Resort"):** Man-made beach (available), Wave pool (available), Beach pool (available), Lap pool (available), Clubhouse (available), Gym (available), Function rooms (available), Roof deck (available), **Waterplay Park with water slides and active spaces (upcoming, ★C3)**. Statuses other than "upcoming" are **set to `available` only after client confirmation during content lock**; until confirmed they ship as plain names without any status chip. **v2:** the 2025 deck confirms beach, wave pool, beach pool and bar, clubhouse (lobby, lounge, gym, roof deck), and function rooms as existing; lap pool is not in it and ships with no chip. "Waterplay Park" is named "Azure North Waterpark" in the source; the Phase 2 "Azure North Playpark" (basketball court), pet park, kids' playground, and gazebo with al fresco retail ship as "Upcoming".
- **Travel times (developer-published estimates, ★C15):** S&R Membership Shopping 1 minute; Robinsons Starmills 3 minutes; SM City Pampanga 4 minutes; Green City Medical Center 5 minutes; Our Lady of Sorrows Parish 6 minutes; Victory Liner Bus 7 minutes; San Fernandino Hospital 8 minutes; University of the Assumption 11 minutes; St. Scholastica's Academy 12 minutes; Cathedral of San Fernando 16 minutes; San Fernando City Hall 17 minutes; Clark International Airport 15 to 20 minutes (v2, per AZN-BIFOLD; v1 said 40 to 50); Makati approximately 90 minutes.

#### Project 2: Cerulean Residences (`/projects/cerulean-residences`, theme `cerulean`, flagship)
- **Phase:** Phase 1 · **Location:** Arnaldo Highway, Brgy. San Francisco, General Trias, Cavite · **Developer line:** "Century Limitless Corp., a subsidiary of Century Properties Group" · **Development size:** "25 hectares" · **completion_text:** "Target completion: January 30, 2030 (per DHSUD License to Sell)" · **Regulatory:** Temporary LS No. Region 4A TLTS 116 (★G3 needs AA number and TLS validity date) · **Category:** House and Lot
- **Campaign headline (official):** "MOVE UP, LIVE BETTER." Rendered in the hero as "Move up, live better." (sentence case display; client may require the official all-caps lockup, ★C10).
- **Short description (draft):** "A beach-inspired lifestyle estate in General Trias, Cavite, with townvillas and houses designed for everyday comfort."
- **Overview (draft):** "Cerulean Residences brings a coastal spirit to General Trias, Cavite. Across 25 hectares, contemporary homes sit beside a beach-inspired amenity area, a sports and lifestyle hub, and green walks, with a commercial park planned alongside. Developed by Century Limitless Corp., a subsidiary of Century Properties Group."
- **Lifestyle pillars (`project_pillars`):** SLEEP "A serene village setting." · SWIM "A beach-inspired amenity area." · SPORTS "A sports and lifestyle hub." · SHOP "A retail and commercial park." with `ownership_note`: "SHOP is a Century commercial and leasing asset. It is not part of the Cerulean Residences Home Owners Association amenities." SLEEP, SWIM, SPORTS carry the note "Part of the Cerulean Residences Home Owners Association."
- **Components (house models):**
  - **The Marina** (townvilla, `#the-marina`): 2 bedrooms, 2 toilets and baths, 2 carports, 1 utility room, 1 small toilet and bath; floor area 77.80 sqm; lot area 84 to 194 sqm. Rooms: Ground floor: entry porch, living, dining, kitchen, utility/maid's room, toilet and bath, service yard, carport. Second floor: master bedroom, walk-in closet, bedroom 01, master toilet and bath, common toilet and bath, balcony, hall.
  - **The Coral** (single-attached, `#the-coral`): 2 bedrooms, 2 toilets and baths, 2 carports, study area convertible to a small bedroom, 1 utility room, 1 small toilet and bath; floor area 88.07 sqm; lot area 108 to 189 sqm. Rooms: Ground floor: entry porch, living, dining, kitchen, utility/maid's room, toilet and bath, laundry area, carport. Second floor: master bedroom, master toilet and bath, bedroom 01, common toilet and bath, study, balcony, hall.
  - **The Isla** (single-detached, `#the-isla`): **v2, per the 13 July 2026 release:** 3 bedrooms, 2 toilets and baths, 2 carports, 1 utility room, 1 small toilet and bath; floor area 90.65 sqm; lot area 132 to 203 sqm. Rooms and plans as supplied in the release.
- **Amenities:** Active: indoor multisport court (basketball, pickleball, volleyball, table tennis), jogging track, lap pool, fitness gym, indoor archery, billiards, kiddie playgrounds, pets park. Meditative: greenway, linear parks within select blocks, Floral Walk, Pebble Walk, Acacia Lawn. Immersive: man-made beach, wave pool, waterslides, Splash Play, Beach Lounge. All `availability_status = 'phase_dependent'` with chip "Planned" until the client confirms which are built (the project's completion date is 2030, so presenting them as available would be a claim the draft did not support). SHOP is a pillar, not an amenity row (`is_hoa_amenity` is never set for it).
- **Travel times (developer-published estimates):** Future CALAX Governor's Drive Toll Plaza 3 minutes; CAVITEX / Manila Expressway 35 minutes; C5 Extension via Daang Radyal 1 hour.
- **Positioning lines (source material for copy, ★C1):** lasting value and growth potential in General Trias; homes combining modern beauty and everyday practicality; beach-inspired estate with sports facilities, green spaces, and a commercial park; experienced developer with a four-decade legacy. **Usage rule:** "growth potential" and "lasting value" may appear only as the developer's own positioning in quotes attributed to Century Properties, never as Sales Division claims, and never next to numbers.

---

## 8. The inquiry system (the conversion seam)

### 8.1 Constants

```ts
export const PROMPT = {
  autoOnRoutes: ["/projects/:slug"],    // flagship landing pages only; never home, legal, admin
  delayMs: 5000,                        // VISIBLE time on page, paused while tab is hidden
  dismissCooldownDays: 3,               // after "Not now", no auto-show on this domain for 3 days
  copyVariant: "details",               // default; v2: overridable per project (`projects.prompt_variant`). Cerulean uses "visit" (Info Center and Show Village, per CER-DECK, ★C12)
  noticeVersion: "2026-12-v1",          // bump whenever the privacy line changes
  storagePrefix: "century",             // keys below
};
export const LEAD_ALERTS = "off";       // Phase 2 (§16.1)
export const AGENT_ROUTING = "off";     // Phase 2
export const CRM_SYNC = "off";          // Phase 2
```

**Storage keys (per site, because each domain has its own localStorage and the key also carries the site ID for clarity):**
- `century_lead_submitted_<site_id>`: ISO timestamp, set **only** on a 201 response.
- `century_prompt_dismissed_<site_id>`: ISO timestamp, set on "Not now" or close.
- `century_vid_<site_id>`: random UUID v4, created on first visit (visitor identifier).
- `sessionStorage.century_attr`: first-touch landing page, referrer, UTM, gclid, fbclid for the session.

### 8.2 Display logic (exact)

The prompt auto-opens on a flagship landing page when **all** of these are true:
1. The route matches `PROMPT.autoOnRoutes`.
2. 5,000ms of **visible** time has elapsed on this page view (`document.visibilityState === "visible"`, timer paused while hidden). Time on a previous page does not count.
3. `century_lead_submitted_<site_id>` is absent.
4. `century_prompt_dismissed_<site_id>` is absent or older than `dismissCooldownDays`.
5. The prompt has not already auto-opened in this browser tab session (`sessionStorage.century_prompt_shown`), so moving from Azure North to Cerulean does not show it twice.
6. No gallery lightbox, mobile menu, or manually opened prompt is open. If one is, the prompt waits until it closes, then waits 1.5s more.
7. The visitor is not actively typing in a field.

**Manual triggers always work**, regardless of storage: hero CTA, section nav CTA, floor plan prompts (PH-03), visit band, home inquiry band, Contact page. A returning visitor who already submitted can submit again about the other project (separate lead record, §8.5).

**Outcomes:**
- Submit success: set `century_lead_submitted_<site_id>`; show success state; no auto-prompt again on this domain in this browser.
- "Not now", close button, or Esc: set `century_prompt_dismissed_<site_id>`; never counts as a lead.
- Failed submission: nothing stored; fields keep their values; retry allowed.
- Website A and Website B are independent by construction (separate origins). A visitor may be asked on both domains; this is intended (draft §9.2, kept).

**localStorage is a UX control, not security.** The backend validates every submission independently (§8.5).

### 8.3 Copy (locked drafts, client approves wording at ★C1; purpose must stay explicit)

**Why this copy:** the draft modal ("It's a pleasure to have you here...") reads as a greeting and never says why it wants a mobile number. A visitor who realizes later that a greeting collected their number feels tricked, and RA 10173 requires the purpose to be clear at collection. The redesign earns the details honestly: prices, current availability, and up-to-date floor plans are deliberately not published on this site (§12), and a specialist has them. That is a real reason to talk, stated plainly, in a calm voice. It does not sound like lead capture because it reads as an answer to the question the visitor is already asking ("how much, and what's left?").

**Variant "details" (default):**
- Eyebrow: `{projectName}` (e.g. "Azure North")
- Heading: **"Some details are better shared personally."**
- Body: "Prices, open units, and the latest floor plans for {projectName} change often, so we don't post them here. Leave your name and number, and a Century Properties specialist will send you what's current."
- Fields: First name · Mobile number · Email (optional)
- Primary button: **"Send me the details"**
- Secondary text button: "Not now, keep exploring"
- Privacy line (small, `--muted`): "A specialist will reach you using these details about {projectName} only. [Privacy Policy]" (wording depends on ★G5; if the client wants wider use, this line changes and `noticeVersion` bumps)

**Variant "visit" (enable only after ★C12):**
- Heading: **"Would you like to see {projectName} in person?"**
- Body: "A Century Properties specialist can help you plan a visit to the showroom and model homes at a time that suits you."
- Primary button: "Help me plan a visit"

**General inquiry (home inquiry band, Contact page, `project = null`):**
- Heading: **"Tell us what you're looking for."**
- Body: "Share a few details and a Century Properties specialist will help you compare Azure North and Cerulean Residences, or answer anything else on your mind."
- Extra field: "I'm interested in" (radio chips: Azure North · Cerulean Residences · Not sure yet). Default "Not sure yet" stores `project_id = NULL`, shown in admin as "General inquiry / undecided".

**Success state:** "Thank you, {firstName}. A specialist will be in touch soon. Enjoy exploring {projectName}." (If ★C11 supplies a promise, append "We usually reply within {X}." Never invent one.) Auto-closes after 6s on auto-opened prompts; stays until closed on manual ones. Focus returns to the element that opened it.

**Error state:** "That didn't go through. Please try again in a moment." Inline, above the button, fields preserved. On 429: "We've received a few requests from this connection. Please try again in a minute."

**Field validation messages (shown on blur and submit, never while typing):**
- First name empty: "Please add your first name."
- Mobile invalid: "Please check your mobile number, for example 0917 123 4567."
- Email invalid (only if filled): "Please check your email address."

**Prohibited in prompt copy and design:** countdown timers, "limited slots", "exclusive offer", fake scarcity, pre-ticked boxes, "No thanks, I don't like good deals" style shaming dismiss links, gating any content behind the form, asking for budget, income, or ID.

### 8.4 Prompt presentation

- **Desktop (1024px and up):** a non-modal card, 400px wide, anchored bottom-right with 24px inset, white, 16px radius, soft shadow, thin `--p-accent` top hairline. **No backdrop, page stays scrollable and clickable.** Enters with a 400ms fade and 16px rise.
- **Tablet and mobile:** a bottom sheet, full width, max 70% of viewport height, drag handle, rounded top corners, `env(safe-area-inset-bottom)` padding. A light 20% scrim only on mobile and only when the prompt was opened manually, tappable to dismiss (v2: an auto-opened prompt never blocks the page, so it has no scrim). Breakpoint: below 1024px is sheet, 1024px and up is card. Keyboard open: sheet scrolls internally so the button stays reachable.
- **Focus behavior (critical):** auto-opened prompts **do not steal focus**. They are `role="dialog"` with `aria-modal="false"`, announced once through an `aria-live="polite"` region ("A specialist can share current prices and availability. Prompt opened."). The first Tab from the page reaches it via a skip target. Manually opened prompts are modal: `aria-modal="true"`, focus moves to the first field, focus trapped, Esc closes, focus returns to the trigger.
- **Close control:** visible 44px close button top-right, labelled "Close". Always present (draft §9.2 left this "subject to policy"; a prompt without a close control is the aggressive pattern this build avoids, and Google penalizes intrusive mobile interstitials).
- **Field details:** labels above fields (never placeholder-as-label). First name `autocomplete="given-name"`, max 60 chars. Mobile: country selector (default Philippines +63, searchable list, so overseas Filipino buyers can enter local numbers abroad) + `type="tel"`, `inputmode="tel"`, `autocomplete="tel-national"`. Email `type="email"`, `autocomplete="email"`. Honeypot field `company` visually hidden, `tabindex="-1"`, `autocomplete="off"`.
- **Loading state:** button shows spinner + "Sending...", fields disabled, double-submit blocked.
- **Theme:** inherits the project theme accent for the hairline and focus ring; primary button stays Sales Division green.

### 8.5 Lead API

`POST /api/leads` (JSON). The only public write endpoint. There is no public read endpoint for leads.

**Request:**
```ts
{ firstName: string; mobile: { country: string; number: string }; email?: string;
  projectSlug?: string; componentSlug?: string;          // from page context or chip
  trigger: "auto_5s" | "cta_hero" | "cta_nav" | "cta_component" | "cta_floorplan" | "cta_visit" | "home_band" | "contact";
  landingPage: string; submitPage: string; referrer?: string;
  utm?: { source?; medium?; campaign?; content?; term? }; gclid?: string; fbclid?: string;
  visitorId: string; timeOnPageMs?: number; noticeVersion: string;
  turnstileToken: string; company?: string }               // company = honeypot
```

**Server steps (in order):**
1. Reject non-POST, non-JSON, body over 8 KB.
2. Resolve `site_id` from the `Host` header against `websites.hosts`. Unknown host (preview URLs) stores `site_id = 'preview'`. **Never accept a site ID from the body.**
3. Honeypot filled: return 201 with a fake ref, store nothing.
4. Verify Turnstile token server-side. Failure: 400.
5. Validate and normalize: trim and collapse whitespace; first name 1 to 60 chars, letters, spaces, apostrophes, hyphens, periods (Unicode letters allowed, ñ included); mobile parsed with `libphonenumber-js` to E.164 and must be a valid mobile or fixed-line-or-mobile type for its country; email optional, RFC-lite check, lowercase; slugs must exist and be published, else stored as NULL; URLs truncated to 512 chars; UTM values to 150 chars. Strip HTML from every field.
6. Duplicate check: same `mobile_e164` within 90 days sets `possible_duplicate_of` to the latest earlier ref. **Never reject a returning prospect** (draft §12.4, kept).
7. Insert with `status = 'new'`, generate `ref` `CPL-` + zero-padded id.
8. Return `201 { ok: true, ref }`. Field errors return `400 { ok: false, errors: { field: code } }`.

**Never** log request bodies; Function logs record ref, site, project, trigger, and status code only.

### 8.6 Two-domain behavior summary

| Concern | Website A (`sales_division`) | Website B (`sales_team`) |
|---|---|---|
| Content, projects, design | Shared | Shared |
| Site identity | From `Host` at the edge | From `Host` at the edge |
| Prompt storage | Own keys (own origin) | Own keys (own origin) |
| Lead `site_id` | `sales_division` | `sales_team` |
| Contact rows | Own (`websites.contact_json`) | Own |
| Analytics stream | Own GA4 data stream | Own GA4 data stream |
| Canonical / robots | Per `seo_mode` (§13.3) | Per `seo_mode` |
| Admin | One panel, reachable on either host at `/admin` (same session cookie scoped per host; admins sign in on whichever host they use) |

---

## 9. Section-by-section build

Copy marked "draft" is Altaventures wording for client approval (★C1). Everything renders from content records; the text below is seed content.

### 9.1 Header
Transparent over hero images on home and project pages, turning solid white with a hairline after 80px of scroll. Logo: Century Properties mark + "Sales Division" wordmark line (★G6). Desktop links (§4) + pill CTA "Talk to a specialist" (opens prompt manually, `trigger = cta_nav`, project from page context). On project pages, the header gains a compact project name after the hero leaves view. Mobile menu: full-screen, focus trap, Esc closes, project links show thumbnails.

### 9.2 Home `/`

**A. Diptych hero (the signature moment).** The viewport splits into two full-height image panels: Azure North (left) and Cerulean Residences (right), each with project logo, location, and "Explore Azure North" / "Explore Cerulean Residences". Centered over the seam on a soft gradient: eyebrow "Century Properties, Sales Division", H1 **"Find a place to call home."** (client's headline, kept), supporting line (draft): "Two very different ways to live, one trusted developer. Explore resort living in Pampanga and a beach-inspired estate in Cavite." On desktop, hovering a panel widens it to 58% over 600ms (reduced motion: no width change). On mobile the panels stack as two 46vh cards under the headline, so both projects are visible in the first two thumb scrolls. Images come from each project's `hero_media_id`. **Do not get wrong:** the H1 and both project names must be readable at 360px; no text over busy image areas without the gradient.

**B. Introduction.** Short centered statement (draft): "We're the Century Properties Sales Division. Our specialists help you explore each development, understand your options, and take the next step at your own pace." Small secondary link "About us".

**C. Flagship features (one per flagship, alternating left/right).** Each: large image (16:10), project name in display type, location, tagline, three key facts, two component highlights ("Resort condominiums · Mid-rise · Townvillas"), primary button "Explore {project}" and text link "Talk to a specialist". Theme tint behind each block from its project scope.

**D. Find your kind of home (wayfinding grid).** Tiles generated from published components grouped by `component_type`: Resort condominiums (Azure North), Mid-rise residences (Azure North, Mykonos), Townvillas (Azure North Townvillas, The Marina), Single-attached homes (The Coral), Single-detached homes (The Isla). Each tile: image, type name, which project, link to the component anchor. Replaces the draft's "Lifestyle and Property Discovery" with something a buyer can act on.

**E. Why Century Properties (PH-02 until ★C1).** Up to four approved proof points with short explanations. No numbers unless supplied with source.

**F. Inquiry band.** `--cp-green-deep` background. Headline **"Let's find the right home for you."** Supporting (draft): "Tell us what you're looking for, and a specialist will help you compare your options." Button "Start a conversation" (opens general inquiry, `trigger = home_band`).

**G. Footer** (§9.9).

### 9.3 Project landing page template (shared by both flagships)

Sections render in this order and hide when empty. A **sticky section nav** appears after the hero: Overview · Homes · Amenities · Location · Gallery · Floor plans · Visit, with a right-aligned pill "Talk to a specialist". On mobile it becomes a horizontally scrollable chip row under the header, active chip tracked with IntersectionObserver.

1. **Project hero:** full-bleed image (or muted looping video with poster, desktop only, when supplied), project logo, H1 project name, location, tagline, primary "Talk to a specialist" (`cta_hero`), secondary "See the homes" (anchor). Theme gradient for legibility. "Artist's perspective" label bottom-left when the hero is a rendering.
2. **Key facts strip:** 3 to 5 facts from content, large numerals in display type.
3. **Overview:** overview text (two columns on desktop), developer line, development status chip if set.
4. **Homes (components):** see per-project specifics below. Each component card: image, name, type, status chip, unit types or spec table, short description, "Ask about {component}" link (`cta_component`, sets `component_id`).
5. **Amenities:** grouped by category in tabs or labelled groups, image cards where images exist, text chips otherwise. Every amenity shows its `availability_status` chip ("Available", "Upcoming", "Planned") once confirmed. Group intro text optional.
6. **Location and accessibility:** location text, approved map image (PH-06 otherwise), "Open in Google Maps" link from the official address string, travel times list with the label "Travel times are developer-published estimates and vary with traffic." Never a live-traffic widget.
7. **Gallery:** filter chips by `media_category` (All, Aerial, Exteriors, Interiors, Actual photos, Amenities, Masterplan). Masonry on desktop, 2-column on mobile, 12 images first then "Show more". Lightbox with swipe, keyboard arrows, captions, category labels, focus return.
8. **Floor plans and specifications:** per component tabs; zoomable floor plan images (pinch on mobile, click to zoom on desktop); spec table; mandatory disclaimer under every plan (§12.4). PH-03 when missing.
9. **Regulatory panel:** small, clear block: per component "{component}: License to Sell No. {lts_number} ({lts_type}) · Advertisement Approval No. {aa_number}", plus project developer line and `completion_text` where set. Collapsible on mobile with the heading "Project registration details" (closed by default, but the first line is always visible).
10. **Visit band:** theme deep background, heading (draft) "See {project} for yourself.", body "A specialist can walk you through the homes and the estate.", button "Talk to a specialist" (`cta_visit`).
11. **Also from Century Properties:** the other flagship as one large card.

### 9.4 Azure North specifics
- **Homes section** heading (draft): "Three ways to live at Azure North". Three tabs: **The Resort Residences** (tower cards Monaco, Bali, Barbados with status chips; unit type chips Studio · 1BR · 2BR; feature line "Wrap-around balconies and floor-to-ceiling windows"; lagoon-facing note attributed "as described by the developer"), **Mykonos Tower** (Pre-selling chip, Studio · 1BR, PH-03 for plans), **Townvillas** ("A limited collection of 49 homes" · Three-storey and four-storey homes · description).
- **Amenities** single group "Resort amenities", Waterplay Park with "Upcoming" chip and the line "An upcoming amenity, per the developer." until ★C3 closes.
- **Location** heading "At the center of San Fernando", NLEX and mall adjacency as copy, then the travel-time list.

### 9.5 Cerulean Residences specifics
- **Hero** headline lockup "Move up, live better." above the project name; location "General Trias, Cavite".
- **Lifestyle pillars** section directly after Overview: four columns (2 x 2 on mobile) SLEEP, SWIM, SPORTS, SHOP, each with one image and line. SHOP column carries its ownership note visibly (not in a tooltip) and a different, neutral chip "Commercial park". SLEEP, SWIM, SPORTS share a chip "HOA".
- **Homes section** heading (draft): "Homes designed for everyday living". Three model cards (The Marina, The Coral, The Isla) with spec tables and room lists by floor (accordion on mobile). A compare toggle shows the three as a side-by-side table (floor area, lot area range, bedrooms, baths, carports, extras). The Isla's note (★C2) renders inside its card and in the compare table.
- **Amenities** grouped Active · Meditative · Immersive with "Planned" chips until confirmed.
- **Regulatory panel** shows the Temporary License to Sell number, type "Temporary", AA number, and "Target completion: January 30, 2030". The admin dashboard warns 30 days before `lts_valid_until`; on expiry the publish validator unpublishes nothing automatically but blocks further publishes of the project and shows a red banner to admins.

### 9.6 Projects index `/projects`
Heading "Our developments". Two large cards (flagships) in the same visual language as home §9.2.C. Search and filters (location, category, development type) render **only when 6 or more projects are published** (`DIRECTORY_FILTERS = "auto"`). Draft §5.3 said "only filters supported by the records should be displayed"; with two projects, every filter would return one result, so none are shown.

### 9.7 About `/about`
Approved Sales Division story (★C1), how a specialist helps (three steps, draft): "Explore a development" · "Talk to a specialist about prices, units, and visits" · "Decide at your own pace, with documents from the developer". Seller identity block (★G2). No team photos unless supplied with consent.

### 9.8 Contact `/contact`
Per-site contact rows (★C7), office hours, social links, and an inline (non-prompt) general inquiry form using the same `InquiryForm` (`trigger = contact`). Map only if an approved map image or official office address exists.

### 9.9 Footer
Two zones. **Brand zone:** logo, one-line description, nav links, per-site contact rows, socials. **Compliance block** (every page, small but readable, `--muted` on dark at 14px min, rendered by `ComplianceBlock` from `content_blocks.disclaimers`):
- "This website is operated by the Century Properties Sales Division{, under licensed real estate broker {broker name}, PRC License No. {number}}." (★G1 / ★G2 exact wording)
- "Project details, images, floor plans, and specifications are for reference only and may change without prior notice. Images labelled 'Artist's perspective' are illustrations. Prices and availability are confirmed only through official Century Properties offer documents."
- Links: Privacy Policy · Terms · "© {year} Century Properties Group. Used with permission." (★G1 wording)

### 9.10 Privacy and Terms
Rendered from `content_blocks`, PH-04 banner until approved. Privacy outline in Appendix B.2. A minimal cookie/analytics notice appears on first visit only when an analytics ID is set for the current site: "We use analytics cookies to understand how this site is used. [Privacy Policy] [OK] [Decline]". Decline disables GA4 and Pixel for that domain (stored in localStorage).

---

## 9B. Admin panel (`/admin`, Phase 1)

### 9B.1 Access
- WorkOS AuthKit sign-in (email + password, magic link, and password reset handled by WorkOS). Access only if the email exists in `admin_users` with `is_active = 1`.
- Roles: **owner** (everything, including admin users, regulatory fields, site configuration, lead deletion) and **editor** (content, media, projects except regulatory fields, leads view/update/export). Draft had a single admin type; two roles cost nothing now and protect compliance fields.
- Every `/api/admin/*` handler verifies the session server-side and checks role. Writes require same-site cookie + `Origin` check. Session idle timeout 8 hours, absolute 7 days.
- `/admin` responses send `X-Robots-Tag: noindex` and are excluded from sitemaps.

### 9B.2 Navigation
Dashboard · Leads (All, New, Contacted, Follow-up, Qualified, Converted, Not interested, Archived) · Projects (Projects, Components, Amenities, Travel times, Categories) · Media library · Website content (Home, About, Contact, Footer and disclaimers, Inquiry prompt copy, Privacy, Terms, SEO defaults) · Sites (Website A, Website B: hosts, contact rows, analytics IDs, SEO mode) · Settings (Admin users, Audit log, Publish history).

### 9B.3 Dashboard
Cards from real D1 queries only: inquiries today, this month, total; new (unworked) inquiries; inquiries by project (bar); by site (two-segment bar); by trigger (shows whether the 5s prompt or the manual CTAs bring the leads); recent 10 inquiries; published vs draft projects and components; regulatory alerts (missing AA, TLS expiring within 30 days); "Unpublished changes" indicator with a Publish button.

### 9B.4 Leads
- **Table:** ref, first name, mobile (formatted, tap-to-call on mobile), email, project (or "General inquiry / undecided"), component, site, trigger, submitted (Manila time), status, duplicate badge. Server-side pagination (25 per page), sort by date desc.
- **Filters:** project, site, status, trigger, date range. **Search:** first name, mobile (any format, normalized before matching), email. Filters live in the URL query so a view can be bookmarked.
- **Detail drawer:** all captured fields, attribution (landing page, submit page, referrer, UTM, gclid/fbclid), visitor ID, notice version, time on page, duplicate link, editable status, editable project association (for general inquiries reassigned later), admin notes (plain text, 2,000 chars), status history.
- **Status** is internal only. Labels never imply the system contacted anyone.
- **CSV export:** exports exactly the current filtered set (or all, if no filter), UTF-8 with BOM (Excel-friendly), Manila-time timestamps, all captured and attribution fields. **CSV injection guard:** any cell starting with `=`, `+`, `-`, `@`, tab, or carriage return is prefixed with `'`. Each export is written to `audit_log` with filter summary and row count.
- **Archive and delete:** editors archive; owners delete (with typed confirmation, logged). Retention automation stays off until ★C13 is approved.

### 9B.5 Projects, components, amenities, travel times
- Create, edit, publish/unpublish, archive, reorder (drag handle with keyboard alternative), assign category, set theme preset, set flagship flag (max 2 flagships enforced; homepage layout is designed for two).
- Component editor shows only fields relevant to `component_type` (tower: unit types; house models: floor area, lot range, bedrooms, baths, carports, rooms by floor). Regulatory fields editable by owner only.
- Amenity editor with category, availability status, HOA flag, image.
- Rich text fields use Markdown with a limited toolbar (bold, italic, lists, links); rendered without raw HTML.
- **Preview** renders the public template from draft data at `/admin/preview/projects/:slug` (noindex).
- **Publish validator (blocking):** required fields present; LTS and AA numbers present for every component being published (or `regulatory_scope = inherit_project` with project-level numbers present); TLS not expired; banned vocabulary absent in hero, project, component fields; every image has alt text; every rendering has `media_category` set to a render type. Warnings (non-blocking): missing floor plans, fewer than 6 gallery images.

### 9B.6 Media library
Multi-upload (JPG, PNG, WebP, AVIF, PDF; images 15 MB max, PDFs 25 MB max) via signed Cloudinary upload (images) and signed R2 upload (PDFs). Preview, replace (keeps the same media ID so references survive), delete (blocked while referenced, shows where used), caption, alt text (required), category, ordering per project. Originals are never served to visitors; the site requests transformed sizes only.

### 9B.7 Website content and sites
Block editors for each `content_blocks` key with draft, preview, publish. Prompt copy editor exposes heading, body, button labels, and success text per variant, but the **privacy line and `noticeVersion` are owner-only** and changing the line bumps the version automatically. Sites screen: hosts, primary host, SEO mode, GA4 stream ID, Pixel ID, contact rows per site.

### 9B.8 Publishing
"Publish" collects all published records and blocks into `published.json`, writes it to R2 with a timestamped copy (last 20 kept for rollback), triggers the deploy hook, and shows build status by polling the Pages deployment API. Admins see: "Changes go live in about 3 to 6 minutes." "Roll back" republishes a previous snapshot. Lead data is never part of the snapshot.

---

## 10. Payment

**Not applicable.** No prices, reservations, deposits, or payments on either site in any phase of this engagement. Altaventures' own package pricing (Appendix D) never appears on the client sites.

---

## 11. Analytics and event map

**Setup:** one GA4 property, two web data streams (one per domain), so the client sees combined and per-site numbers. Site ID also sent as a user-scoped dimension `site_id`. GTM is not used (one less third-party script).

**KPIs:**
- **Primary: Project-page inquiry rate** = sessions with `generate_lead` ÷ sessions with a flagship `page_view`, per site and per project.
- **Secondary:** prompt acceptance rate (`generate_lead` with `trigger = auto_5s` ÷ `inquiry_prompt_shown` with `trigger = auto_5s`); share of leads by trigger; dismiss rate.

**Events (no PII, ever):**

| Event | When | Parameters |
|---|---|---|
| `page_view` | Automatic | `site_id`, `project` (on project pages) |
| `inquiry_prompt_shown` | Prompt opens | `trigger`, `project`, `component?` |
| `inquiry_prompt_dismissed` | Not now / close / Esc | `trigger`, `project`, `visible_ms` |
| `generate_lead` (GA4 recommended event) | **201 response only** | `trigger`, `project`, `component?`, `site_id` |
| `inquiry_error` | 400/429/5xx | `reason` (`validation`, `rate_limit`, `server`) |
| `gallery_open` | Lightbox opens | `project`, `category` |
| `floorplan_view` | Floor plan zoomed | `project`, `component` |
| `brochure_download` | PDF link clicked | `project`, `component?` |

**Convention note (departure from house default, intentional):** Altaventures builds usually fire the conversion on an outbound chat click. Here the conversion is an on-site submission confirmed by the server, so `generate_lead` and Meta `Lead` fire on the 201 response, never on button click. Fewer, truer conversions.

**Meta Pixel (optional, ★C8):** `PageView` and `Lead` only, no custom parameters. Housing ads on Meta run under the Special Ad Category for housing, which limits targeting options; this affects campaigns, not the site.

**Never** send first name, mobile, email, lead ref, or form contents to GA4, Meta, or any third party. Do not claim analytics are live in handover until verified in GA4 DebugView and Meta Test Events.

---

## 12. Launch-integrity rules (HARD CONSTRAINTS)

1. **Regulatory numbers on every advertised component** (★G3), rendered only through `lib/regulatory.ts`, enforced by the publish validator.
2. **Seller identity and "operated by" line on every page** (★G1, ★G2). The site never presents itself as the corporate Century Properties website.
3. **Nothing the draft forbids is ever invented** (draft §19, kept): prices, down payments, amortizations, financing terms, availability, inventory counts, reservation fees, construction progress, amenity completion dates, returns, yields, appreciation. Missing details become an "ask a specialist" prompt, never a guess.
4. **Mandatory disclaimers:** "Artist's perspective" on every rendering; under every floor plan "Typical floor plan for reference only. Actual layout, dimensions, and availability are confirmed through the current Century inventory and official offer documents."; travel times labelled as developer-published estimates; footer reference-only disclaimer (§9.9); masterplans "Illustrative masterplan, subject to change."
5. **Statuses are admin-set facts, never inferred.** Planned amenities never appear as available (Waterplay Park "Upcoming"; Cerulean amenities "Planned" until confirmed).
6. **Cerulean SHOP is never presented as an HOA amenity** (pillar ownership note, not an amenity row).
7. **The Isla configuration is not stated definitively** until ★C2 closes.
8. **No fabricated imagery or people:** no stock, no AI images, no added elements in renders, no testimonials without written consent, no hand-placed map pins.
9. **Prompt honesty:** the purpose ("a specialist will reach you") is always stated; dismiss is always available; no content is gated.
10. **Personal data containment:** leads reachable only through authenticated admin endpoints; no lead data in snapshots, logs, analytics, or client bundles; exports logged.
11. **Placeholders look like placeholders** (§2.1). Omissions are logged in `HANDOVER.md`, not disguised.

A site that implies the Sales Division is the developer's corporate channel, shows an amenity as finished when it is planned, or quotes a figure nobody approved is a launch failure even if it looks finished.

---

## 13. Responsive, accessibility, performance, SEO, security

### 13.1 Responsive and accessibility
- Design mobile-first at 360px; QA at 320, 360, 390, 430, 768, 1024, 1280, 1440, 1920. No horizontal overflow. Touch targets 48px for CTAs, 44px elsewhere. No hover-only interactions (diptych hover is enhancement only).
- WCAG 2.1 AA: semantic landmarks, one H1 per page, logical headings, skip link, visible focus, keyboard-operable nav, tabs, lightbox, prompt, and admin tables; alt text required by the admin; contrast per §6.3; `lang="en"`; form errors linked with `aria-describedby`; reduced motion respected.

### 13.2 Performance budgets (mobile, Lighthouse simulated 4G)
LCP under 2.5s (hero image preloaded, AVIF/WebP, `fetchpriority="high"`, max 180 KB at 768w); CLS under 0.1 (explicit dimensions everywhere, prompt overlays without shifting layout); public JS under 140 KB gzipped (admin excluded by code split); below-fold images lazy; fonts subset and preloaded (2 files max on first paint); analytics loaded after first interaction or idle; video never autoloads on mobile. Targets: Performance 90+, Accessibility 95+, Best Practices 95+, SEO 95+ on home and both flagships.

### 13.3 SEO and the two-domain decision
- Unique titles and descriptions from content (drafts):
  - Home: "Century Properties Sales Division | Azure North and Cerulean Residences"
  - Azure North: "Azure North, San Fernando, Pampanga | Resort-Inspired Homes by Century Properties"
  - Cerulean: "Cerulean Residences, General Trias, Cavite | Beach-Inspired Homes by Century Properties"
- Sitemap and robots per host from middleware; OG and Twitter cards per page (PH-05); canonical per §13.3 mode; image alt text; heading hierarchy.
- **JSON-LD:** `Organization` for the Sales Division (with `parentOrganization` only if ★G1 permits naming it); `Residence`/`ApartmentComplex`/`SingleFamilyResidence` style `Place` markup per project with address and geo only if the official address and coordinates are supplied; `BreadcrumbList`. **No `Offer` or price markup.**
- **SEO mode (★C9), default: Website A `index`, Website B `canonical_to:sales_division`.** Two identical sites indexed separately compete with each other, and search engines will pick one anyway. If Website B is mainly a destination for ads, social posts, and team links (likely, given its name), canonicalizing it to A loses nothing and concentrates ranking. If the client wants both to rank independently, they need distinct content per domain, which is a Phase 2 content project, not a switch. The mode is changeable per site in admin (owner only).

### 13.4 Security
HTTPS on both domains (Cloudflare), HSTS; CSP allowing only self, Cloudinary, Turnstile, GA4, Meta (when set), WorkOS (admin only); `X-Frame-Options: DENY` on admin; server-side validation and sanitization on every endpoint; parameterized D1 queries only; signed uploads with type and size checks; no admin routes in the public bundle; Turnstile + WAF rate limit on leads; secrets in Pages env only; admin session cookies `HttpOnly`, `Secure`, `SameSite=Lax`.

---

## 14. Build sequence (milestones)

- **M0 Foundation:** repo, Pages project with both preview hosts, D1 migrations, seed script from `seed.ts`, `getContent.ts` with snapshot fallback, middleware host resolution with two test hosts, tokens and themes (provisional), `Placeholder` component.
- **M1 Public experience:** header, footer with compliance block, home (diptych, features, type finder, band), project template with all sections, both flagship themes, gallery + lightbox, floor plans, regulatory panel, projects index, about, contact, legal, 404, redirects.
- **M2 Inquiry system:** prompt controller with exact §8.2 logic, both variants, form, phone field, Turnstile, `/api/leads`, attribution capture, success/error states, analytics events.
- **M3 Admin:** WorkOS auth and roles, dashboard, leads (table, filters, search, drawer, status history, CSV), projects/components/amenities/travel times editors, media library, content blocks, sites config, publish pipeline with validator, preview, rollback, audit log.
- **M4 SEO and analytics:** per-host robots/sitemap/canonical, OG images, JSON-LD, GA4 streams, Pixel, cookie notice.
- **M5 QA:** width pass; keyboard and screen reader pass (VoiceOver iOS, TalkBack Android, NVDA); Lighthouse; **two-domain scenarios A, B, C** (§15.2); prompt timing tests (tab hidden pauses timer, lightbox delays it, dismiss cooldown, submit suppression, failed submit does not suppress); publish validator tests (missing AA blocks, expired TLS blocks, banned word blocks); CSV injection test; unauthorized admin API test; rate-limit test; placeholder sweep (`PH-`); banned-word sweep; dash audit; client review on preview hosts.
- **M6 Launch:** only after ★G1 to ★G7 close. Attach production domains, SSL, final publish, production test submissions on both domains (then archive them), produce `HANDOVER.md`, admin orientation session.

**Timeline (Altaventures estimate):** 15 to 20 working days of build from receipt of ★G4, ★G6, and the seed content confirmation. Regulatory numbers (★G3) and brand authorization (★G1) are the most likely delays and depend on Century corporate.

---

## 15. Definition of done

### 15.1 General
- All public routes prerendered on both hosts; content entirely from the published snapshot; no strings in components.
- Home shows exactly the two flagships; each flagship landing page renders every section that has content and hides the rest.
- Every advertised component shows LTS and AA numbers; validator blocks publishing without them.
- Prompt behaves exactly per §8.2 on both domains; copy per §8.3 (approved); presentation per §8.4.
- Leads from both domains appear in one dashboard with correct site, project, component, trigger, and attribution; search, filters, status, notes, CSV (filtered, injection-safe, logged) all work.
- Admins can manage projects, components, amenities, media, and content and publish without developer help.
- No PII in analytics, logs, or snapshots. No admin code in the public bundle.
- Performance and accessibility targets met on home and both flagships.
- Zero em and en dashes in user-facing strings and docs.
- **`HANDOVER.md` exists and is complete (Appendix A).**

### 15.2 Two-domain verification (draft scenarios, kept and extended)
- **A:** Open Website A project page, wait 5s, submit. Lead appears with site `sales_division`, correct project, `trigger = auto_5s`. Refresh: no auto prompt. Open Website B project page: prompt appears after 5s.
- **B:** Submit on Website B. Lead in the same dashboard with site `sales_team`. Website A state unaffected.
- **C:** Open `/projects/cerulean-residences#the-coral`, tap "Ask about The Coral", submit. Lead shows project Cerulean Residences, component The Coral, `trigger = cta_component`, correct landing page and UTM from the first page of the session.
- **D (new):** Dismiss the prompt on Website A. Navigate to the other flagship: no auto prompt (session rule). Return after 3 days (clock mocked): prompt eligible again.
- **E (new):** Hide the tab at 3s, wait 20s, return: prompt opens 2s later, not immediately.
- **F (new):** Submit the same mobile twice about different projects: two leads, second flagged `possible_duplicate_of`.

---

## 16. Explicitly OUT of scope (Phase 2: reserved spec, do NOT build now)

### 16.1 Activation constants

| Constant | Phase 1 | Phase 2 | Turns on |
|---|---|---|---|
| `LEAD_ALERTS` | `"email"` (built 2026-12-16 for email only, see the client override at the top) | `"email"` / `"email+sms"` | Resend email (and SMS provider) alert to a configured inbox per site on each new lead. **Recommended first add-on:** in real estate, reply speed decides most outcomes |
| `AGENT_ROUTING` | `"off"` | `"round_robin"` / `"by_project"` | `agent` role, `leads.assigned_to`, agent dashboards, ownership |
| `CRM_SYNC` | `"off"` | `"webhook"` | Signed outbound webhook per new lead and status change |
| `DIRECTORY_FILTERS` | `"auto"` | unchanged | Already live, activates at 6+ projects |
| `NAV_MODE` | `"auto"` | unchanged | Already live, "Our Projects" nav at 5+ projects |
| `has_detail_page` (per component) | `0` | `1` | Component detail sub-pages from the same template |
| `seo_mode` per site | per ★C9 | `"index"` both | Only with distinct per-domain content |

### 16.2 Reserved (draft "Future-Ready Enhancements", kept)
Agent accounts and dashboards, lead assignment, follow-up tracking and activity history, email and SMS notifications, Messenger integration, CRM integration, inquiry history per prospect, conversion and campaign reports, appointment scheduling and viewing requests, financing calculators, unit availability integration, sales performance reporting.

**Pre-conditions recorded now so Phase 2 does not stall:** SMS requires a registered sender ID and opt-in wording reviewed against RA 10173; financing calculators require developer-approved rates and disclaimers; availability integration requires API access to the Century Online Inventory, which the Sales Division may not have.

**Building any of §16 during Phase 1 is scope creep: flag and defer.**

---

## 17. Working rules for the build assistant (Claude Code, Lovable, or equivalent)

- One app, one D1, two hosts. Site identity from `Host` at the edge only.
- Exactly two flagships on the home page; components live inside their parent page.
- Prompt logic exactly per §8.2: visible-time 5s timer, project pages only, no focus stealing on auto-open, always closable, storage set only on 201 or dismiss.
- All content via `getContent.ts`; regulatory lines via `lib/regulatory.ts`; no hardcoded strings.
- Never invent a fact. Null means hidden, placeholder, or "ask a specialist", as specified.
- No PII to analytics or logs. No admin imports in public code.
- Brass is never text on light backgrounds; use `--brass-ink`.
- No em dashes or en dashes in anything you write.
- When the client draft and this file conflict, this file wins; note it in `HANDOVER.md` §9.
- On completion, produce `HANDOVER.md` from Appendix A.

---

## 18. Mandatory deliverable: the handover file

At the end of the build the assistant **must** generate `HANDOVER.md` at the repo root from **Appendix A**. Readers: (a) Altaventures and the Sales Division at the review call, (b) admins running the platform, (c) whoever builds Phase 2. No handover = build incomplete.

---

# APPENDIX A: `HANDOVER.md` TEMPLATE

> Copy to `HANDOVER.md` at repo root and fill every field. Write "n/a" if truly not applicable; never leave a bracket.

```markdown
# HANDOVER: Century Properties Sales Division · Vista (Phase 1)

**Built by:** Altaventures Business Development Services
**Handover date:** [YYYY-MM-DD] · **Spec version built:** [vN]
**Website A:** [domain] (site_id sales_division) · **Website B:** [domain] (site_id sales_team)
**Preview URLs:** [pages.dev urls] · **Repo:** [url] · **Admin:** https://[domain]/admin

## 1. What was delivered
- [Pages shipped; flagships live; components published and unpublished, with reasons.]
- [Each placeholder shipped, by PH ID, and why.]

## 2. Run and deploy
- Install `npm install` · Dev `npm run dev` · Build `npm run build` · Migrations `npx wrangler d1 migrations apply [db]`
- Deploy: Cloudflare Pages, build `npm run build`, output `dist`, Functions in `/functions`.
- Secrets (names only): [list from §3].

## 3. How admins work
- Edit content in /admin, then Publish (live in about 3 to 6 minutes). Rollback in Settings, Publish history.
- Owner-only: regulatory numbers, prompt privacy line, sites config, admin users, lead deletion.
- Leads: filter, update status, export CSV (exports are logged).

## 4. Phase 2 activation map
| Constant | Now | Flip to | Turns on | Inputs needed |
|---|---|---|---|---|
| LEAD_ALERTS | off | email | New-lead alerts | Alert inbox per site, Resend domain verification |
| AGENT_ROUTING | off | by_project | Agent accounts and assignment | Agent list, routing rules |
| CRM_SYNC | off | webhook | CRM push | CRM endpoint and auth |

## 5. Withheld, flagged, and draft content
- Components unpublished (missing LTS/AA): [list]
- Cerulean discrepancies (★C2): [status of Isla bedroom/study, Isla carport room list, Coral/Isla identical areas]
- Amenity statuses confirmed: [list] · Still "Upcoming"/"Planned": [list]
- Draft copy awaiting approval: [list]
- Open content blockers: [every open ★C with current behavior]

## 6. Launch-integrity status
- [ ] ★G1 brand authorization received from [who], [date], stored at [where]
- [ ] ★G2 broker name and PRC license displayed and verified on PRC on [date]
- [ ] ★G3 LTS/AA per component: Monaco [ ] Bali [ ] Barbados [ ] Mykonos [ ] Townvillas [ ] Cerulean Ph1 [ ] (TLS valid until [date])
- [ ] ★G4 domains in client's name, SSL active on both
- [ ] ★G5 privacy policy approved; prompt privacy line matches approved use; noticeVersion [value]
- [ ] Banned-word sweep [date] · Dash audit [date] · Placeholder sweep: remaining [PH IDs]

## 7. Inquiry system verification
- Scenarios A to F (spec §15.2): [pass/fail each, date]
- Turnstile active: [yes] · WAF rate limit rule: [name]
- Test leads archived after launch: [refs]

## 8. Analytics
- GA4 property [id], streams A [id] / B [id], DebugView verified [date]
- Pixel [set/blank], Test Events verified [date]
- No PII sent: [confirmed]

## 9. Known limitations and conflicts noted
- [Client draft vs spec conflicts resolved per §17.]
- Prompt state is per domain and per browser by design; a visitor may be asked on both sites.
- SEO mode: [A index, B canonical to A, or as decided].

## 10. Recommended next steps (plain language for the Sales Division)
- [Turn on new-lead alerts: the first reply within minutes matters more than any design choice.]
- [Send remaining floor plans and amenity confirmations to fill the "ask a specialist" slots.]
- [Agree a retention period for inquiries so the archive rule can be switched on.]
```

---

# APPENDIX B: Client confirmation message and Privacy outline

### B.1 Message to the Century Properties Sales Division (send as one message)

> Good day! Thank you for choosing Altaventures for the Sales Division websites. To build and launch both sites correctly, we need the following:
>
> **Required before launch**
> 1. Written approval from Century Properties Group (corporate marketing or brand team) for the Sales Division to run these two websites using the Century Properties name, logo, and project materials, including approval of both domain names.
> 2. The licensed real estate broker supervising the Sales Division (name, PRC license number, validity) and how you'd like the seller identity worded on the site.
> 3. For each project and tower we will advertise (Monaco, Bali, Barbados, Mykonos, Azure North Townvillas, Cerulean Residences Phase 1): the DHSUD License to Sell number, its type and validity date, and the Advertisement Approval number. Cerulean's license is listed as temporary, so we also need its expiry date. Any tower without these numbers will stay hidden until they are available.
> 4. Domain A and Domain B, confirmation they are registered in your organization's name, and DNS access.
> 5. Your approved Privacy Policy, the contact person for privacy questions, and confirmation of how inquiries will be used (only to reply about the project asked, or more broadly).
> 6. Official logos (Century Properties and each project) and approved images: at least one hero image and six gallery images per project, labelled as renderings or actual photos.
> 7. Names and emails of the admin users, and who should be the account owner.
>
> **Can follow later (the site will show a placeholder or hide the item)**
> 8. Approved copy for the Sales Division introduction, About page, and "Why Century Properties" points.
> 9. Cerulean house models: please confirm whether The Isla has a study or a third bedroom (the specification and floor plan differ), whether The Isla has a carport (the room list omits it), and whether The Coral and The Isla really share the same floor and lot areas.
> 10. Which amenities are already operational at Azure North and Cerulean, and whether the Azure North Waterplay Park is still upcoming.
> 11. Mykonos Tower unit sizes and floor plans; floor plans for the other towers and models; brochures.
> 12. Contact numbers, emails, office address, hours, and social links for each website.
> 13. GA4 and (optional) Meta Pixel access.
> 14. Whether Website B should also appear in Google search on its own, or point search engines to Website A (our recommendation).
> 15. A typical reply time for inquiries, if you'd like it shown after someone submits their details.
> 16. Whether showroom or site visits can be arranged per project.
> 17. How long inquiries should be kept before archiving and deletion.
>
> Thank you, and we look forward to building this with you!

### B.2 Privacy Policy outline (draft headings, client to approve text)
Who operates this website and how to reach the privacy contact · What we collect through the inquiry form (first name, mobile number, optional email) · What we collect automatically (pages visited, referring site, campaign tags, an anonymous visitor identifier stored in your browser, analytics cookies if accepted) · Why we collect it (to respond to your inquiry about the project you asked about) · Who can access it (authorized Sales Division personnel; service providers that host the site) · How long we keep it · Your rights under the Data Privacy Act of 2012 (access, correction, objection, erasure, complaint to the National Privacy Commission) · How to withdraw or ask us to stop contacting you · Changes to this policy.

---

# APPENDIX C: Review log (what changed from the draft, and why)

| # | Draft issue | Resolution in this spec |
|---|---|---|
| 1 | Four featured projects on the homepage with equal weight, including components of Azure North shown as separate projects | Two flagships (Azure North, Cerulean Residences) per client direction; components moved inside the parent landing page with anchors and 301s (§4, §9) |
| 2 | Homepage modal shown on first visit to any page | Prompt on flagship landing pages only, after 5s of visible time; home uses manual CTAs (§8.2) |
| 3 | Modal copy was a greeting that never stated its purpose ("It's a pleasure to have you here...") | Purpose-first, calm copy built on a real value exchange (prices, open units, floor plans from a specialist); purpose stated; RA 10173 transparency (§8.3) |
| 4 | Close control "subject to the approved lead-capture policy" | Always present; non-modal on auto-open; no focus stealing (§8.4) |
| 5 | Dismiss behavior undefined beyond "not a lead" | 3-day dismiss cooldown, once-per-session auto-show, lightbox and typing guards (§8.2) |
| 6 | Mobile number field with no format rules; no thought for overseas buyers | Country selector default +63, E.164 normalization client and server (§8.4, §8.5) |
| 7 | No spam protection on a public form | Turnstile, honeypot, WAF rate limit (§3, §8.5) |
| 8 | Site identity could come from the browser | Resolved from `Host` at the edge; body site ID ignored (§0, §8.5) |
| 9 | No regulatory display despite advertising licensed projects | LTS and AA numbers per component, publish validator, TLS expiry warnings (★G3, §9.3, §12) |
| 10 | No mention of brand authorization for two independent domains using the developer's name | ★G1 hard gate and "operated by" footer line |
| 11 | No seller identity (RESA) | ★G2 hard gate, footer and About (§9.7, §9.9) |
| 12 | "Remaining units available" for Barbados published as a fact | Removed; availability belongs to the specialist conversation (§7.3, §12) |
| 13 | Cerulean amenities listed without status for a project completing in 2030 | "Planned" chips until confirmed (§7.3) |
| 14 | The Isla: spec says 2 bedrooms + study, plan shows Bedroom 02 | Flagged (★C2), rendered with qualified note (kept from draft and implemented) |
| 15 | The Isla: spec lists 2-carport, ground-floor room list has no carport | Flagged (★C2, new finding) |
| 16 | The Coral (single-attached) and The Isla (single-detached) have identical floor area (88.07 sqm) and lot range (108 to 189 sqm) | Flagged as a possible copy error (★C2, new finding); rendered as supplied pending confirmation |
| 17 | "Lasting value and growth potential" used as marketing claims | Allowed only as attributed developer positioning, never with numbers (§7.3) |
| 18 | Directory search and filters for two projects | Auto-enabled at 6+ projects (§9.6) |
| 19 | SEO duplicate content left as an open question | Default A indexed, B canonical to A, owner-switchable, with rationale (§13.3) |
| 20 | One admin role with access to everything, including compliance text | Owner and editor roles; regulatory and privacy line owner-only (§9B.1) |
| 21 | CSV export with no injection guard or access trail | Injection guard, audit log (§9B.4) |
| 22 | Content edits implied live database rendering | Publish-to-snapshot with prerender, rollback, and validator (§3, §9B.8) |
| 23 | Analytics events undefined; conversion timing undefined | Event map with `generate_lead` on server 201 only (§11) |
| 24 | Performance stated as intentions | Measurable budgets (§13.2) |
| 25 | No placeholder rules, gates mixed with optional assets | ★G / ★C split with Placeholder Registry (§2) |
| 26 | No phase discipline relative to house model | Vista exception documented; Phase 2 seams as constants (§1, §16.1) |
| 27 | No handover | §18 + Appendix A |

**Sources:** DHSUD guidance and secondary commentary on License to Sell, Temporary License to Sell validity, and advertisement approval display requirements; PD 957; RA 9646 (Real Estate Service Act) and PRC Board of Real Estate Service Resolution No. 11, s. 2021 on salesperson supervision; RA 10173 (Data Privacy Act of 2012); Google Search guidance on intrusive interstitials; Meta Special Ad Category for housing. Altaventures is not giving legal advice; the Sales Division should confirm display wording with Century Properties' legal or compliance team.

---

# APPENDIX D: Commercial terms (reference only; never rendered on the sites)

The draft names the package "Vista: Two Independent Websites" but contains no pricing. Insert the standard Vista quote before sending the client summary. House rule applies: the full Altaventures pricing table never appears on any client site.

Open commercial questions:
- Hosting and Website Care: two custom domains, D1, R2, Cloudinary, WorkOS, and Turnstile usage are covered by the care plan; confirm who pays third-party overages (Cloudinary is the likeliest).
- `LEAD_ALERTS` is the strongest upsell and the most useful one for the client; quote it as the first Phase 2 add-on.
- Domain registration and renewal stay with the client (★G4).

**END OF SPEC**
