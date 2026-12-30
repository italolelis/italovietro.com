# italovietro.com

A personal site: writing, a reading list, speaking history, and an About page. The vocabulary below is the one used in commit messages, stylesheet comments, tickets and post-build assertions. Where two words competed for the same thing, one was picked.

## Language

**Measure**:
The single 800px column every page is laid out in. One number, one left edge, site-wide — see [ADR-0004](./docs/adr/0004-one-800px-measure.md).
_Avoid_: Container, wrapper, content width, column width

**Signpost**:
Retired. The sentence on the home page that linked to each section, while the phone's header hid them behind a button. The header shows all five on every screen now, and the home page shows what is in them.

**Invitation**:
The sentence that says how to book Italo to speak: the address and the speaker kit. Held in the home page's front matter and printed in the footer of every page, so there is one copy.
_Avoid_: Call to action, CTA, contact block, contact form

**Greeting**:
The line opening the home page: "Hey, I’m Italo.", "Oi, eu sou o Italo." It is the loudest text on the page and is the page's `<h1>`, styled as a heading, not as body text. It greets and nothing else; the paragraph beneath it does the introducing. It is not a tagline: the aphorism that used to sit here read as a claim made before anything had been said.
_Avoid_: Tagline, subtitle, headline, strapline, hero text

**Panel**:
One of the three painted blocks on the home page: the work, the homelab, the coffee. A drawing, a sentence as its heading, and one link to the page it is about.
_Avoid_: Card, tile, feature

**Shelf**:
The books Italo hands over first, standing spines out at the top of the reading list. Each spine opens what is said about the book below. Made from the books marked `featured`.
_Avoid_: Carousel, gallery, bookcase

**Upcoming**:
A confirmed future appearance, held in `data/upcoming.yaml` and rendered above the past ones on the speaking page. It disappears by itself once its date passes; nothing has to remember to remove it. Rendered as an Entry like the ones below it; what tells it apart is its heading, and that the others already happened.
_Avoid_: Events, calendar, schedule, next

**Elsewhere**:
Writing published on someone else's site. It sits in the same chronological archive as the posts written here, told apart only by the source in its Entry's right-hand column, ahead of the date — a row with a host ran elsewhere, a row without one ran here. Not a link roundup: these are his pieces, living at another URL.
_Avoid_: External links, guest posts, links, press

**Entry**:
One item in one of the lists: a book, newsletter or podcast on the reading list; a talk or podcast appearance on the speaking page (an Upcoming one above them); a post on the writing archive or on a tag page. Every Entry has one shape, rendered by one partial and set by one stylesheet: a title, a muted line under it (an author, a venue, the links a talk has), a date in the right-hand column, and optionally a note. An Entry carries only what it has: no date, no column; no note, no paragraph. Only the reading list's Entries carry a note. The speaking page and the writing archive are lists, not sets of write-ups, by decision.
_Avoid_: Item, card, row, listing, description (the optional part is the note)

**Accent**:
The terracotta that marks links, link hover, pagination, the active navigation item and selected text. Five roles, deliberately counted — see [ADR-0008](./docs/adr/0008-the-cobogo-look.md). It does not mark section headings.
_Avoid_: Brand colour, primary colour, highlight

**Featured**:
The heavier of the two reading-list Entry treatments, used for the "Start Here" set: a bigger title, the author on its own line, more room. Told apart by size and space alone; it has no edge of its own. A property of how an Entry is displayed, not a score.
_Avoid_: Highlighted, top pick, recommended

**Episode page**:
A podcast appearance on its own page under `/episodes/`: the episode chapter by chapter, each with a short summary, the quotes that carry it, and the lesson pulled out. Written by Claude from the transcript, in the third person, and it says so at the top; only the quotes are Italo's. Not writing -- it stays out of the archive, the feeds and the tags -- and not show notes or a transcript. Linked from its entry on the speaking page as "Highlights".
_Avoid_: Recap, write-up, episode notes, retold episode, post

**Masthead**:
The top of a post or an Episode page: a kicker (where the piece sits), the headline, the dek (the line that says what it is) and one quiet meta line, in that order. One partial renders it for both, so Italo's writing opens like the pages he did not write. It is not the site header, which is the bar above every page, and not the Greeting, which opens the home page.
_Avoid_: Hero, page header, title block, byline block, post meta

**Moment**:
A quote on an episode page, verbatim and linked to the second it was said. The timeline marks each one.
_Avoid_: Quote card, clip, highlight, timestamp

**Plate**:
A watercolour on a page (the home page's desk, an Episode page's seven), painted by `scripts/watercolour/`. It has a role: **hero** (under a masthead, eager), **spot** (three fifths of the measure, caption beside it) or **inline** (the full measure, the default). Never wider than the measure. Objects, never a face.
_Avoid_: Illustration, image, hero image, graphic

**Speaker kit**:
The page at `/speaking/kit/` an event organiser takes things from: the facts a call for papers asks for (name, role, topics, contact), a short bio and a long one in the third person, and photos offered as JPEG downloads with their real sizes. Linked from the speaking page's invitation; not in the archive or the feeds. Its bios say only what About and the speaking page already state, and name Italo rather than use a pronoun.
_Avoid_: Press kit, media kit, EPK, bio page

**App panel**:
One of Italo's own apps on the Apps page: its icon, its name, a sentence, where it stands, and the top of one real screen, painted in the app's own colour. Not an Entry: there are few apps and each has a look of its own. An app gets a panel once its own site is live, never as a placeholder.
_Avoid_: App card, tile, product, project

**Impressum**:
The legal notice German law requires, covering this site and the apps' own sites, in three languages on one page. The one place the legal name and a postal address appear. Called by its German name in every language.
_Avoid_: Imprint, legal notice, legal page, about the publisher

**Theme**:
The reader's choice of light or dark. It follows the system until they press the switch in the header, and is remembered in their browser. The word does not mean a Hugo theme: the one this site was built on is called LoveIt, by name -- see [ADR-0007](./docs/adr/0007-the-site-owns-its-templates.md). Older comments say "the theme" for LoveIt; they change as its code goes.
_Avoid_: Mode, colour scheme, skin; "the theme" for LoveIt

**Band**:
A part of a page as wide as the window, on one of the pastel grounds or on the page itself, its heading at the left and its text beside it. About, Homelab and Coffee are made of them.
_Avoid_: Row, strip, hero, block

**Cobogó**:
The wall of pierced clay Blocks beside the top of a page, and the look named after it. A cobogó is a Brazilian building block, invented in Recife in 1929, that lets light and air through a wall. Decoration, hidden from assistive technology. See [ADR-0008](./docs/adr/0008-the-cobogo-look.md).
_Avoid_: Pattern, hero image, tiles, banner

**Block**:
One unit of the Cobogó. Each section has its own, told by the shape of its opening: a leaf flower for home, a network port for the homelab, a coffee bean for coffee.
_Avoid_: Tile, icon, brick

**Post-build assertion**:
A check in `scripts/check-build.sh` run against the generated HTML and compiled CSS, not against source. It asserts what a browser receives, so it survives reorganisation of content and stylesheets.
_Avoid_: Test, lint, smoke test
