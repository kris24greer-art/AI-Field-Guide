---
name: studio-demo-website
description: Design and build high-converting, single-page local business and client demo websites across two domain-matched archetypes — (A) Visual Craft Studios (detailing, remodeling, landscaping, custom fabrication) with obsidian-and-stone surfaces, interactive scope blueprints, pixel-locked before/after sliders, zoom-and-pan portfolios, and live estimators; and (B) Calm Advisory & Trust-First Practices (CPA/tax firms, law offices, wealth advisors, clinics) with warm alabaster-and-linen editorial surfaces, serif typography, transparent starting fees, named partner headshots, 20-minute call slot pickers, and a proper interactive Encrypted Client Portal modal.
---
# Studio Demo Website System

Use this skill to design, build, visually verify, and package conversion-ready
local service and professional practice demo websites. Always pick the archetype
that matches how real buyers decide in that industry — **never force tactile
gadgets onto a trust-first advisory firm, and never make a visual craft studio
look generic.**

For ready-to-drop CSS tokens for both archetypes, read
[references/design-tokens.css](./references/design-tokens.css). For detailed
component contracts, Client Portal specs, partner headshot WebP cropping, and
zip packaging scripts, read
[references/component-patterns.md](./references/component-patterns.md).

## 0. Pick the Right Archetype First

| Signal | **Archetype A: Visual Craft & Precision Studio** | **Archetype B: Calm Advisory & Trust-First Practice** |
|---|---|---|
| **Best for** | Auto detailing/PPF, remodeling, landscaping, custom fabrication, architecture, med spas | CPA & tax firms, law offices, wealth management, insurance, medical/dental practices |
| **Buyer mindset** | Wants to see physical finish quality, coverage zones, and price tradeoffs | Wants quiet authority, human warmth, clarity, zero jargon, and someone they trust |
| **Palette & type** | Alternating Obsidian (`#0a0b0d`) + Honed Stone (`#f2f3f0`), `Space Grotesk` + `Inter`, 1 bold accent | Warm Alabaster (`#faf9f6`) + Soft Linen (`#f2f0ea`) + 1 deep heritage anchor band (e.g. Deep Evergreen `#142923` / `#1e5645`), `Newsreader` serif + `Inter` |
| **Interaction posture** | Rich visual inspection tools (SVG scope map, pixel-locked Before/After slider, `1x`/`2x`/`3x` zoom lightbox, live price estimator) | **Restrained & calm — zero gimmicks**: NO drag sliders, NO clickable SVG blueprints, NO multi-toggle fee calculators, NO zoom lightboxes. Put interactive depth inside an optional **Client Portal modal** and a simple **20-minute call slot picker** |

---

## 1. Shared Craft & Hygiene Rules (Both Archetypes)

- **Strict 2-Font Architecture**: Never load a 3rd monospace font; use
  `font-variant-numeric: tabular-nums` (`.tabular`) for prices, dates, phone
  numbers, and hours. Keep body prose `>= 14px` (`16px` base body, `14px`
  secondary).
- **Zero Decorative Clutter**:
  - Never add decorative non-interactive chips, pills, or category badges over
    photos or cards.
  - Never prefix non-sequential headings or cards with `01`, `02`, or Roman
    numerals.
  - Use sentence case for all navigation links, tab controls, table headers, and
    buttons.
  - Keep copy direct and plain-spoken with **zero em-dashes (`—`) or spaced
    en-dashes (` – `)** in rendered UI copy (use middle dots `·`, colons, or
    clean sentences).
  - Use explicit CSS transition properties (`.t-surface`, `.t-transform`,
    `.t-width`); never use `transition: all` or `transition-all`. Honor
    `@media (prefers-reduced-motion: reduce)`.
  - Limit each section to **at most one primary CTA button**. Never put
    `overflow-x-auto` on segmented controls (use responsive `grid` ->
    `sm:inline-flex`).
- **Centralized Brand Data**: Keep all business identity, phone, address,
  services, fees, team members, reviews, FAQs, and slots in a single data module
  (`src/data/studioData.ts` or `src/data/firmData.ts`) for fast rebranding.

---

## 2A. Archetype A — Visual Craft & Precision Studio (7 Sections)

Use when physical finish quality and tactile inspection drive the sale:

1. **Borderless Header & Full-Bleed Hero (`#top`, Obsidian)**
   - Fixed single-line desktop header (`bg-transparent` at `y = 0`, frosted
     obsidian once scrolled): bold wordmark, 4–5 sentence-case nav links,
     click-to-call `tel:`, and one primary button (`Book or quote`).
   - Edge-to-edge `min-h-[100dvh]` photography bleeding to `y = 0`, generous
     left negative space for monumental display type, `<= 25` words of copy, and
     one CTA. No floating KPI cards or 50/50 split.
2. **Interactive Visual Scope / Coverage Map (`#coverage`, Obsidian)**
   - Crisp interactive vector SVG blueprint tailored to the domain where every
     zone is clickable, hoverable, and keyboard focusable.
   - Inline **Zone Inspector bar** beneath the SVG with 1-click tier upgrade
     when inspecting an uncovered zone, plus a CTA carrying state to `#estimator`.
3. **Proof: Pixel-Locked Before/After Slider & Zoomable Portfolio (`#transformations`, Obsidian)**
   - Exact-frame before/after pairs only (generated via image-to-image editing
     locking camera/background), stacked in DOM so switching never flashes.
   - Filterable multi-subject portfolio opening a fullscreen obsidian lightbox
     with **`1x` / `2x` / `3x` zoom**, click-to-zoom, clamped drag-to-pan,
     keyboard arrows, and `Escape` close.
4. **Plain-English Comparison Table & Buyer FAQs (`#guide`, Stone)**
   - Side-by-side comparison answering real buyer tradeoffs + 6-question FAQ
     accordion.
5. **Live Package & Price Estimator (`#estimator`, Obsidian)**
   - Project/vehicle size multiplier, primary tier, finish/prep options, and
     checkbox add-ons with live itemized low-to-high range (`.tabular`),
     turnaround days, and CTA carrying scope into `#quote`.
6. **Reviews, Sequential Process, Credentials & Offline Map (`#reviews`, Stone)**
   - Hairline editorial review grid, sequential 3-step process, 2x2 facility
     credentials, and an offline dark architectural SVG street-grid map.
7. **Two-Path Quote & Quick Booking + 1-Click Intake Demo (`#quote`, Stone)**
   - 2-tab switcher (`Custom project quote` with local photo upload vs. `Quick
     fixed-price booking`), plus an understated 1-click `Preview sample intake`
     trigger opening the confirmation view with an expandable automated SMS +
     CRM ticket preview.

---

## 2B. Archetype B — Calm Advisory & Trust-First Practice (6 Sections + Client Portal)

Use for CPAs, tax advisors, attorneys, wealth managers, and local medical/dental
practices where **calm credibility, warmth, and zero information overload** win
clients:

1. **Whisper-Quiet Seasonal Bar, Light Editorial Header & Split Hero (`#top`, Warm Alabaster `#faf9f6`)**
   - Slim deep-heritage announcement strip above the sticky header with a quiet
     **`Client Portal`** button on the right (and inside the mobile menu + footer).
     Set `section[id] { scroll-margin-top: 120px; }` so anchor links clear both bars.
   - Light sticky single-line header: serif firm wordmark, 4 calm links
     (`Services & fees`, `Who we serve`, `Our team`, `FAQ`), visible tap-to-call
     phone, and one primary button (`Schedule a call`).
   - **Calm 2-column Editorial Split Hero** with framed `4:3` office photo.
2. **Plain-English Services & Transparent Starting Fees (`#services`, Soft Linen `#f2f0ea`)**
   - Three airy editorial columns with transparent starting fees, fixed written
     quote policy, and quiet `Inquire` links pre-selecting the topic in `#contact`.
3. **Who We Serve & 3-Step Onboarding (`#who-we-serve`, Warm Alabaster `#faf9f6`)**
   - 4 local client profiles paired with 3 calm numbered onboarding steps.
4. **Named Advisors & Credentials (`#team`, Deep Heritage Evergreen `#142923`)**
   - 2x2 grid of senior partners with circular WebP headshots
     (`public/images/partners/*.webp`), credentials, client focus, and human bio.
5. **Local Client Stories & Plain-English FAQ (`#faq`, Soft Linen `#f2f0ea`)**
   - Three regional client quotes + concise 5-question FAQ accordion.
6. **Calm Consultation Request with 20-Minute Call Slot Picker (`#contact`, Warm Alabaster `#faf9f6`)**
   - Direct contact info + warm-paper offline SVG map + single 1-step
     consultation card with meeting format toggle, 4 upcoming 20-minute call
     slots, and quiet `Preview confirmation screen` demo link.
7. **Proper Encrypted Client Portal Modal (`ClientPortalModal`)**
   - Sign-In view (`Explore demo portal`) + Client Vault workspace (assigned
     partner, chronological 4-step tracker, Documents + sample PDF upload,
     Returns & E-Sign, Invoices with ACH/card demo state).

---

## 3. Asset Production & Verification Checklist

1. **WebP Optimization**: Convert all photography in `public/images/` (including
   `360x360` partner portraits in `public/images/partners/`) to `.webp` (quality `86`, `chmod 644`).
2. **Static Audit**: Run `npm run typecheck && npm run build` and verify zero
   matches for `—`, ` – `, `transition-all`, `transition: all`, or dead unused files.
3. **Browser Visual QA** (Desktop `1440x900` + Mobile `390x844`): zero console
   errors, zero failed network requests, zero horizontal overflow.
