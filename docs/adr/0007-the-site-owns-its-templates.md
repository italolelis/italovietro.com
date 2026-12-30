# ADR-0007: The site owns its templates, styles and scripts

## Status

Accepted — 2026-12-30

Carried out in steps, one pull request each (#337 to the one that removed `themes/LoveIt/`). One is left: joining each rule in `assets/css/base/` with the rule of ours that undoes it.

## Context

The site was built on LoveIt, a general-purpose Hugo theme, and changed by overriding it: a file under `layouts/` or `assets/css/` replaces the theme's file of the same path. Over time the overrides became the site. The masthead, the Entry, the home page, the Episode pages, the type and the colours are all ours, and what LoveIt still supplied was mostly a cost:

- **Visitors download what no page uses.** Every page loads Font Awesome for fifteen icons, animate.css for a header that slides, and a 925-line script most of which is for search, maths, maps, diagrams and comments the site does not have. Every post loaded lightGallery; three pictures in one post used it.
- **Rules exist to undo rules.** Several of our styles do nothing but cancel one of LoveIt's.
- **Its defaults arrive uninvited.** Theme bumps switched on share buttons nobody chose, twice. Its placeholder publisher name, demo mockup and sample tag pages were all published here at some point, and the gate grew assertions against them.
- **A bump is work, not help.** An override is a copy, so each bump means comparing every copy with its new original.

## Decision

**The site has its own templates, styles and scripts, and no Hugo theme.**

- The look stays the same. A layout changes only when keeping the old one would take a workaround, or when the old one is itself a defect.
- Class names still in use stay. Renaming them is risk with nothing in it for a visitor.
- What is copied from LoveIt keeps its MIT notice, and the icon shapes taken from Font Awesome Free are credited (CC BY 4.0).

**No third-party CSS or JavaScript library, without an ADR that says why.** The browser does the job now: lazy images, copying, `<details>`, inline SVG. Vercel's analytics scripts are the one exception, and predate this. The gate enforces it once the last library is gone, by failing if `/lib/` is published.

## Considered options

1. **Keep overriding LoveIt.** Rejected: all of the costs above, in return for updates to features the site has turned off.
2. **Move to a smaller theme.** Rejected: the same arrangement with a different upstream, and every page would have to be fitted to it again.
3. **Vendor LoveIt whole and prune later.** Rejected: it removes the submodule and none of the weight, and "later" is where pruning goes to wait.
4. **Leave Hugo.** Rejected: nothing here is Hugo's fault.

## Consequences

- Bugs in the header, the Contents box or the code blocks are ours to fix. There is no upstream to wait for.
- A Hugo deprecation has to be fixed here. `scripts/build.sh` fails on the warning, so it is found at the upgrade.
- **Theme** means the reader's light or dark choice from now on, and nothing else (see `CONTEXT.md`). LoveIt is called LoveIt.
- While the work lasted, a script (`scripts/compare/`) compared the site with the build before it, by screenshot and by behaviour. It went when LoveIt did; it is in the git history if a change this size comes again.
