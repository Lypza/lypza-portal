# LYPZA engagement kit — PDF drawing spec (v6, dark)

Source: Design canvas "engagement kit" v6 (artboards `project/*.dc.html`), plus
`delivery-kit/DESIGN_SYSTEM.md` and `assets/lz-docs.css`. The artboards are 816 px wide
(US Letter at 96 dpi), so **1 px = 0.75 pt**. Values below are in pt for pdf-lib
(origin bottom-left in pdf-lib; fractions here are measured from the TOP-LEFT).

## Page
- US Letter 612 × 792 pt. Dark ground on every page.
- Side margin 54 pt (72 px) for all body content. Header and footer bands run full bleed.
- Body content starts 30 pt below the header band; footer band sits 42 pt below content.
- (The print token set in `lz-docs.css` is a LIGHT variant, `@page` margin 0.55in; this spec follows the v6 dark artboards.)

## Colours
| Role | Hex |
|---|---|
| Page background | `#0b0d0f` |
| Surface / panel (tables, control block, footer band) | `#111417` |
| Table header row, code bg | `#15191c` |
| Header band gradient | `#111417` (top) → `#0b0d0f` (bottom) |
| Text primary (ink) | `#e8edef` |
| Text secondary (muted) | `#9aa4ab` |
| Text faint (legal line) | `#6f7a82` |
| Accent terracotta (rules, markers) | `#9e5539` |
| Link / heading tail | `#c27152` |
| Bronze | `#a87a40` |
| Purple | `#962a96` |
| Blue | `#33507a` |
| Hairline | white @ 8% (≈ `#1e2123` on bg) |
| Table row rule | white @ 6% |
| Logo chip | `#bfb8ad` |

## Fonts
Poppins (400/500/600/700) for text; Geist Mono for eyebrow/labels/ids (header/footer
mono uses Consolas/Menlo — substitute Geist Mono or Courier). Fallback Helvetica.
| Element | Face | Size | Colour / notes |
|---|---|---|---|
| Title (h1) | Poppins 700 | 36 pt (48 px), lh 1.2 | ink; tail in `#c27152` |
| Eyebrow | Geist Mono 500 | 9 pt, UPPERCASE, tracking 0.12 em | muted; 5.25 pt square `#9e5539` before it, 6 pt gap |
| H2 | Poppins 700 | 21 pt (28 px), lh 1.2 | ink + terracotta tail; see below |
| H3 | Poppins 600 | 15 pt | ink |
| Body | Poppins 400 | 12 pt (16 px), lh 1.6 | ink |
| Table header | Geist Mono 500 | 8.8 pt, UPPERCASE, tracking 0.08 em | muted |
| Table cell | Poppins 400 | 11.3 pt | ink |
| Field label | Geist Mono 500 | 7.2 pt, UPPERCASE, tracking 0.1 em | muted |
| Field value | Poppins 400 | 10.3 pt | ink |
| Head doc-id | mono 9 pt, tracking 0.18 em, UPPERCASE | muted; line above in `#c27152` |
| Footer links | mono 9 pt, tracking 0.08 em | `#c27152` |
| Legal line | mono 8.25 pt, tracking 0.16 em, UPPERCASE | `#6f7a82` |

Dual-colour headings: split at last colon, else before last " and "/" & ", else after last
comma, else the last word (two if short). Head in ink, tail in `#c27152`.

## Header band (full width, top of page 1)
- Height ≈ 112 pt (150 px). Fill: vertical gradient `#111417` → `#0b0d0f`.
- Top rule 2.25 pt (3 px), horizontal gradient: `#9e5539` 0% → `#a87a40` 35% → `#962a96` 68% → `#33507a` 100%.
- Bottom hairline 0.75 pt white @ 8%.
- Inner padding: 21 pt top, 54 pt sides, 19.5 pt bottom.
- Row 1 (vertically centred): LEFT wordmark chip; RIGHT doc-id, right aligned
  (line 1 section e.g. "03 · DELIVERY" in `#c27152`, line 2 "06 STATUS REPORT" in muted; 4.5 pt between).
- Chip: rounded rect r 4.5 pt, fill `#bfb8ad`, padding 4.5 pt v / 7.5 pt h, wordmark image height 19.5 pt
  (26 px; width by aspect 600:106 ≈ 110 pt) → chip ≈ 125 × 28.5 pt, at x 54 pt.
- Row 2, 10.5 pt below: "[CLIENT] · [ENGAGEMENT ID] · REV [X.Y] · [DATE]", mono 9 pt, tracking 0.14 em, muted.
- Angled geometry (stroke 0.75 pt, no fill), in band coords as fractions (x of page width W, y of band height H, from top):
  - (0.588W,0) → (1.0W,0.80H) bronze @ 60% (`#a87a40` α .6)
  - (0.662W,0) → (1.0W,0.613H) purple @ 45%
  - (0.735W,0) → (1.0W,0.427H) `#c27152` @ 22%
  - (0.515W,1H) → (0.784W,0) white @ 6%
  - (0.613W,1H) → (0.882W,0) white @ 6%
  - (0.711W,1H) → (0.980W,0) white @ 5%
  - circle centre (0.858W, 0.267H), r 34.5 pt, stroke white @ 7%; filled dot r 2.25 pt `#9e5539` at same centre.
  (SVG uses non-uniform scaling, so the circle is approximate; draw it as a circle.)

## Control block (below title)
- Panel `#111417`, 0.75 pt hairline border, radius 3 pt, padding 7.5 × 9 pt, 3-column grid, 8 pt gaps.
- Six fields: Client · Engagement · Version · Date · Prepared by · Classification.
- Each: label (mono caps, muted) on its own line above value.

## Section heading (H2)
- 0.75 pt top hairline (white @ 8%) spanning content width, 7 pt above text.
- 2.25 pt (3 px) left bar in blue `#33507a`, text indented 7.5 pt.
- Numbered: "1. Overall" with tail in terracotta-link.

## Tables
- Container fill `#111417`, 0.75 pt border white @ 8%, corner radius 9 pt (12 px), width = content width.
- Header row fill `#15191c`; bottom rule 0.75 pt purple @ 45% (`#962a96`).
- Row rules 0.75 pt white @ 6%; no rule under last row. No zebra shading.
- Cell padding 4.5 pt v / 6 pt h, text top-aligned.

## Callout / blockquote
Fill `#111417`, border white @ 8%, left bar 2.25 pt `#9e5539`, radii 12/0/12/12 pt.

## Footer band (full width, end of document / last page)
- Fill `#111417`; top rule same 4-colour gradient 2.25 pt; padding 22.5 pt top, 54 pt sides, 21 pt bottom. Height ≈ 120–135 pt.
- Geometry (stroke 0.75 pt, band height H≈90 pt): (0,1H)→(0.368W,0) blue @ 60%; (0.074W,1H)→(0.441W,0) `#c27152` @ 22%;
  horizontal (0,0.5H)→(W,0.5H) white @ 4%; (0.637W,1H)→(1.0W,0.083H) white @ 5%.
- LEFT signature row: circle mark image 42 × 42 pt (56 px), 12 pt gap, then text:
  "Best regards," (Poppins 9.75 pt, muted) / "Frederick Ainoo, PhD" (Poppins 600, 11.25 pt, ink) /
  "LYPZA LLC" (11.25 pt ink) / "Design, digital delivery, data, risk, policy and AI governance" (9.4 pt muted). Line height 1.6.
- RIGHT, right aligned, mono 9 pt, lh 1.9, `#c27152`: lypza.com / Client portal / office@lypza.com.
- Legal row 15 pt below, 0.75 pt hairline above (9 pt gap): left "[CLIENT] · CONFIDENTIAL",
  right "06 STATUS REPORT · PAGE [N]" (mono 8.25 pt caps, `#6f7a82`).
- A chip-wordmark variant may also be placed in the footer (same chip spec, height 19.5 pt) when the signature is not shown.
- Pre-footer tagline (in body): "LYPZA · lypza.com · Design, digital delivery, data, risk, policy and AI for capital programs and regulated organizations." mono 8.25 pt muted, hairline above.

## Logos
- `lypza-wordmark.png` 600 × 106 px, black letters on a muted stone ground (opaque, whites toned to `#bfb8ad`) — always on the `#bfb8ad` chip.
- `lypza-mark.png` 196 × 196 px, RGBA circle — draw at 42 pt.
