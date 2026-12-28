# Interactive Component Patterns & Build Scripts

Reference specs for both **Archetype A (Visual Craft Studio)** and
**Archetype B (Calm Advisory & Trust-First Practice)** modules, image helpers,
and packaging scripts used in the `studio-demo-website` system.

---

## Part I — Archetype A (Visual Craft Studio) Patterns

### 1. Clickable SVG Scope / Coverage Blueprint

- Maintain a typed union of addressable zones (e.g., `PanelZoneKey` for cars,
  `RoomZoneKey` for interiors, `YardZoneKey` for landscaping) and a lookup map
  with `{ label, wearNote, minTier, minTierLabel }`.
- Give each SVG `<path>` / `<rect>` / `<ellipse>`:
  - `role="button"`, `tabIndex={0}`, `aria-label`
  - `onMouseEnter`, `onFocus`, `onClick`, and `Enter`/`Space` `onKeyDown`
  - Explicit inline CSS transition on `fill` and `stroke` (`180ms cubic-bezier(0.22, 1, 0.36, 1)`)
  - Crisp `#ffffff` stroke (`strokeWidth: 2.4`) on the currently inspected zone
- Render an inline **Zone Inspector bar** directly inside the blueprint card:
  - Left: inspected zone label + 1-sentence wear/benefit note.
  - Right: if covered in active tier -> `"Protected in <Tier>"`; if uncovered ->
    an inline button `"Not in <Tier>. Switch to <minTierLabel>"` that upgrades
    the tier in 1 click.

### 2. Pixel-Locked Before/After Slider + Zoom & Pan Lightbox

- **Slider**:
  - Mount all Before and After images upfront inside `absolute inset-0` layers
    toggled with `opacity-100` / `opacity-0` so tab switches never flash.
  - Clip the Before layer with `clipPath: inset(0 ${100 - position}% 0 0)`.
  - Support pointer capture (`setPointerCapture`), keyboard `ArrowLeft`/
    `ArrowRight` (`role="slider"`), and a synced `<input type="range">`.
- **Portfolio Zoom & Pan Lightbox**:
  - Wrap each portfolio image in a `cursor-zoom-in` `<button>` with a subtle
    corner `ZoomIn` icon (zero pill badges).
  - Inside the fullscreen modal (`fixed inset-0 z-50 bg-[#0a0b0d]/95 backdrop-blur-md`):
    - Lock `document.body.style.overflow = 'hidden'` while open and restore on
      unmount.
    - Support `1x`, `2x`, `3x` segmented zoom buttons, `-`/`+` buttons, and
      clicking the photo to toggle `1x` <-> `2x` centered on click coordinates.
    - When `zoom > 1`, drag-pan with `touch-none` and `translate3d(x, y, 0) scale(zoom)`
      clamped to `±((zoom - 1) * stageDim / 2)`. Disable CSS transform
      transition during active drag; re-enable `t-transform` for button zoom
      changes.
    - Reset zoom to `1x` and pan to `(0, 0)` whenever switching items via
      `ArrowLeft`/`ArrowRight` or Previous/Next buttons; close on `Escape` or
      non-dragged backdrop click.

### 3. Live Estimator -> Quote State Handoff

- Keep estimator state in `PackageEstimator`:
  - `sizeClass` (multiplier: `1.0`, `1.14`, `1.24`)
  - `primaryTier` + optional finish/material checkbox upcharge
  - `prepLevel` (radio group)
  - `addons` (checkbox cards)
- Compute itemized line items rounded cleanly to `$10`, display a low-to-high
  range (`totalHigh = Math.round((totalLow * 1.12) / 50) * 50`), turnaround
  days, and warranty summary in `.tabular` numerals.
- On CTA click, pass an `EstimateTransfer` object (`summaryLine`, `priceRange`,
  `selectedScopeLabels`) up to `App`, scroll smoothly to `#quote`, display a
  dismissible `"Estimator build attached"` banner, and auto-check matching scope
  boxes.

### 4. Two-Path Booking & 1-Click Sample Intake Preview

- Split `#quote` with a 2-tab control (`Custom project quote` vs. `Quick
  fixed-price booking`), keeping each path on **one uncluttered screen** (no
  multi-step wizards).
- Support optional local photo upload (`accept="image/*" multiple`, capped at 3
  with `URL.createObjectURL` thumbnails and remove buttons).
- Place an understated `"Preview sample intake"` bar directly beneath the tab
  switcher. Clicking it loads realistic domain values (and a sample local
  `.webp` attachment on the custom quote tab) and switches straight to the
  confirmation state with the expandable **"Preview automated SMS reply &
  studio CRM intake"** drawer open, plus a `"Back to form"` button.

---

## Part II — Archetype B (Calm Advisory & Trust-First) Patterns

### 5. Proper Interactive Encrypted Client Portal Modal (`ClientPortalModal`)

- **Modal Shell & Mobile Fit**:
  - Deep-heritage top bar (`#142923`) over warm alabaster body (`#faf9f6`),
    `max-h-[92vh]`, `overflow-y-auto`, `Escape` and backdrop close.
  - Keep mobile header labels short so nothing clips with `...` at `390px`.
- **Two Views**:
  1. **Sign-In Screen (`max-w-xl`)**: Passwordless email sign-in, `Explore demo portal`, 3 quiet capability cards.
  2. **Client Vault Workspace (`max-w-4xl`)**: Assigned partner card, chronological 4-step stepper (`Engagement` → `Documents` → `CPA review` → `E-Sign & file`), and 3 tabs (`Documents`, `Returns & E-Sign`, `Invoices`).

### 6. Calm 20-Minute Call Slot Picker & Warm-Paper Offline Map

- Compact slot box with `Meeting format` toggle (`Phone or Zoom` vs. local office) + 2x2 grid of 4 upcoming 20-minute slots + quiet `Preview confirmation screen` link.
- Offline SVG neighborhood map matched to the site's palette.
