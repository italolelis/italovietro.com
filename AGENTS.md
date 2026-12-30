# AGENTS.md

Context for AI agents working on italovietro.com — a bilingual Hugo site (writing, reading list, speaking record, About), built by GitHub Actions and hosted on Vercel.

The unusual thing about this repo: **a post-build assertion script decides whether anything ships**, and most non-obvious decisions are already recorded. Read before changing.

## Commands

```bash
git clone https://github.com/italolelis/italovietro.com.git

# Dev server, drafts included. In memory: by default it writes into public/,
# which is where the gate reads.
hugo server -D --renderToMemory   # http://localhost:1313

# Production build + the gate -- RUN THIS BEFORE CALLING ANY CHANGE DONE
./scripts/build.sh && ./scripts/check-build.sh public

# Clear SCSS cache if styles look stale
rm -rf resources/ && hugo server -D --renderToMemory
```

Hugo must be the **extended** build, at the version in `.hugo-version` (CI and Vercel read it; the gate notes a mismatch). `scripts/build.sh` is the only build: it starts from an empty `public/` and fails on any Hugo warning, including a deprecation or a translation missing from one language. There is no test suite, linter, or formatter — `scripts/check-build.sh` is the only automated check, and it is the one that matters.

## Hard rules

- **Never add a Hugo theme, or a CSS or JavaScript library**, without an ADR (ADR-0007).
- **Never import a font from another host, Google Fonts included** — ADR-0002. The two fonts of ADR-0008 are served from this site, and a third needs an ADR.
- **Never add a third-party asset host** — the gate fails on jsDelivr, cdnjs, unpkg.
- **Never reintroduce Google Analytics or the cookie banner** without asking first.
- **Never delete `aliases`** on renamed pages — they are live inbound links.
- **Never strip the long "why" comments** from `config.toml`, `scripts/check-build.sh`, or the overrides. They record what was tried and rejected; they are the project's memory.
- **Never reverse an ADR silently.** If a change contradicts one, say so explicitly.
- **Both languages, every time.** A change to `index.en.md` needs the matching `index.pt-br.md`. Portuguese is written with correct diacritics.
- **Never commit** `public/`, `resources/`, `.vercel/`, `.env*` (all gitignored).
- **Don't claim a change is done** without running the gate.

## Read these first

This repo documents its own decisions. Before anything non-trivial:

- **`CONTEXT.md`** — the domain glossary. When your output names a concept (commit message, issue title, class name, assertion description), use the term as defined there and avoid the synonyms it explicitly rejects: Measure, Greeting, Panel, Band, Shelf, Cobogó, Block, Upcoming, Elsewhere, Entry, Accent, Featured, Episode page, Masthead, Moment, Plate, Speaker kit, Post-build assertion.
- **`docs/adr/`** — eight accepted decisions. Read the ones touching your area:
  - `0001-amber-accent-colour.md` — the accent, and its counted roles
  - `0002-no-webfonts.md` — why no webfont is loaded
  - `0003-logo-redrawn-as-vector.md`
  - `0004-one-800px-measure.md` — one column width, site-wide
  - `0005-the-site-serves-inbound.md` — **read this before any content or layout work.** It decides what the site is for, and therefore what wins: contact is first-class, sharing is part of the product, **what is next outranks what happened**, and every claim about currency must be true because the audience is checking.
  - `0006-serif-to-read-sans-to-navigate.md` — **read this before touching type.** Serif for headlines, the dek and running text; sans for the header, footer, nav, kickers, meta lines, Entry lists, tables and captions. One module, `_typography.scss`, owns the stacks, the scale and the Measure, and no page stylesheet sets a `font-family` of its own.
  - `0007-the-site-owns-its-templates.md` — **read this before touching a template, a script or a stylesheet.** The site was built on LoveIt and no longer is; no third-party library comes in without an ADR. A comment that says "the theme's" means LoveIt's.
  - `0008-the-cobogo-look.md` — **read this before touching the look.** Chalky neutrals and pastels with terracotta as the one strong colour, a wall of clay Blocks, two self-hosted fonts and the cup-block mark. It supersedes 0001 and 0003 and amends 0002, 0004 and 0006.
- **`docs/agents/architecture.md`** — directory map, content and routing map, stylesheets, shortcode contracts, deployment, analytics. Split out of this file to keep it small; read it when you need the layout of things.
- **Source comments** — `config.toml`, `scripts/check-build.sh` and the layouts carry long comments explaining why each non-obvious choice was made, including rejected alternatives. They are the most reliable source in the repo. Read them before "simplifying" anything.

**This file is the single source of agent context.** There is deliberately no `CLAUDE.md`; it was removed after drifting badly. If tooling recreates it, delete it again or reduce it to a pointer here. Do not maintain two descriptions of this repo.

## The build gate

`scripts/check-build.sh` runs ~670 lines of assertions against the generated `public/` directory and gates both PR checks and production deploys. If it fails, nothing deploys.

It asserts on **compiled output** — what a browser actually receives — not on how the source is authored, so it survives file reorganisation and only fails when something a visitor experiences has regressed. A *Post-build assertion* is deliberately not called a test; see `CONTEXT.md`.

Many assertions are **negative** (`nowhere`, `absent_from`), guarding against regressions a careless revert could reintroduce invisibly — a superseded job title, a returning cookie banner, a third-party host, a re-added `"Panel: "` prefix.

**When you add something visible, add its assertion.** That is the established pattern here, and the reason the negative ones exist.

Helpers available: `contains`, `contains_re`/`matches`, `in_order` (a regex over the whole file as one line, for things far apart on a page), `nowhere`, `absent_from`, `exists`, `missing`, `occurs`, `same_count`, `text_has` (a sentence over the page's text with its tags dropped, for one with a link in the middle), and for the stylesheet `rule_sets` / `rule_lacks` (does a rule for this selector set this declaration, matching each selector in a comma list whole; see the note above them in the script), and for colour `token` / `token_constant` / `contrast_of` (a token's value in each mode, and the WCAG ratio of a pair, measured from the compiled values). There is no `nowhere_re`.

Two documented footguns:

- Goldmark's typographer renders `I've` as `I&rsquo;ve`, so a needle containing a straight apostrophe matches nothing and makes an `absent_from` assertion pass **vacuously**. Use an apostrophe-free substring or the generated heading id. The same applies to `&` in headings.
- `--minify` changes attribute shape (`class=entry` vs `class="entry entry--talk"`). Use the regex variants where that matters.

## Content conventions

Blog posts and pages are **page bundles** — a directory holding `index.en.md`, `index.pt-br.md`, and that page's images, referenced relatively (`![alt](image.jpg)`, or `![alt](image.jpg "caption")` for a figure). The build fails on a picture that is not beside the page or has no alt text.

```yaml
---
title: "Post Title"
date: 2026-01-15T10:00:00+00:00
lastmod: 2026-01-15T10:00:00+00:00
draft: false
author: "Italo Vietro"
description: "Brief description for SEO"
tags: ["Engineering", "Leadership"]
categories: ["Engineering"]
---
```

Non-post pages also carry `slug`, and `aliases` where a path changed. Every page needs its own `description`. Posts published elsewhere carry `host:` — see *Elsewhere* in `CONTEXT.md`.

A post's **Masthead** is made from its front matter: the first `categories` entry is the kicker, the `title` the headline, and the dek is the `subtitle` if there is one, else the `description` (which is also the SEO text, so write a `subtitle` rather than bending the description into a dek; a description that is only a copy of the first paragraph prints no dek). "Updated" shows only when the front matter sets a `lastmod` on a later day than `date`, and it reads the front matter, not the commit history: bump `lastmod` when you change what a post says, and not otherwise. See *The masthead* in `docs/agents/architecture.md`.

**What goes in Writing (`content/posts/`) comes from Italo.** A podcast appearance can get an **episode page** in `content/episodes/` instead: chapter by chapter, a summary, the quotes and the lesson, all from front matter. Claude writes those, in the third person, under a disclaimer that says so; the quotes are verbatim from the recording, lightly trimmed with brackets and ellipses, and linked to their second. Never write in Italo's first person anywhere he did not write it. Quotes are transcribed, not remembered; a claim the recording does not support does not go in. Contract in `docs/agents/architecture.md`.

**The speaking page is a list, not a set of write-ups.** Entries are title + venue + date + links, with no description. Voice lives once at the top of the page, next to the invitation. Don't re-add a paragraph per entry.

**Raw HTML in Markdown is refused** (`unsafe = false` in `config.toml`): the build fails on it, and the home page, which used to be a `<div>` and classed paragraphs, is `layouts/index.html` now. A content file holds prose and shortcode calls; structure belongs to a layout. See *The home page* in `docs/agents/architecture.md`.

Where prose does exist (home page, About, reading list, post bodies) it is first person and takes positions. If a position isn't known, **ask rather than invent one.**

## Agent skills

**Issue tracker** — GitHub Issues on `italolelis/italovietro.com` via the `gh` CLI; conventions in `docs/agents/issue-tracker.md`. Artifacts under `.planning/` are *not* issues; don't mirror them.

**Triage labels** — `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

**Domain docs** — single-context repo: one `CONTEXT.md`, one `docs/adr/`. See `docs/agents/domain.md`.

**GSD workflow** — `.planning/` holds GSD artifacts (`PROJECT.md`, `ROADMAP.md`, `STATE.md`, phases, milestones). No GSD slash commands are installed in this checkout; if you have them, confirm with the owner whether planning work should route through them.

## Pre-flight checklist

1. `./scripts/build.sh && ./scripts/check-build.sh public` — no warnings, all assertions pass
2. New visible behaviour has a new assertion
3. Both languages updated, Portuguese correctly accented
4. A new colour is a token in `_tokens.scss` for both modes, its contrast measured in a comment and asserted in the gate; no literal in a component, no `[theme=dark]` rule restating one
5. Relevant ADRs read, none silently contradicted; `CONTEXT.md` vocabulary used
6. No new third-party host, webfont, or tracking script
7. `git status` clean of `public/`, `resources/`, `.vercel/`

---

**Hugo:** extended, pinned in `.hugo-version`; 0.158 or later is required · **Maintainer:** Italo Vietro
