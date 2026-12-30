# Architecture

Detail split out of `AGENTS.md` so the always-loaded file stays small. Read this when you need the layout of the repo; the rules and commands are in `AGENTS.md`.

## Stack

- **Hugo extended** — pinned once, in `.hugo-version`, which both workflows and `vercel.json` read; `scripts/check-build.sh` notes when the Hugo that built the output differs. Every build goes through `scripts/build.sh`: it empties `public/` first and fails on any Hugo warning (`--panicOnWarning`, with missing translations and duplicate paths reported). The standard (non-extended) build cannot compile the SCSS. **0.158 is the floor**: the templates use `hugo.Sites`, `hugo.Data`, `.Site.Language.Locale` and `.Language.Label`, and `config.toml` uses the `locale`/`label` language keys, all of which replaced deprecated names in 0.156–0.158. A new warning now fails the build rather than waiting to be noticed.
- **No Hugo theme** (ADR-0007). What the site used of LoveIt is in `layouts/` and `assets/css/`, as its own.
- **Goldmark** markdown, **SCSS** via Hugo Pipes, **TOML** config (~570 lines, heavily commented).
- **No npm dependencies.** Hugo bundles the scripts.
- **No CDN.** Everything a page loads comes from this origin; why is in `config.toml`, above `[params.social]`.

## Directory map

```
italovietro.com/
├── .github/
│   ├── workflows/
│   │   ├── deploy-vercel.yml    # master → build, assert, deploy prod
│   │   └── pr-checks.yml        # PR → build, assert, deploy preview
│   ├── scripts/vercel-output.sh # Build Output API packaging
│   └── dependabot.yml           # monthly: actions, docker
├── .planning/                   # GSD planning artifacts
├── assets/
│   ├── css/                     # 10 SCSS partials, see below
│   ├── images/                  # logo.svg, the Plates; the portrait is the speaker kit's headshot
│   ├── js/site.js               # every page: the theme switch, the light on the home page's floor, the button to the top
│   ├── js/post.js               # a post: the Contents box, and code that opens and copies
│   ├── js/kit.js                # the speaker kit's copy buttons
│   ├── js/episode.js            # the episode page's timeline; no dependencies
│   └── music/
├── content/                     # see content map below
├── data/upcoming.yaml           # confirmed future appearances
├── data/imprint.yaml            # the Impressum's name, address and wording
├── i18n/                        # every string the templates print, in both languages
├── docs/
│   ├── adr/                     # 7 architecture decision records
│   └── agents/                  # agent-facing conventions (incl. this file)
├── layouts/                     # every template, all ours
├── scripts/
│   ├── check-build.sh           # THE BUILD GATE (~670 lines)
│   └── watercolour/             # paints the Plates, one script each, each naming its own DEST; not run in CI
├── scripts/brand/make.py        # draws the mark, every icon and the preview card
├── static/                      # favicons, manifest, og-card.jpg, the two fonts
├── CONTEXT.md                   # domain glossary — read before naming things
├── config.toml
└── vercel.json
```

## Content map

Page bundles, one file per language. **The directory name is not the URL** — `slug` and `aliases` in front matter control routing.

| Directory | EN route | PT-BR route |
| --- | --- | --- |
| `content/_index.*.md` | `/` | `/pt-br/` |
| `content/posts/` | `/posts/` (archive) | `/pt-br/posts/` |
| `content/posts/<slug>/` | `/<slug>/` | `/pt-br/<slug>/` |
| `content/about/` | `/about/` | `/pt-br/sobre/` |
| `content/recommended-reading/` | `/recommended-reading/` | `/pt-br/leituras-recomendadas/` |
| `content/speaking/` | `/speaking/` | `/pt-br/palestras/` |
| `content/apps/` | `/apps/` | `/pt-br/apps/` |
| `content/impressum/` | `/impressum/` | `/pt-br/impressum/` |
| `content/privacy/` | `/privacy/` | `/pt-br/privacidade/` |
| `content/speaker-kit/` | `/speaking/kit/` | `/pt-br/palestras/kit/` |
| `content/episodes/<slug>/` | `/episodes/<slug>/` | `/pt-br/episodes/<slug>/` |

**Posts render at the site root**, not under `/posts/` — `[Permalinks] posts = ":contentbasename"`. `/posts/` is the archive index, rendered by `layouts/_default/section.html`.

15 post bundles. **8 of them are "Elsewhere"** — pieces published on another site (Parloa Labs, InsideN26, HelloTech, Medium, Urban Sports Club Tech), carrying a `host:` front-matter key. They sit in the same chronological archive as posts written here, told apart only by the source in the right-hand column. See the *Elsewhere* entry in `CONTEXT.md`.


**Episode pages** live in `content/episodes/`, not in `posts/`: Claude writes them, and the writing section is only what Italo writes. The section has no list page (`build.render: never`); each episode is reached from its entry on the speaking page. See *Episode pages* under *Shortcode contracts*.

The **speaker kit** lives in `content/speaker-kit/` with `type: speaking` and `layout: kit`, so it renders through `layouts/speaking/kit.html`, and sets its URL with `url:`, which Hugo does not prefix with the language: the Portuguese file writes `/pt-br/palestras/kit/` in full. See *Speaker kit* under *Shortcode contracts*.

Old paths are preserved as `aliases` (`/talks/` → `/speaking/`, `/my-reading-list/` → `/recommended-reading/`). Keep them when renaming; they are live inbound links.

## Navigation

Five routes, same order in both languages, asserted by name in the build gate:

| EN | PT-BR | URL |
| --- | --- | --- |
| Writing | Artigos | `/posts/` |
| Reading | Leituras | `/recommended-reading/` ・ `/leituras-recomendadas/` |
| Speaking | Palestras | `/speaking/` ・ `/palestras/` |
| Apps | Apps | `/apps/` |
| About | Sobre | `/about/` ・ `/sobre/` |

The header links all five on every page, at every width; the home page adds what is in them: three panels, three quotes from About, the latest talks and writing.

## Layouts

Every template is here. There is no Hugo theme.

```
layouts/
├── _default/
│   ├── section.html              # post archive, incl. Elsewhere rows, each an Entry
│   ├── single.html, single.md    # a plain page (the reading list); the raw Markdown published beside every page
│   └── _markup/                  # render hooks: a picture, a link, a block of code
├── _default/baseof.html          # the shell of every page
├── 404.html                      # what happened, and the sections as ways back in
├── index.html                    # the home page: Greeting, wall, panels, quotes, lists (see The home page)
├── index.rss.xml, posts/rss.xml  # the feeds; a tag's or a category's is Hugo's own
├── robots.txt, sitemap.xml
├── about/single.html             # About: the hello, then bands
├── homelab/single.html           # the homelab: the rack with its machines named, what runs on it, then bands
├── coffee/single.html            # the coffee: the espresso, the V60 and its recipe, the gear, then bands
├── recommended-reading/single.html # the reading list: the Shelf over a plain page
├── apps/single.html              # the Apps page: one App panel per app
├── impressum/single.html         # the Impressum, three languages on one page
├── episodes/single.html          # episode pages
├── posts/single.html             # a post: the masthead, the Contents box without emoji, the footer
├── partials/
│   ├── masthead.html             # kicker, headline, dek, meta line: posts and Episode pages
│   ├── single/                   # footer.html (a post's tags, share, neighbours), share.html (also on Episode pages)
│   ├── episode/                  # timeline, chapters, chapter-heading, moment, clock, seconds
│   ├── entry.html                # THE Entry: every list's items, one markup (see its contract below)
│   ├── plate.html                # a Plate: page, src, alt, role (see Plates); every page that has one
│   ├── icon.html                 # one icon, inline, from assets/icons/ (Font Awesome Free shapes; credit in static/licenses.txt)
│   ├── head/link.html            # icons, canonical, neighbours, feed, stylesheet
│   ├── head/meta.html            # description, share card, app names and colours
│   ├── neighbours.html           # the previous and next page that have a page, for the head and the foot of a post
│   ├── paginator.html            # the archive's page numbers, once it has two pages
│   ├── picture.html              # the <img> of a picture in a post, sized for the Measure
│   ├── head/seo.html             # structured data (JSON-LD), built as data
│   ├── header.html               # the header, one for every width; header-title.html is the mark and name in it
│   ├── language-link.html        # the link to this page in the other language
│   ├── page-top.html             # the top of a section: title and dek beside a wall of its Block
│   ├── bands.html                # a page's Markdown as bands: each h2 beside its text, on a ground
│   ├── photo.html                # a photo from a page's bundle, in two widths
│   ├── cobogo.html               # the wall, and every Block: inline SVG, no script
│   ├── footer.html               # the invitation, the links and the legal pages, on every page
│   ├── assets.html               # the scripts at the foot of every page
│   ├── rss/item.html
│   └── plugin/
│       └── analytics.html        # Vercel Analytics + Speed Insights
├── shortcodes/
│   ├── talk.html                 # speaking Entries, through partials/entry.html
│   ├── plate.html                # a Plate in Markdown: About's desk, or one in a post
│   ├── upcoming.html             # future appearances from data/upcoming.yaml, as Entries
│   ├── book.html                 # reading list Entries, through partials/entry.html
│   ├── portrait.html             # About page headshot + downloads
├── speaking/single.html
└── taxonomy/term.html            # a tag page: an h1, then Entries
```

## The home page

`layouts/index.html` assembles named parts (`CONTEXT.md`), in this order. The words are in `content/_index.*.md`: the introduction is the Markdown body, the rest is front matter, so there is no layout HTML in a content file (the gate checks).

| Part | From |
| --- | --- |
| **Greeting** and introduction | `greeting`, the h1, and the body |
| The wall | `partials/cobogo.html`, 4 × 6 Blocks with the cup block in one place. On a wide screen the header stands beside it: `.is-home .wrapper` is a grid, and `main` is `display: contents` |
| The light on the floor | the wall's own Blocks, leaned by CSS. `assets/js/site.js` sets `--lean` from the hour; without it there is a default |
| **Panels** | `panels`: `id` (picks the ground), `drawing` (`assets/drawings/`), `heading`, `text`, `page`, `label`. No link if the page does not exist |
| Quotes | `quotes`: a sentence from About and the `section` it is in. The build fails if About has no such section |
| Lists | four talks and four pieces of writing, as Entries. Upcoming appearances come first. The talks are the speaking page's: its `talk` shortcode writes each one down in the page's Store, and the home page reads them after rendering it |

The `invitation` in the same front matter is printed by the footer, on every page.

The home page keeps a face off it, by Italo's choice.

## The masthead

The top of a post and of an Episode page is one partial, `layouts/partials/masthead.html`, called with the page: `{{ partial "masthead.html" . }}`. A kicker, the headline, the dek and one quiet meta line, the same markup for both (`.masthead`, `.masthead__kicker`, `.masthead__title`, `.masthead__dek`, `.masthead__meta`), styled by `_masthead.scss` from the type module's mixins. Before it, a post rendered through the theme's own template and the Episode page carried a masthead inline in its layout, which is why Italo's writing looked like a theme default beside pages he did not write. The term is **Masthead** in `CONTEXT.md`.

What each part is, for the two kinds of page:

| | Post | Episode page |
| --- | --- | --- |
| kicker | the first category, linked to its page | `episode.show` · `episode.number` |
| headline | the title | the title, at the display step (3.75rem, regular weight) |
| dek | `subtitle`, else `description` | `subtitle` |
| meta | **By** Author · date · N min read, and **Updated** date | two lines: based on, then released · length · written up |

- **The dek is `subtitle` if the page has one, else `description`, and is left out when it only repeats the post's opening paragraph.** The description is also the SEO text and the share card's, so a post that wants a dek of its own writes a `subtitle` and leaves the description alone. *As found,* four of the six posts here have a `description` that is the opening paragraph verbatim, which sat under the headline in italics directly above the same sentence. They are Italo's, so their descriptions are not ours to rewrite; the partial compares the two as plain text (tags dropped, entities decoded, curly quotes straightened, whitespace collapsed) and prints no dek when the description equals the opening paragraph or is the start of it. A description that only overlaps it keeps its dek. The gate asserts both, and that no page's dek is said again in its body.
- **"Updated" reads the front matter's `lastmod`, not `.Lastmod`.** With `enableGitInfo` on, Hugo's default puts the date of the last commit to touch the file ahead of the front matter, so a revert of an experiment that changed no word of a post announced that it had been updated (the old footer showed *Updated on 2026-08-09* for two of them). A claim about currency has to be true (ADR-0005). It shows only when the front matter sets a `lastmod` and it falls on a later day than `date`, so a post whose `lastmod` equals its `date`, or that has none, shows no update at all. (A page without a `lastmod` has the key filled in by Hugo with the commit date, a time rather than a string, and the partial ignores that.) Change a post's text, and bump its `lastmod`; `archetypes/default.md` writes one for a new post. The gate reads each post's front matter and compares.
- **The byline links to the About page**, which is where someone arriving from a search finds out who this is.
- **A `div`, not a `<header>`.** The theme styles a bare `header` element as the site bar (full width, a grey fill, a hover shadow).
- **`textlang: "en"`** in a Portuguese post's front matter says its text was never translated: the meta line adds "Em inglês" and the headline, dek and body carry `lang="en"`. Remove it with the translation.
- Dates are written out in the page's language (`:date_long`: "October 7, 2026", "7 de outubro de 2026") with the day in `datetime`.
- **Strings are generic keys**, `masthead.*` in `i18n/` (by, reading time, updated, and the Episode meta's based-on, released, length, written-up), and `post.*` for the footer (share, previous, next). The Episode page's own words stay `episode.*`, among them its disclaimer, which is not part of the masthead: it follows it (`</div><p class="ep-disclaimer">`), and it is the one thing an Episode page adds.

What a post keeps and loses was Italo's decision (#320). **Kept:** the Contents box, reading time, the share links (ADR-0005), tags, previous and next. **Gone:** the icons beside the byline and the category (and the one beside the tags), the word count, the hash of the last commit, "Read Markdown", "Back | Home", the title's flip-in animation. An Episode page keeps the share links and none of the rest of the footer.

- `layouts/posts/single.html` began as LoveIt's. The Contents box is too (its script moves one list between a floating box and a collapsible one by the width of the window, and measures `#post-footer`, so both ids stay), with two changes: its entries carry **no emoji** (stripped from the box only; the heading keeps its own), and it is drawn only when the post has headings.
- `layouts/partials/single/footer.html`: share, tags, previous and next. `single/share.html` is the share row alone, which the Episode layout calls. The buttons and which networks are on are in `config.toml` (`[params.page.share]`).
- Both are asserted for **every post page in both languages**. The gate finds the posts rather than listing them: a local row of the writing archive (an Elsewhere row links off the site) is a post, so a new one is covered the day it is written. The Episode pages are the `EPISODES` list. A page with the masthead needs no new assertion of its own beyond that loop.

## Plates

A **Plate** (`CONTEXT.md`) is a watercolour on a page. Placing one anywhere is **one script plus one line**: a painting script that names where its file lives, and a line of front matter or a shortcode that names the file and its role. Nothing else: not a stylesheet, not a layout edit, not a gate edit.

**The role** is the Plate's one decision, and it is made in one place, `layouts/partials/plate.html`:

| Role | Where | Sized | Loaded |
| --- | --- | --- | --- |
| `hero` | straight under a masthead, outside the column, so it takes the Measure itself | the full Measure (800px) | eager (`fetchpriority=high`): the one image above the fold |
| `spot` | in the column, three fifths of the Measure with its caption beside it | 480px, then 60vw on a narrow window | lazy |
| `inline` | in the column, the full Measure. **The default** | the full Measure (800px) | lazy |

**Asking for one.** The partial takes the page, the file, the alt text and the role, and nothing about how it looks:

```
{{ partial "plate.html" (dict "page" . "src" "kitchen.webp" "alt" "…" "role" "hero" "caption" "…") }}
```

`src` is a file in the page's own bundle, or else one in `assets/` (the desk on About was the home page's, which has no bundle to hold an image, so it is `assets/images/plates/desk.webp`). A `src` found in neither, or a role that is not one of the three, stops the build. A Plate does not quietly render as nothing.

- **From front matter**, an Episode page does it for you: `episode.hero` is the hero, and a chapter's `plate: { src, alt, caption, role }` is a spot or inline one (no `role` is inline). See *Episode pages*.
- **From Markdown**, the `plate` shortcode takes the same: `{{< plate src="desk.webp" alt="…" role="inline" caption="…" >}}`. About has one. A post could place one the same way, from its own bundle.
- **From a layout**, call the partial, as `layouts/episodes/single.html` does.

**What the markup is** is `<figure class="plate plate--<role>"><img … sizes loading|fetchpriority …><figcaption>…`, with the master's width and height on the image so nothing jumps when it loads, and Hugo's own 640, 960 and 1280 widths in the `srcset`. The role decides the `sizes` and whether the image is lazy; the page decides neither.

**How it looks** is `assets/css/_plate.scss`, once: the framing and the room around a Plate, each role's size, the caption, and the dimming in dark. That dimming is the one rule that reads `--plate-filter`, a token, so there is no `[theme=dark]` rule for a Plate. A page stylesheet styles no Plate. The gate asserts there is exactly one rule that dims a Plate, and that no `ep-plate` or `home-plate` rule is back.

**How it is painted** is `scripts/watercolour/`: one script in `plates/` per Plate, which paints a sheet with `wc.py` and saves its 2× PNG master to the gitignored `out/`. `uv run scripts/watercolour/paint.py [plate…]` runs them, and exports each as WebP with a deckled alpha edge. Each script names its own destination after its imports:

```python
DEST = "content/episodes/some-episode"   # the page bundle or assets/ folder, relative to the repo root
SHARE_CARD = True                        # optional: also cut that page's 1200x630 cover.jpg from it (a hero's)
```

`paint.py` reads those two names and has no list of plates or destinations of its own; a script without a `DEST` stops it. It resets the painting module for each plate, so a Plate comes out the same whichever plates ran before it. Only the WebP and JPEG are committed; masters are not. Nothing paints in CI.

**What the gate covers**, for every Plate on every page, found by reading the compiled pages rather than from a list: it declares its size, it is lazy or the hero is eager, it is told its width by its role, and none carries a page's own class. Every file a page links as a Plate, its resized widths included, is published and under 160KB. A Plate placed on a post tomorrow is covered the day it is placed. The gate's list of Episode pages (`EPISODES`) is still needed for the Episode assertions, but not for Plates.

## Stylesheets

`assets/css/style.scss` imports everything, in the order the browser reads it: the values, `base/`, the type module, then one file per thing.

**No rule is there to undo another.** LoveIt's rules and ours were joined into one each (ADR-0007), so a selector is as long as it takes to name the thing. What Markdown may write in the column (links, paragraphs, lists, pictures, figures, tables, code) has its defaults inside `:where(.single .content)`, which weighs nothing: one class on a component outranks all of it. If a selector has to get longer to win, two rules want to be one. The gate fails if one of those defaults takes on weight again.

The partials:

| File | Scope |
| --- | --- |
| `_tokens.scss` | **The site's colour** (see *Colour is tokens* below), imported first of all. Every colour as a custom property, set on `:root` and overridden once on `[theme=dark]`, with its measured contrast beside it. Components read `var(--ink)` and never say which mode they are in |
| `_values.scss` | What a rule needs when it is compiled: the sans and code stacks, the timings, the names of the code languages, the syntax colours |
| `base/` | The ground every page stands on: `mixins` (the 1200px container, `wide`), `normalize`, `page` (the document, links), `layout` (the container, and the text of a page that opens on a wall), `controls` (what is laid over a page), `lists` (the indexes of tags and categories), `pagination` |
| `_typography.scss` | **The site's voice** (ADR-0006), imported after the values and `base/`. The serif stack (`--font-serif`) and the `serif`/`sans` mixins, the size scale, the Measure (`$measure`, `measure`), the masthead mixins (`headline`, `display`, `dek`, `kicker`), and what holds for every `.single` page: the column, the title above it, an article's headings, lists, quotations, tables, pictures, the rule. Page stylesheets read from it and set no `font-family` of their own |
| `_masthead.scss` | The masthead of a post and of an Episode page (see *The masthead*): kicker, headline, dek, meta line, built from the type module's mixins. Imported after the type module, before the page stylesheets |
| `_post.scss` | What sits around a post's text: the Contents box (both the floating one and the one inside the article) and the foot (tags, share row, previous and next), and the picture at the top. The Episode page's share row takes the same rules |
| `_header.scss` | The header: the title and the mark, the menu, the controls. It is not fixed |
| `_footer.scss` | The footer and its links |
| `_cobogo.scss` | The wall of Blocks, and the top of a page that has one |
| `_icon.scss`, `_motion.scss` | An inline icon; what moves (the button to the top) |
| `_code.scss` | Code in a sentence, a block of code and its bar, the syntax colours |
| `_plate.scss` | **Every Plate** (see *Plates*): the figure's framing, the room around it, the role's size (hero, spot, inline) and its dimming in dark, once. Imported before the page stylesheets, so a page asks for a Plate and styles nothing of it |
| `_home.scss` | Home page, all of it: the Greeting beside the wall, the light on the floor, the Panels, the quotes, the lists |
| `_band.scss` | A band: a part of a page the width of the window, on a ground. About, Homelab and Coffee are made of them |
| `_about.scss` | About's hello and portrait |
| `_homelab.scss`, `_coffee.scss` | The rack with its machines named beside the photo, and what runs on it; the words beside a photo, and the V60's recipe and bar |
| `_entry.scss` | **The Entry**, one stylesheet for every list: the row, the title, the muted line and its links, the date column in tabular figures, the note, the book's compact and featured weights, the one hover, and the grid that stands a heading (a year, a kind of talk) beside its Entries. No page stylesheet restates any of it |
| `_kit.scss` | The speaker kit: the facts as a two-column list, the two bios, the photos two to a row with their downloads |
| `_episode.scss` | Episode pages: the timeline, chapter list, quotes, lessons, figures. Everything scoped under `.episode` (its Plates are `_plate.scss`'s) |
| `_reading-list.scss` | The Shelf (the featured books, spines out: `layouts/recommended-reading/single.html`), the reading list's in-page nav and the line under each section heading. Scoped through `.single .content:has(.entry--book)`, so none of it reaches another page |
| `_interactions.scss` | Focus rings, selected text, reduced motion. (The Entry's hover is `_entry.scss`'s) |

**A page stylesheet styles only its own page**, through markup the page declares: a class on its wrapper, or a kind of Entry (`.entry--book`, the reading list's own). A selector that names no page (`.single .content > ul:first-of-type`) matches every page that renders through `.single`; that is how a post's job ladder once rendered as the reading list's nav strip. Rules that are true of every page belong in `_typography.scss`.

### Colour is tokens

Every colour the site chooses is a custom property in `_tokens.scss`: set on `:root` for light, overridden once on `[theme=dark]` for dark. A rule reads the token and says nothing about the mode:

```scss
.thing { color: var(--muted); border-bottom: 1px solid var(--hairline); }   // both themes
```

There is no `[theme=dark] .thing`, and there is never a `[theme=auto]`: nothing sets that attribute. `baseof.html` sets `theme=dark` on `<body>` once, before first paint, from the visitor's saved choice or else their OS ; `assets/js/site.js` switches it. Light is the default and has no selector of its own. The stylesheet never reads the OS preference.

| Token | What it is | Token | What it is |
| --- | --- | --- | --- |
| `--paper` | the page | `--accent` | **the Accent** (ADR-0001): one token, so its roles are countable with `grep -o 'var(--accent)'` |
| `--header` | the timeline's bar | `--accent-hover` | the Accent, hovered |
| `--ink` | body text | `--selection` | the wash behind selected text |
| `--heading` | headlines, brighter than `--ink` in dark | `--selection-ink` | text over a selection |
| `--muted` | dates, labels, captions | | |
| `--hairline` | the faint divider under a heading | `--ep-ink`, `--on-ink` | the Episode ink, and text on a fill of it |
| `--rule`, `--ground-line` | a visible rule: a quote's bar, a box; the same on one of the grounds | `--ep-fill-1..4`, `--ep-lesson`, `--ep-tip`, `--ep-bar` | Episode figures |
| `--code-paper`, `--code-ink`, `--code-bar`, `--code-bar-shut`, `--code-label`, `--code-mark` | code, the bar over a block of it, and a highlighted line | `--table-paper`, `--table-head`, `--table-line` | a table |
| `--faint` | nearly decoration: the button to the top, a tag's count. Not for text that has to be read | `--page-number`, `--page-number-on`, `--scrollbar`, `--scrollbar-on` | the archive's page numbers, scrollbars |
| `--wall`, `--wall-joint`, `--wall-depth` | a Block of the wall | `--clay`, `--on-clay`, `--clay-line` | a filled area of clay (the footer), and what goes on it |
| `--plate-filter` | how a Plate is dimmed (the one rule that reads it is in `_plate.scss`) | `--behind-top`, `--behind-mid`, `--behind-low` | what is seen through the wall: sky by day, a lit room by night |
| | | `--ep-paper`, `--ep-ruler-ink` | the timeline's ruler: paper, and the ink on it, which is the same in both modes |

Adding or changing a colour:

1. **A new colour is a new token** in both blocks of `_tokens.scss`, light and dark, with its **measured contrast** in a comment beside it (4.5:1 for text, 3:1 for anything that is not). Do not write a literal in a component. Not even a one-off: a literal is how a colour ends up written three times.
2. **Assert it**: a `token` line (its value in each mode) and, if it is text or an icon, a `contrast_of` line in `scripts/check-build.sh`. The gate measures every pair again from the compiled values, in both modes, so editing a value cannot quietly take one under its threshold.
3. **Do not add a `[theme=dark]` rule** to switch a colour: change the token. The only dark rules besides the token block are the syntax colours of a block of code, two lists of 75 in `_values.scss` that a loop runs over; the gate fails on any other, and on any other rule that spells a hex colour instead of reading a token.
4. A token that is the same in both modes (`--on-clay`, `--ep-ruler-ink`, `--app-bezel`, `--page-number`, the scrollbar's) is set on `:root` only; the gate asserts `[theme=dark]` does not set it.
5. A colour is written in `_tokens.scss` and nowhere else. The Accent and the Episode ink are Sass variables at the top of that file as well, because other tokens and the timeline's ticks are those colours at an alpha.

Two breakpoints: at 820px the header takes a second line and the wall goes under the title; at 680px type and lists take their phone sizes. Each rule carries its own media query.

## Shortcode contracts

### The Entry — `layouts/partials/entry.html`

One partial renders every Entry (CONTEXT.md): a book, a talk, an Upcoming appearance, a post on the archive and on a tag page. One stylesheet, `_entry.scss`, sets them. A page passes what it has and nothing else; an Entry with no date has no date column, one with no meta has no second line.

```
{{ partial "entry.html" (dict "title" "…" "link" "…" "meta" "…" "date" "…" "kind" "post") }}
```

| Key | Notes |
| --- | --- |
| `title` | **Required.** Plain text, or HTML that is already safe |
| `link` | Where the title goes. An absolute `http…` URL opens in a new tab; anything else stays on the site. Without one the title is plain text, as a talk's is |
| `meta` | The muted line under the title: an author, a venue |
| `links` | A list of `{ label, url }` on the meta line after `meta`: a talk's Watch, Slides, Event. Absolute ones open in a new tab |
| `date` | The right-hand column, in tabular figures, on the title's row. Text, because `2020–2023` is a date here. A source goes in front (`Parloa Labs · June 4`): that is how a row tells Elsewhere from a post written here |
| `note` | HTML under the rest. Only the reading list passes one |
| `kind` | `book`, `post`, `talk`, `panel`, `podcast`, `host`, `upcoming`; default `post`. Becomes `entry--<kind>` |
| `id` | an anchor. A featured book has one, for its spine on the Shelf |
| `featured` | bool. The reading list's heavier "Start Here" weight |
| `level` | Heading level of the title, default 3. The tag page passes 2: its title is the h1 and no year heading comes between |

The shape is title, then date on the same row, then the muted line, then the note; on a phone it is one column, with the date under the meta. A book's author shares the title's line unless it is featured. Rules that hold for it, each asserted by the gate: the title is `600` weight and `margin: 0` on every list (a heading rule meant for prose once made a talk's title 700 with 19px of margin on one page and 600 on another); the date is the only rule that sets tabular figures; there is one hover, a tint and an Accent edge, on every list; and no `[theme=dark]` rule touches an Entry.

A new list of Entries is a new call to this partial, not new markup and not new CSS. A heading above Entries takes its place beside them from the Entries themselves (`.single .content:has(> .entry)`), so a page declares nothing. The home page renders eight, four talks and four pieces of writing, Upcoming first.

### `talk` — speaking page Entries

Renders an Entry through `layouts/partials/entry.html` (contract below): the title is plain text, the venue is its muted line, the links sit on that line, the date is in the right-hand column.

```
{{< talk title="…" event="…" date="…" type="panel" event_url="…" >}}
{{< /talk >}}
```

| Param | Required | Notes |
| --- | --- | --- |
| `title` | yes | |
| `event` | yes | Event name, plus city where useful |
| `date` | yes | `2026-08`, printed in the page's language, or text with no month name in it (`2025`, `2020–2023`) |
| `type` | yes | `talk` \| `panel` \| `podcast` \| `host` |
| `video_url` | no | renders **Watch** (*Assistir* in pt-br) |
| `recordings` | no | pipe-separated `Label=URL` for a talk given more than once |
| `slides_url` | no | renders **Slides** (*Apresentação* in pt-br) |
| `event_url` | no | renders **Event** (*Evento*) — for panels with an event page but no recording |
| `highlights_url` | no | the episode's page under `/episodes/`, passed through `relLangURL`. Renders **Highlights** (*Destaques*), first in the row because it is the only link that stays on the site. Not "Read": the page is not Italo's writing |
| `highlights_label` | no | overrides that word. The default is the language's own, so the content need not pass it |

The words of Watch, Slides, Event and Highlights are i18n keys (`entry.watch`, `entry.slides`, `entry.event`, `entry.highlights` in `i18n/`), not template strings: the Portuguese page said all three in English until they were. A recording's own label is written per language in the content.

Type drives icon and accent: `talk` → `fa-microphone` (the Accent), `panel` → `fa-users` (teal), `podcast` → `fa-podcast` (purple), `host` → `fa-headphones` (the Accent).

**A `date` written `2026-08` is printed in the page's language** ("August 2026", "agosto de 2026", from `entry.monthYear` in `i18n/`). Anything else ("2025", "2020–2023") prints as written. Never type a month name.

**The groups run newest first**, by the newest Entry in each. When an Entry makes a lower group the newest, move the group in both files, and the order assertion with it.

**Speaking Entries carry no note.** Commit `b551ae7` removed all eight paragraphs: the titles already say what each session was, the voice now sits once at the top of the page next to the invitation, and eight paragraphs in two languages was 400 words per language of translation liability. The shortcode still renders inner content so a single entry *can* carry a note when there is genuinely something to add — but it is not the default, and adding one back to every entry reverses a deliberate decision.

A talk given more than once is **one entry with several recordings**, not one entry per stage. Labels are written per language, so a city is `Florence` in en and `Florença` in pt-br.

Sections, in order: Upcoming (auto) → Conference Talks → Panels & Roundtables → Podcast Appearances → The Critical Channel. Don't prefix panel titles with `"Panel: "`; the icon and heading carry it, and the gate asserts the prefix is absent.

### `upcoming` — future appearances

Reads `data/upcoming.yaml`. Param: `heading` (required, passed per language). Renders **nothing at all — not even the heading** once every entry's `until` date has passed, because an empty "Upcoming" heading says the opposite of what it exists to say. Entries expire by date rather than by anyone remembering to delete them.

When an appearance happens, move it into `content/speaking/index.*.md` and delete it from the YAML. Nothing does this automatically.

### Episode pages — `content/episodes/`

A podcast appearance on its own page: the episode chapter by chapter, each with a short summary, the quotes that carry it, and the lesson pulled out. **Claude writes these pages, from a transcript of the recording, and the page says so** -- a disclaimer under the masthead, `author: "Claude"` in front matter (so the structured data says so too), and the summaries in the third person. The quotes are the only words on the page that are Italo's: verbatim from the recording, lightly trimmed with brackets and ellipses, each linked to its second.

Because they are not his writing, they are kept out of everything that presents his writing: not in `content/posts/`, not in the archive, not in either RSS feed, no tags or categories. They are in the sitemap, and reached from the speaking page through the talk shortcode's `highlights_url`.

Everything below the masthead is built from front matter; the Markdown body is only the short intro. A new episode is a transcript turned into a few hundred words per language. A full long-read format was built for the first episode and dropped in its favour: ten times the words to maintain in two languages, for a page most readers skim for the lessons.

The page carries a masthead (the same partial a post calls; see *The masthead*), the chapter list, a colophon, and a timeline pinned to the top of the window: the episode as a ruler, with the clock showing the last real timestamp the reader has passed and a playhead that follows the scroll.

Front matter:

| Key | Notes |
| --- | --- |
| `subtitle` | the dek under the title, in Markdown, written per language |
| `episode.show`, `.number` | the kicker above the title, written per language |
| `episode.title`, `.released` | the original episode's title and air date, for the meta line |
| `episode.duration` | seconds; scales the timeline |
| `episode.hosts` | list |
| `episode.at`, `.at_label` | where a timestamp goes: a URL with `%d` for the second (YouTube `…&t=%ds`, Spotify `…?t=%d`), and the platform's name for the link title |
| `episode.listen` | `[{ label, url }]`, the "listen" links in the colophon, labels written per language |
| `episode.hero` | `{ src, alt }`, a Plate from the bundle, always with the role `hero` (see *Plates*) |
| (no `layout`) | the section picks `layouts/episodes/single.html` |
| `chapters` | per chapter: `id`, `n`, `t` (start, seconds), `title`, `summary`, `moments: [{ t: "mm:ss", text, size }]`, `lesson`, and an optional `plate: { src, alt, caption, role }` (`role: spot` for the smaller, captioned-beside treatment; no role is `inline`, the full Measure) |
| `images` | `["cover.jpg"]`, the 1200×630 card cut from the hero |

**Interactive figures** are front matter too, per chapter, so a new episode gets them without new code:

| Key | Renders | Where |
| --- | --- | --- |
| `ask: { type: guess, … }` | a slider the reader commits on, then their guess against the real value. `scale` (log/linear), `min`, `max`, `start`, `ticks`, `unit` (`"%s people"`), `zero`, `answer`, optional `you`/`real` labels | after the chapter heading, before the summary that would give it away |
| `ask: { type: choice, … }` | buttons, then the right one marked and the wrong pick struck. `options`, `answer` (index) | same |
| `figures: [{ type: model, … }]` | a toy model: `stages` with `value`, and `cut`/`toggle` to speed one up; `unit`, and a `note` that must say so if the values are invented | after the summary |
| `figures: [{ type: flow, … }]` | a process top to bottom: `steps` (`name`, `note`, `items`, one `fork` keyed by `path`) and `paths`, the buttons that light a branch | after the summary |

Every `ask` also takes `question`, `verdict` and `t`, the moment in the recording that answers it; the verdict links there. Without JavaScript each figure renders in its final state (answered, at its starting point, both branches) with its controls hidden. Partials: `layouts/partials/episode/ask.html`, `figure.html`; behaviour in `assets/js/episode.js`.

The timeline previews a quote on hover (pointer devices only) and goes to it on click. It sits in the article's column, pinned to the top of the window; its full-width background is a clipped box-shadow, never a positioned element, which once made every episode page scroll sideways -- the gate checks for that.

The recording is **linked, not embedded**: a player is a third-party host loading on every visit, which the asset-host rule exists to prevent. Without JavaScript the timeline is a static ruler; nothing else depends on the script. Interface strings live in `i18n/en.toml` and `i18n/pt-br.toml`; the masthead's are `masthead.*`, the rest `episode.*`.

The Plates are the site's, not the Episode page's: how one is asked for, painted and framed is under *Plates* below.

A new episode page also needs a line in `EPISODES` at the top of the episode section of `scripts/check-build.sh` (its slug and first chapter id), which runs every episode assertion against it, and a `highlights_url` on its speaking entry.

### Speaker kit — `content/speaker-kit/`

One page per language, all of it front matter, rendered by `layouts/speaking/kit.html` in three parts: the facts (name and contact from `params.author`, `role`, `topics`, a link to the speaking page), `bio.short` and `bio.long` (each labelled with its length in words, since calls for papers cap a bio by words), and `photos`, a list of `{src, name, label, alt}`.

A photo is a file in the bundle. The kit offers it as a JPEG, converting it if it is not one (upload forms still turn away WebP), and prints the size it reads from the file, so it cannot describe a photo as larger than it is. To upgrade a photo, drop the larger original into the bundle under the same name. Photos sit two to a row and show square on the page (the download is the whole photo); a landscape one, like the stage shot, takes a row of its own. The gate requires every photo offered to be at least 1000px wide. A missing file, a missing bio or a photo without alt text stops the build. Styles: `_kit.scss`.

### `book` — reading list Entries

Renders an Entry (contract below) with the shortcode's body as its **note**: the reading list is the one list whose Entries carry one. Params: `title`, `author`, `link` (required), `featured` (optional), and `type` (`book`\|`newsletter`\|`podcast`), which is read and no longer rendered: it was a modifier class no style used, and a `podcast` one would collide with the speaking page's. The content still sets it. **There is no rating param** — it was removed because every entry scored 4 or 5 out of 5, and a scale whose values all sit in the top 40% is decoration. Read the comment before reintroducing one.

### Homelab and Coffee

`content/homelab/` and `content/coffee/`, at `/homelab/`, `/pt-br/homelab/`, `/coffee/` and `/pt-br/cafe/`. Not in the menu: the home page's Panels and About lead there. What has a shape (the rack, what runs on it, the recipe) is front matter; the rest is the Markdown body. They are in Italo's first person, edited from Italo's own answers, and Italo approves every word (ADR-0008).

**The homelab page must not say** an address, a machine's name, a domain, a version, or how the network is secured or reached. The gate looks for the shape of an address, an internal host name, a port and a version; it does not list the real names, because this repository is public. The photos are cropped and carry no metadata.

### `portrait` — About page

Params: `alt`, `caption` (both required; `caption` is the translated label before the size links). The source is the speaker kit's headshot, `content/speaker-kit/headshot.jpg` (1416px), so About and the kit show one photograph. The page loads square crops cut from it at build time (256px and 512px, for the 176px circle at 1x and 2x, each under the gate's 120KB ceiling) and links a 512px square and the full file. To change the photograph, replace the kit's headshot; to add a size, change a number in the shortcode. Do not add another binary.

## Deployment

**GitHub Actions builds; Vercel hosts.** Vercel's own Git integration is disabled (`git.deploymentEnabled: false` in `vercel.json`) specifically so the `check-build.sh` gate cannot be bypassed — letting Vercel build would publish whatever is on `master` regardless of whether the assertions passed.

| Workflow | Trigger | Does |
| --- | --- | --- |
| `deploy-vercel.yml` | push to `master`, manual | build → assert → `vercel deploy --prebuilt --prod` |
| `pr-checks.yml` | PR to `master` | build → assert → preview deploy |

Both check out with `fetch-depth: 0` (needed for `enableGitInfo`), cache `resources/`, and package output through `.github/scripts/vercel-output.sh`. Preview deploys are skipped rather than failed when `VERCEL_TOKEN` is absent, so the build check still works without deploy access.

Secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. `vercel.json` sets `trailingSlash: true`. There is no `static/_redirects` — that was Netlify-era.

**The Apps page** (`content/apps/`, `layouts/apps/single.html`, `_apps.scss`) shows one **App panel** per app, from `apps` in front matter: `id`, `name`, `url`, `icon`, `screen`, `screenAlt`, `blurb`, `status`. The panel is painted in `--app-<id>`, a token in `_tokens.scss` for both modes. An app is listed once its own site answers, not before. Keep its files flat in the bundle (`earthmarks-icon.svg`): a directory named after the app would publish under the proxied prefix below.

**The Impressum** (`layouts/impressum/single.html`) renders `data/imprint.yaml`: one page holding German, English and Portuguese, the same in both site languages. The comments in that file say whose address it is and what it may be used for. Every app's own site links to it.

**The privacy page** states what the site loads. A change to analytics, hosting or where pictures come from is a change to that page, in both languages.

**`/apps/earthmarks/` is not built here.** The routes live in `.github/scripts/vercel-output.sh` (the `rewrites` key of `vercel.json` is never read, because the deploy is `--prebuilt`), and one of them proxies `/apps/earthmarks/(.*)` to `https://earthmarks.vercel.app/$1`, the Earthmarks app's own Vercel project built from `site/` in `italolelis/earthmarks`. The App Store listing links its privacy and support pages there. The gate asserts nothing is generated under that prefix, since a real file would shadow the proxy.

## Analytics and privacy

**Google Analytics was removed** (it was `G-KYX115R541`). No `googleAnalytics` key, no `[privacy.googleAnalytics]` block. Replaced by **Vercel Web Analytics + Speed Insights**, configured under `[params.analytics.vercel]` and rendered by `layouts/partials/plugin/analytics.html` as two `<script defer>` tags from `/_vercel/*`. No npm package involved.

They render **only** in production (`hugo.IsProduction`), because `/_vercel/*` exists on Vercel's edge and not in Hugo's output — on `hugo server` they would 404 into the console.

**The cookie banner is off** because both replacements are cookieless, so there is nothing left to consent to. The gate asserts the banner's CSS and JS are absent from output. If it is ever re-enabled, recover the palette settings from git history — they were tuned to fix a 2.72:1 contrast failure in the theme's default banner.

Still active: `[privacy.x] enableDNT`, `[privacy.youtube] privacyEnhanced`.
