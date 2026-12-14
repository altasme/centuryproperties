# Source notes: developer documents used for the seed content

These are the developer marketing documents the client supplied on 2026-12-12. The PDFs are **not** committed (the Cerulean deck alone is 46 MB). Keep them in the client's shared drive; `scripts/extract-images.sh` and `scripts/process-images.mjs` rebuild `public/images/` from them.

| Code | Document | Release | Pages | Audience |
|---|---|---|---|---|
| CER-DECK | TLS Deck, Cerulean Residences (updated with Isla) | 13 July 2026 | 43 | Sales presentation |
| CER-FLY | TLS Flyer, Cerulean Residences (Isla included) | 13 July 2026 | 2 | Public flyer |
| AZN-DECK | Sales Deck, AZN Mykonos and Waterpark Launch | February 2025 | 46 | Sales presentation |
| AZN-BIFOLD | Bi-fold Flyer, AZN Mykonos and Waterpark Launch | February 2025 | 2 | Public flyer |
| AZN-SINGLE | Single Flyer, AZN Mykonos and Waterpark Launch | February 2025 | 1 | Public flyer |
| AZN-FAQ | FAQs, Launch AZN Mykonos | February 2025 | n/a | **Internal sales training only** |

## 1. Facts taken into `src/content/seed.ts`

### Azure North
- Location string: North Luzon Expressway (NLEX) corner Jose Abad Santos Avenue, Brgy. San Jose, San Fernando City, Pampanga (AZN-BIFOLD).
- Developer line on AZN materials: Century Limitless Corp., a subsidiary of Century Properties Group (AZN-BIFOLD). **Differs from spec v1**, which said "Century Properties Group".
- Mykonos Tower: 12 storeys, first building of the Phase 2 mid-rise enclave; Studio 26.34 to 28.15 sqm, 1 Bedroom 44.33 sqm; typical floor plans; standard bare deliverables list (AZN-BIFOLD, AZN-DECK). Closes most of ★C4.
- Mykonos License to Sell No. 0001379, completion date December 2028 (AZN-BIFOLD fine print). AA number not shown anywhere: ★G3 stays open.
- Amenities described as existing: man-made beach, wave pool, beach pool and bar, clubhouse with lobby, lounge, gym and roof deck, function rooms (AZN-DECK).
- Phase 2 amenities described as upcoming: Azure North Waterpark (slides and rides, water playground, lifeguard watchtower, changing rooms with lockers and showers), basketball court, pet park, kids' playground, gazebo and al fresco retail (AZN-DECK). All shipped with the "Upcoming" chip.
- Travel times from AZN-BIFOLD and AZN-DECK, including Clark International Airport **15 to 20 minutes**.
- Interiors: inspiration images for studio and one-bedroom units, labelled as inspiration because units are delivered standard bare.

### Cerulean Residences
- Temporary License to Sell No. Region 4A - TLTS - 116; target completion January 30, 2030 (CER-FLY fine print). AA number and TLS validity date not shown: ★G3 stays open.
- **The Isla (July 2026 release):** 3 bedrooms, floor area 90.65 sqm, lot area 132 to 203 sqm, with carport. This closes the three ★C2 questions in spec v1 (bedroom vs study, missing carport, areas identical to The Coral).
- The Marina 77.80 sqm (lot 84 to 194); The Coral 88.07 sqm (lot 108 to 189) with a study convertible to a small bedroom; room lists and ground and second floor plans for all three models (CER-DECK).
- Features on every model: EV charger provision, two-car garage, perimeter fence and gate, layout designed for future expansion (CER-DECK).
- Architecture: bold contemporary design, single-slope asymmetrical roof, modern minimalist lines (CER-DECK).
- Pillars Sleep, Swim, Sports, Shop; Shop is Century Lifepark, a commercial and leasing asset outside the HOA (CER-DECK). Kept as a pillar with its ownership note, never as an amenity.
- Amenities by zone, Active, Meditative, Immersive (CER-DECK). All shipped as "Planned".
- Location: expressways, malls, schools, hospitals with travel times (CER-DECK).
- Info Center, Show Village and model homes on Arnaldo Highway (CER-DECK). This supports the "visit" prompt wording for Cerulean only (★C12, per project).

## 2. Deliberately not used

- **Anything only in AZN-FAQ** (internal training): association dues, guest fees, parking ratios, units per floor, construction start dates, buyer profiles.
- **Prices, payment terms, promos, reservation fees** in any document (spec §12).
- **Investment language** from CER-DECK: "the next wave of value", "foundational price", "guarantees lasting value", "optimal time to invest" and similar. Banned by spec §6.4.
- **Third-party "coming soon" claims** (future university campuses near Cerulean).
- **Images marked "Image created with A.I."** on the AZN flyers, and lifestyle shots of posed models (CER-DECK pages 3, 7, 9, 16 to 18; AZN-DECK pages 32, 45). Spec §6.4 and §12.8.
- **Official developer domains and contact details** (project and corporate websites, corporate inbox). Our sites must not read as the corporate channel (★G1).

## 3. Conflicts with spec v1 (resolved in v2, client to confirm)

| # | Spec v1 | Source document | Used now |
|---|---|---|---|
| 1 | Azure North developer line "Century Properties Group" | Century Limitless Corp., a subsidiary of Century Properties Group (AZN-BIFOLD) | Source wording |
| 2 | Isla: 2 bedrooms + flexible room, 88.07 sqm, lot 108 to 189 | 3 bedrooms, 90.65 sqm, lot 132 to 203, with carport (CER-FLY, CER-DECK, July 2026) | Source, newer release |
| 3 | Clark International Airport 40 to 50 minutes | 15 to 20 minutes (AZN-BIFOLD) | Source; flagged for ★C15 re-confirmation |
| 4 | "Approximately 8 hectares" | "7.8-hectare masterplan" appears only in AZN-FAQ (internal) | Spec wording kept; client to confirm the public figure |
| 5 | "Waterplay Park" | "Azure North Waterpark" and a separate "Azure North Playpark" with the basketball court (AZN-SINGLE, AZN-BIFOLD) | Source naming |
| 6 | Lap pool listed as available | Not shown in the 2025 amenity list | Shown with no status chip until confirmed |
| 7 | Mykonos sizes unknown (★C4) | Studio 26.34 to 28.15 sqm, 1BR 44.33 sqm | Source |

## 4. Images

`scripts/image-manifest.mjs` lists every image used, its source document and page, category (which drives the "Artist's perspective" or "Actual photo" label), and alt text. Category choices were made by eye and must be confirmed by the client at ★G6, in particular which Azure North photos are actual photos.

- **Developer page used as a source (2026-12-14, at the client's request):** `century-properties.com/residences/azure-north`. Taken from it: six images (Townvillas render, Mykonos render, three tower and estate photos, a balcony pavilion photo), the **Clark International Airport time of 40 to 50 minutes** (this resolves the open question: the February 2025 flyer said 15 to 20; the developer's current page and travel list say 40 to 50), "Pre-selling" for the Townvillas, the Mykonos "intimate, low-density" line and the "first and only beachfront residential towers in Pampanga" line (both worded as the developer's own description). The page also confirms the estate is about 8 hectares. **Left out on purpose:** "award-winning" and the award image, "Remaining units are available at Barbados Tower" (availability), "Remarkable price" and the "Why Invest" block (banned investment wording), the four YouTube videos (one is from June 2024), and anything from the developer's other projects. **Not used yet:** the developer's "AZN Project Update as of September 2026" PDF (6 MB, hosted on their site); the site has no brochure download button yet, so adding it is a small feature if the client wants it.

- **Developer Cerulean page used as a source (2026-12-14, at the client's request):** `century-properties.com/residences/cerulean-residences`. Taken from it: higher resolution (2560 wide) exterior renders for The Marina, The Coral and The Isla, a sharper lap pool render (the old one was 612 pixels), a sharper landscaped park render, and the central amenity aerial. Facts on that page match ours for the Marina, the Coral, travel times, amenities and the four S's. **Conflict, kept ours:** the page still lists The Isla as 2 bedrooms plus a study, 88.07 sqm, lot 108 to 189 sqm (a copy of The Coral). We keep the July 2026 release (3 bedrooms, 90.65 sqm, lot 132 to 203 sqm), which is newer; tell the client their web page is out of date. **Left out on purpose:** the lifestyle photos of people (athletes, a meditating woman, children in the water; they look stock or AI-made), "lasting value and exceptional growth potential", the floor plan images (we already have separate floor plans from the deck), and its small unlabeled location map. **No retail image exists there either,** so the Shop card still needs Lifepark renders from Century.

- **Update to the Cerulean source note (2026-12-14, on the client's instruction):** the developer's people and lifestyle photos are now used: runner (Jogging track), gym, billiards hall, archery, pebble walk (Landscaped parks), wave pool, splash play and waterslides on the amenity cards, plus the yoga lawn, park and wave pool in the gallery. Several carry a small star mark in a corner (an image generator's watermark), which points to AI-made images, so they conflict with spec rule 12.8 (no fabricated imagery or people). Kept on the client's decision; the mark is not cropped out. The developer's location map is now the Cerulean map (road and area labels, numbered dots with no key on the image). A "Move up, live better." section shows the developer's four LIVE lines as attributed quotes (growth potential wording only as the developer's own words, per spec 7.3). Azure North's "Why Invest" block stays out because it leans on price talk.
