# ADR-0008: The cobogó look

## Status

Accepted — 2026-12-30

Supersedes [ADR-0001](./0001-amber-accent-colour.md) (the accent's values) and [ADR-0003](./0003-logo-redrawn-as-vector.md) (the mark). Amends [ADR-0002](./0002-no-webfonts.md), [ADR-0004](./0004-one-800px-measure.md) and [ADR-0006](./0006-serif-to-read-sans-to-navigate.md), as set out below. [ADR-0005](./0005-the-site-serves-inbound.md) and [ADR-0007](./0007-the-site-owns-its-templates.md) stand.

## Context

The site reads well and says little about whose it is. Italo asked for something that feels personal, shows the homelab, the coffee and the work at Parloa, and makes a visitor want to know more.

Several looks were mocked up. The strongly coloured ones were rejected as too colourful, and any that leaned on a large portrait were rejected because Italo does not want one. What was asked for instead was neutral and pastel, with one warm colour that comes from Brazil.

A *cobogó* is a pierced block of clay or cement, invented in Recife in 1929, that lets light and air through a wall. It is from the region Italo is from, in clay it is terracotta, and it makes a grid of identical units, which is also what a rack is.

## Decision

**1. The cobogó is the motif.** A page opens beside a small wall of clay blocks, and each section has its own block: a leaf flower for home, a loudspeaker for speaking, a network port for the homelab, a coffee bean for coffee. A short note at the foot of About tells where it comes from, and one link in the footer leads there; no other page explains it. The wall is inline SVG, decorative, and hidden from assistive technology. In dark mode the light comes from inside the wall.

**2. Terracotta is the only strong colour.** Everything else is a chalky neutral or a pastel. The values live in `_tokens.scss`, for both modes. Accent text, measured on every ground it sits on:

| Ground | Light, `#9b4021` | Dark, `#eca183` |
| --- | --- | --- |
| Page | 5.82:1 | 8.23:1 |
| Sand | 5.11:1 | 7.39:1 |
| Blush | 4.90:1 | 6.26:1 |
| Sage | 4.96:1 | 5.97:1 |
| Sky | 5.06:1 | 6.11:1 |

The clay used for filled areas, `#a84826`, is not used for text on a pastel: it measures 4.27:1 on blush.

**3. Two fonts, served from this site.** Wix Madefor Display for headings and everything you navigate by, Literata for running text. ADR-0002's reasons against a third-party font host are untouched: no Google Fonts request, and the gate's assertions on those hosts stay. What changes is its refusal of a self-hosted font. Code keeps the system monospace stack.

What a first visit downloads is two files, about 41 KB: Wix Madefor Display as one variable file (20 KB) and Literata at its regular weight (20 KB), both cut to Latin. The italic and the semibold are files of their own, about 21 KB each, and a browser fetches one only on a page that uses it. Literata's variable file with its optical sizes is 86 KB, and was rejected for that.

**4. Serif to read, sans for headlines too.** ADR-0006 gave headlines the serif. They move to the sans, so the serif means one thing: running text. `_typography.scss` still owns the stacks and the scale.

**5. The Measure is for reading; a page may be wider.** Running text stays within the Measure. A list, a photo or a wall may use a container of 1200px. A page keeps one left edge, which was the defect ADR-0004 fixed.

**6. The mark is the cup block:** a clay block whose opening is a coffee cup made of three stacked servers, with two cobogó leaves for steam. Small sizes use the drawing without the server lights.

**7. Homelab and Coffee are pages from the start,** in both languages, reached from the home page and About. The menu stays at five sections. They are in Italo's first person, edited from Italo's own answers, and Italo approves every word. The homelab page never names an address, a hostname, a domain, a version, or how the network is secured or reached.

## Alternatives considered

- **Keep amber and the current layout, add photos.** Rejected: it does not make the site look like anyone's in particular.
- **A stronger, multi-colour palette.** Rejected by Italo.
- **A rack, a coffee label or a desk as the motif.** Each covers one interest. The block carries all of them, one pattern at a time.
- **System fonts.** They would keep ADR-0002 whole, but the headings would differ on every platform, and they carry much of the look.

## Consequences

- **The site stays fast, and that is asserted.** The two fonts are preloaded and shown with `font-display: swap` over a fallback adjusted to their metrics, so text is readable at once and does not jump. No library and no third-party request is added. The gate holds a limit on what the fonts, the stylesheet and the scripts weigh.
- The gate asserts today that no `.woff2` is published, that the serif stack appears once, that the standalone logo is `#c2680a`, and that several columns are 800px. Each is changed in the pull request that changes the behaviour, not removed ahead of it.
- Every page changes at once for a visitor, so the work gathers on a branch and reaches `master` in one merge.
- `CONTEXT.md` gains *Cobogó* (the wall) and *Block* (one unit of it), and its entries for Accent and Measure are updated.
