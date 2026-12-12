---
name: Century Properties Sales Division
description: A conventional, premium property site in the logo's deep teal and leaf green, where the developer's own photos and plans do the selling.
colors:
  teal: "#04473f"
  leaf: "#34ad58"
  action-green: "#177a3e"
  action-green-hover: "#0f6030"
  stone: "#f2f6f3"
  white: "#ffffff"
  ink: "#10201c"
  muted: "#52625c"
  line: "#d7e0db"
  azure-accent: "#0b5a86"
  azure-deep: "#073a57"
  azure-tint: "#eaf4f8"
  cerulean-accent: "#13708f"
  cerulean-deep: "#0c4a60"
  cerulean-sand: "#f5efe4"
  status-available-bg: "#e4f3e9"
  status-available-text: "#0f5a2e"
  status-upcoming-bg: "#fff4e0"
  status-upcoming-text: "#7a4a06"
  error: "#9b1c1c"
typography:
  display:
    fontFamily: "Tenor Sans, Optima, Candara, Segoe UI, sans-serif"
    fontSize: "4.25rem"
    fontWeight: 400
    lineHeight: 1.05
    letterSpacing: "0em"
  headline:
    fontFamily: "Tenor Sans, Optima, Candara, Segoe UI, sans-serif"
    fontSize: "3rem"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0em"
  title:
    fontFamily: "Tenor Sans, Optima, Candara, Segoe UI, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0em"
  body:
    fontFamily: "Hanken Grotesk Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Hanken Grotesk Variable, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 600
    lineHeight: 1.2
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  sheet: "24px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "16px"
  md: "24px"
  lg: "64px"
  xl: "96px"
components:
  button-primary:
    backgroundColor: "{colors.action-green}"
    textColor: "{colors.white}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    height: "48px"
    padding: "0 24px"
  button-primary-hover:
    backgroundColor: "{colors.action-green-hover}"
  button-secondary:
    backgroundColor: "{colors.white}"
    textColor: "{colors.teal}"
    rounded: "{rounded.md}"
    height: "48px"
    padding: "0 24px"
  button-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.teal}"
    rounded: "{rounded.md}"
    height: "48px"
    padding: "0 20px"
  chip-accent:
    backgroundColor: "{colors.azure-accent}"
    textColor: "{colors.white}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  chip-available:
    backgroundColor: "{colors.status-available-bg}"
    textColor: "{colors.status-available-text}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  chip-upcoming:
    backgroundColor: "{colors.status-upcoming-bg}"
    textColor: "{colors.status-upcoming-text}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  card-home:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  header:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    height: "76px"
  footer:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.white}"
---

# Design System: Century Properties Sales Division

## Overview

**Creative North Star: "The Model Home Walk-Through"**

The interface behaves like a well-run sales gallery: bright, orderly, factual, and quiet enough that the developer's own photographs and floor plans are the loudest thing in the room. Convention is the commitment. A solid white header, a plain grid, 8px corners and a two-green palette taken from the official logo make the site feel like a premium property site a buyer already knows how to read, executed at full fidelity.

The voice is a knowledgeable host, not a closer. Tenor Sans, a flared display face that echoes the wordmark, carries headings and project names over Hanken Grotesk for everything a buyer has to read. Color is solid and restrained: deep teal for structure and headings, one action green for the single thing the site wants done (leave a name and number), and per-project accents that tint chips and section backgrounds without ever recoloring the header, footer or enquiry button.

Rejected: eyebrows and kickers, big-number metric strips, gradient text, glassmorphism, brass or gold accents, hard offset shadows, decorative motion that loops or counts.

**Key Characteristics:**
- Image-led: full-bleed project photos, 4:3 and 16:10 crops, real plans shown at readable size.
- Solid color only; the one scrim gradient exists purely to keep text legible over photos.
- One action color (action green) for every primary enquiry control, on every page.
- Per-project theme scopes (Azure North lagoon blue, Cerulean coastal teal with sand) recolor accents only.
- Regulatory registration lines are rendered as plain, readable facts, never hidden fine print.

## Colors

A cool, logo-derived palette: deep teal structure, leaf and action greens for brand and action, white and pale green-grey grounds, with two project accents layered on top.

### Primary
- **Logo Teal** (#04473f): Headings (all h1 to h3), footer ground, dark bands, secondary button border and text, scrollbar.
- **Action Green** (#177a3e): Primary button fill, header CTA, active nav link, selected radio chip. White text on it measures 5.4:1. Hover darkens to **Action Green Deep** (#0f6030).
- **Leaf Green** (#34ad58): The logo's CENTURY green. Graphics and footer column headings on the teal ground only; never body text on white.

### Secondary (project scopes, applied via `data-theme`)
- **Azure North Accent** (#0b5a86), **Deep** (#073a57), **Tint** (#eaf4f8): section nav underline, accent chips, tab fill, prompt top rule, focus ring inside the page.
- **Cerulean Accent** (#13708f), **Deep** (#0c4a60), **Sand** (#f5efe4): same roles for the Cerulean page, with a warm sand tint in place of a blue tint.

### Neutral
- **Ink** (#10201c): body text. **Muted** (#52625c): captions, disclaimers, labels. **Stone** (#f2f6f3): cool alternate section ground. **Line** (#d7e0db): hairlines and card rings. **White** (#ffffff): header and default ground.

### Status
- **Available** (#e4f3e9 on #0f5a2e), **Upcoming** (#fff4e0 on #7a4a06), **Error** (#9b1c1c): status chips and form errors only. A planned amenity must never wear the Available tone.

### Named Rules
**The One Action Rule.** Action Green is the only fill for primary enquiry controls, in the header, hero, sticky bar and prompt alike. Project accents never recolor it.
**The Scope Rule.** Project accents live inside `<main data-theme>` only; header, footer and the enquiry button stay Sales Division colors so the brand reads as one.
**The Leaf Is Dark-Ground Rule.** Leaf Green is for the teal footer and graphics, not for text on white or stone.

## Typography

**Display Font:** Tenor Sans (400 only; Optima, Candara, Segoe UI fallbacks)
**Body Font:** Hanken Grotesk Variable (system-ui fallback)

Tenor Sans is used at a single weight, so hierarchy comes from size and color (teal), never from faux bold. Hanken Grotesk carries all reading text, labels and UI at weights 400 to 600.

### Hierarchy
- **Display** (400, 40px mobile to 68px desktop, 1.05, tracking 0): Home H1 only.
- **Headline** (400, 34px to 48px, 1.1): Section headings.
- **Title** (400, 22px to 34px, about 1.2): Component names, key-fact values, project names on panels (up to 54px on the diptych).
- **Body** (400, 16px mobile, 17px from 1024px, 1.6, `text-wrap: pretty`): Prose capped near 65ch; secondary copy 14.5 to 15px in Muted.
- **Label** (600, 15 to 16px): Buttons, tabs, nav. Chips 13px semibold. Minimum text size anywhere is 12px (image badges); disclaimers and footer text are 14px.

### Named Rules
**The One Weight Rule.** Display type is never bolded; if it needs more emphasis, change its size or place it on a dark ground.

## Layout

A single 1280px container (`container-x`) with 20px, 32px and 40px side padding at mobile, 768px and 1280px. Section rhythm is 64px vertical on mobile and 96px from 1024px. The home first viewport is a 12-column header row (headline 7 columns, support line 5) over a two-panel photo diptych separated by a 1px line; panels stack to full-width at 50svh below 1024px. The fixed header is 76px tall (`--header-h`) and anchors scroll with a 140px offset. Project pages follow a sticky section nav under the header, then alternating white and stone or tint bands. Home cards use a 1, 2, 3 column grid at mobile, 768px and 1024px. Breakpoints in use: 640, 768, 1024, 1280. Mobile adds a fixed enquiry bar after 520px of scroll.

## Elevation & Depth

Flat by default. Depth is tonal (white, stone, tint bands) and structural (1px Line hairlines, `ring-1` card outlines). The only shadow is a soft upward shadow under the mobile sticky bar. Photos carry a bottom black gradient scrim for legibility, not decoration.

**Shadow Vocabulary:**
- Sticky bar: `0 -6px 18px rgba(4,71,63,0.10)`, mobile only.
- Hero text over photo: `0 1px 8px rgba(0,0,0,0.55)` on small location lines.

### Named Rules
**The Hairline Rule.** Separate with a 1px Line rule or a tonal band, not a shadow.

## Shapes

Gently squared: buttons and tabs use 6px, cards 8px, chips 4px. The inquiry bottom sheet rounds its top corners to 24px; close and icon buttons are circles. Borders are 1px Line for structure and 2px for secondary buttons. Photo panels are square-cornered and run edge to edge.

## Components

### Buttons
Plain and confident. Minimum 48px tall, 6px radius, 24px horizontal padding, 16px semibold. **Primary** is Action Green with white text and darkens on hover. **Secondary** is a 2px teal outline that fills teal on hover. **Light** and **ghostLight** serve dark and photo grounds. Focus is a 3px ring in the scope focus color with a 2px offset. Header and section-nav CTAs run 44px tall.

### Chips
Small 4px-radius labels, 13px semibold: Accent (project accent fill), Neutral (white with line ring), Available (green tint), Upcoming (amber tint), Planned (project tint with accent ring), OnDark (translucent white).

### Cards (home cards)
White, 8px radius, `ring-1` Line, no shadow. A 4:3 photo (or a tint-gradient name block when no image exists), 24 to 32px padding, status chip, Title-size name, spec table and room lists with accordion on mobile.

### Navigation
Solid white header with a Line bottom border, real logo lockup left, nav links 15px medium, current page marked by an action-green underline with 10px offset. Section nav is sticky under it; the active item gets a sliding 2px project-accent underline on desktop and a tint fill on mobile.

### Inquiry Prompt (signature)
Desktop: a 400px non-modal card bottom-right. Mobile: a bottom sheet with drag handle, 24px top radius and a 3px project-accent top rule. Auto-opened prompts have no scrim and do not take focus; manually opened ones add a 20 to 25 percent black scrim. A 44px close button is always present. Fields have labels above, errors in Error red below.

### Footer and Registration Panel
Footer is Logo Teal with white copy at 80 to 85 percent and Leaf column headings. The registration panel is a quiet white band with Line top rule; its first line is always visible and the rest collapses on mobile.

## Do's and Don'ts

### Do:
- **Do** use Action Green (#177a3e) for every primary enquiry button and nothing else.
- **Do** set headings in Tenor Sans 400 in Logo Teal (#04473f), and body in Hanken Grotesk at 16px mobile, 17px desktop.
- **Do** keep corners at 6px for controls and 8px for cards, with 1px Line (#d7e0db) rules instead of shadows.
- **Do** keep touch targets at 48px for primary actions and 44px elsewhere.
- **Do** label every rendering "Artist's perspective" automatically from its media category.
- **Do** give planned amenities the Upcoming or Planned chip and never the Available tone.
- **Do** respect `prefers-reduced-motion`: reveals are a 12px rise over 900ms once, the hero scales 1.0 to 1.04 over 12s, nothing loops.

### Don't:
- **Don't** add eyebrows, kickers, big-number metric strips, glass, gradient text, or brass.
- **Don't** use Leaf Green (#34ad58) as text on white or stone.
- **Don't** recolor the header, footer or enquiry button with a project accent.
- **Don't** use stock people, generated imagery, or hand-placed map pins.
- **Don't** use em dashes or en dashes in any copy or comment.
- **Don't** show prices, availability counts, or countdowns anywhere.

## Image Provenance

All photos and renders are the developer's own (Century Limitless Corp.), extracted from the supplied developer decks and flyers. No generated imagery is used. Every shipping raster is listed with its source page in `scripts/image-manifest.mjs`.

| Raster set | Count in manifest | Source | Rights holder |
|---|---|---|---|
| Cerulean Residences renders, aerials, plans, masterplan | about 30 | TLS Deck and TLS Flyer, release 13 July 2026 | Century Limitless Corp. |
| Azure North photos, renders, interiors, plans, location map | about 29 | Sales Deck, Bi-fold Flyer and Single Flyer, Mykonos and Waterpark launch, February 2025 | Century Limitless Corp. |
| Logo lockup, logo mark, favicon (`public/brand/`) | 6 files | Client-supplied official logo file, 2026-12-12 | Century Properties |

Categories: 23 exterior renders, 9 interior renders, 9 actual photos, 8 floor plans, 4 aerials, 4 amenity, 2 masterplans, 1 location map. Document codes and the facts taken from each are in `docs/source-notes.md`.
