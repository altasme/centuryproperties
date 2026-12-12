# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Primary: a Filipino home buyer comparing developments in Pampanga and Cavite, mostly on a phone, including overseas Filipinos browsing from abroad. They arrive from ads, social posts and links shared by agents. They want real specifics (what the homes are, where they sit, what the estate offers, how far things are) before they talk to a person. Confirmed with the client during this redesign.

## Product Purpose
Two independently branded websites (Website A and Website B) on one shared system, operated by the Century Properties Sales Division. They present two flagship developments, Azure North (San Fernando, Pampanga) and Cerulean Residences (General Trias, Cavite), and turn interested visitors into well-attributed inquiries. Success is one thing: a visitor leaves their first name and mobile number so a specialist can follow up. Prices, availability and current floor plans are deliberately not published; a specialist shares them.

## Positioning
Run by the developer's own Sales Division, not a broker portal: every claim comes from developer documents, every advertised home shows its DHSUD registration, and the inquiry prompt says plainly that a person will get in touch. A neighboring broker site could not truthfully show the developer's own plans, renderings and license numbers.

## Operating Context
Regulated advertising surface (DHSUD License to Sell and Advertisement Approval numbers, RA 9646, RA 10173). Content comes from developer sales decks and flyers dated July 2026 (Cerulean) and February 2025 (Azure North). Both sites are one build served on two hostnames; the site is resolved from the Host header at the edge. Hosted on Cloudflare (Worker, D1, KV).

## Capabilities and Constraints
- The full rule set is `CLAUDE.md` (spec v2), which wins on conflict. Hard rules that bind design: no invented prices, availability, counts, dates or claims; banned sales vocabulary; no em or en dashes; renderings carry "Artist's perspective"; planned amenities never look finished; Cerulean SHOP is never an HOA amenity.
- Inquiry prompt: after 5 seconds of visible time on flagship pages only, never steals focus, never blocks the page, always closable, purpose stated plainly.
- Exactly two flagships on the home page; homes (towers, mid-rise, townvillas, house models) live inside their parent project page.
- No prices, reservation, payment, calculator or visitor accounts, ever.
- Production build hides every home until Advertisement Approval numbers arrive; the preview build shows them under a "Preview only" banner.
- Undecided: official logo and colors (client is uploading the logo), approved copy, contact details, photo labelling (rendering or actual photo).

## Brand Commitments
Keep the Century Properties name and the "Sales Division" identity, and the two flagship projects. Colors, type, layout and imagery treatment are open for replacement (confirmed with the client). Standing preference (chosen by the client at the direction round): a conventional, premium property site executed at full fidelity, with Toll Brothers as the craft bar for model pages, plan browsing and enquiry flow. The official logo (leaf green and deep teal-green, supplied 2026-12-12 as `public/brand/`) is being used and and, when it arrives, its colors win over any palette chosen here. The sites must never read as the developer's corporate site.

## Evidence on Hand
Real developer renderings and photos extracted from the supplied PDFs (60 processed images in `public/images/`, listed in `scripts/image-manifest.mjs` with source page and category), typical floor plans for Mykonos, The Marina, The Coral and The Isla, a location map for Azure North, license numbers (Mykonos LTS 0001379, Cerulean TLTS 116), published travel times. Absent and not to be fabricated: prices, testimonials, availability, brochures, videos, official logo (pending), Advertisement Approval numbers.

## Product Principles
1. The photography and the plans do the selling; the interface stays out of their way.
2. Specifics over adjectives: facts from the developer documents, never plausible fakes.
3. A visitor is never tricked, gated or hurried; asking for a number is honest and optional.
4. Mobile first: both homes and the inquiry path must work one-handed at 360px.
5. Regulatory honesty is part of the design, not fine print to hide.

## Accessibility & Inclusion
WCAG 2.1 AA (spec section 13.1): semantic landmarks, visible focus, keyboard-operable navigation and prompt, reduced motion respected, touch targets 44 to 48px.
