# World class: the after, items 3.2 to 3.6 (2026-12-02)

The baseline (`baseline.md`) measured the live site before any world-class
work. This is the same measure taken after items 3.2 to 3.6 were built on
`preview/worldclass`: Continue where you left off and the phone menu (3.2),
search that answers (3.3), reading that feels like a book (3.4), learning
that carries you (3.5), and the worst libraries made easy to browse (3.6).
Dark mode, accessibility and speed (3.7 to 3.9) are in `polish.md`; the
names (3.1) are James's decision in `names.md`, and nothing was renamed.

## How it was measured

- **Where.** Not the live site: the preview is not deployed where this
  machine can walk it, so both sides were served on this machine by
  `scripts/serve-like-vercel.mjs`, the way Vercel serves a build. "Before"
  is the build of `84373f7fd` (the branch as this work found it, the same
  code the live baseline walked, less the dark-mode and accessibility work
  merged since); "after" is the build of this branch's head. The live
  baseline's numbers are given beside them where they can be compared.
- **The walk.** The baseline's own scripts (`tasks.cjs`, `walk.cjs`), unchanged
  except for the address, a stub that answers the giving switch as open
  (no API runs locally), and nothing loaded from outside this machine.
  Chromium at 390 by 844 and 1440 by 900, a fresh browser for every task.
  Task 10 is walked the new way (the Continue row's "John 3" on the home
  page); every other task is walked exactly as the baseline walked it.
- **Seconds.** Local seconds are the site's own time on a local server, so
  they are smaller than the live baseline's and are compared only with the
  local before.
- **The check.** `scripts/check-worldclass.mjs`, every route of the route
  table at 390 by 844, on the before and after builds.
- **Lighthouse.** 13.6.0, default mobile settings, median of three, on the
  same twenty pages, before and after, both local.

## The twelve tasks, before and after

Taps from the home page. "+ scroll" means a next tap sat below the first
screen. Live before is `baseline.md`; local before and after are this run.

| # | Task | Phone taps: live before → after | Laptop taps: live before → after | Phone seconds: local before → after | Laptop seconds: local before → after | Dead ends: before → after | Next tap obvious |
|---|---|---|---|---|---|---|---|
| 1 | Chapter with notes | 3 → 3 | 3 → 3 | 0.8 → 0.8 | 0.8 → 0.7 | 0 → 0 | No → **Yes**: the first-visit line says "Tap a verse number to open its notes and cross-references", and each number's button is 44px |
| 2 | Anxiety | 3 → 3 | 3 → 3 | 1.0 → 0.9 | 0.8 → 0.9 | 0 → 0 | Yes → Yes |
| 3 | Film on a book | 6 + scroll → 6 | 5 → 5 | 0.8 → 0.8 | 0.8 → 0.8 | 0 → 0 | No → Mostly: Bible Tools is now in the phone menu's first screen (y 245, was 986); films still have no door of their own (names.md, James's decision) |
| 4 | Hard question | 3 → 3 | 3 → 3 | 0.9 → 0.9 | 0.9 → 0.9 | 0 → 0 | Mostly → **Yes**: a "Best answer" first, then for a question the Honest Answers group; the first Honest Answer moved from y 724 (live: third result) to y 627 on a phone |
| 5 | Tonight's devotion | 4 + scroll → 4 | 3 → 3 | 0.9 → 0.7 | 0.8 → 0.7 | 0 → 0 | Yes on a laptop → **Yes** on both: Families is at y 306 in the phone menu (was 1047) |
| 6 | Download a book | 6 + scroll → 6 | 5 → 5 | see note | see note | 0 → 0 live; locally both stop at the gift sheet | Mostly → Mostly: Essays and books at y 428 (was 1169) |
| 7 | Start the Academy | 5 + scroll → 5 | 4 → 4 | 1.2 → 1.1 | 1.2 → 1.1 | 0 → 0 | Mostly → Mostly: Academy at y 184 (was 925); "Level 1: Start" still lands mid-page on /academy |
| 8 | Crisis help | 1 → 1 | 1 → 1 | 0.4 → 0.4 | 0.4 → 0.4 | 0 → 0 | Yes → Yes |
| 9 | A verse | 2 → 2 | 2 → 2 | 0.5 → 0.6 | 0.5 → 0.7 | 0 → 0 | Yes → Yes, and now in words too ("John three sixteen", "jhon 3 16") |
| 10 | Continue where I left off | 5 + scroll → **1** | 5 → **1** | 1.0 → 0.6 | 0.9 → 0.6 | **1 → 0** | No → **Yes**: "Continue where you left off" is the first thing on the home page for a returning reader |
| 11 | Give | 5 + scroll → 5 | 4 → 4 | see note | see note | 0 → 0 live; locally both stop at /support | Mostly → Mostly: Essays and books at y 428 (was 1169) |
| 12 | Contact James | 3 + scroll → 3 | 2 → 2 | 0.4 → 0.4 | 0.4 → 0.4 | 0 → 0 | Mostly → Mostly |
| | **All twelve** | **46 → 42**, scrolls in the menu 4 → 0 | **40 → 36** | 8.7 → 8.1 | 8.4 → 8.0 | **1 → 0** | 3 yes, 6 mostly, 3 no → **6 yes, 6 mostly, 0 no** |

Notes:

- **The phone menu.** With the menu open at 390 by 844, the doors began at
  y 925 (below eight Explore pictures; the sheet was 1,510px tall). Now:
  Start here 72, Academy 184, Bible Tools 245, Families 306, Churches 367,
  Essays and books 428, Find Help 505, My Library 565, Everything on
  LiveWell 625, the app 685, Subscribe 745; the pictures follow from 845.
  Every word of the menu is in its first screen. The four tasks that needed
  a scroll inside the menu on a phone (3, 5, 6, 11, and 7 and 12 by the same
  route) need none. The walk script opens a door by its name, which scrolls
  to it, so its own scroll count did not see this; the positions are
  measured directly (`menu.mjs`).
- **Tasks 6 and 11 locally.** The gift sheet and /support depend on the
  giving API, which only exists on Vercel. Locally both the before and the
  after stop at the same step (the sheet does not rise, /support does not
  show its form), so these two are not compared here; on the live site the
  baseline walked them to the end, and nothing on their path was changed.
- **Task 10's "1".** The walk sets up the device as the baseline did (John 3
  read, then session 1 of New to faith opened), opens the home page, and
  taps "John 3" in the Continue row: John 3 is open in 0.6 s. The same row
  offered the track at "Session 1 of 12", the first session not yet done.

## The check, before and after

`scripts/check-worldclass.mjs` at 390 by 844 on all 252 routes. Before is the run on the build
with part 1 only (Continue draws nothing for the check's fresh browser, and its counts equal the
baseline file's); after is the run on the build with parts 1 to 6, before the last merge of the
branch (the accessibility work's own changes) and the last search commit:

| Rule | Before (routes / items) | After (routes / items) |
|---|---|---|
| tap-target | 79 / 1,323 | 66 / 381 |
| contrast-light | 10 / 35 | 10 / 35 |
| contrast-dark | 2 / 8 | 2 / 8 |
| overflow, find-help, loading, console | 0 | 0 |
| h1 | 2 / 2 | 2 / 2 |
| next-step | 1 / 1 | 1 / 1 |

Tap targets by route, the ones the baseline named: /theology/glossary 389 →
0; /study/bible/:book/:chapter 105 → 74 (the verse numbers; what is left is
in the notes below the text); /study/films/watch/:slug 68 → 0; /explore/bible
76 → 0 and the other seven Explore pages 6 to 10 → 0 or 1; / 68 → 0; /study
66 → 0; /tracks 44 → 0; /study/films 1 → 0. The baseline file was lowered to
these counts. (Contrast is unchanged here; `polish.md` covers it.)

Two changes to the check itself, both in `standard.md` rule 9 and the
script's header:

- **A tolerance between machines.** CI counted /tracks 45 where the run that
  wrote the baseline counted 44 on the same build. A route that already
  fails a rule may now rise by 1 item, or 5% of its baseline for that rule,
  the larger, before it fails; every such rise is printed. A rule failing on
  a route with no entry still fails at once.
- **WCAG 2.5.8's "equivalent" exception.** The Bible shelf's 66 spines (on
  /, /study and /explore/bible) are narrower than a finger and stay so: the
  shelf is one control a finger slides along, and every book is reached by
  Previous and Next book, which are 44px. The shelf is marked
  `data-tap-equivalent`, and the check passes over a part so marked. It is
  the only one.

## Lighthouse, the twenty pages

| Page | Perf | A11y | Best pr. | SEO | First paint (s) | Largest paint (s) | Blocking (ms) | Shift |
|---|---|---|---|---|---|---|---|---|
| `/` | 100 → 99 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 40 → 131 | 0 → 0 |
| `/start` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 18 → 1 | 0 → 0 |
| `/study` | 80 → 81 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 4.7 → 5.0 | 134 → 127 | 0 → 0 |
| `/study/bible/john` | 99 → 98 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 130 → 157 | 0 → 0 |
| `/study/bible/john/3` | 100 → 99 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 91 → 127 | 0 → 0 |
| `/study/films` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 54 → 66 | 0 → 0 |
| `/study/explorer/watch/book-mark` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 60 → 52 | 0.002 → 0.002 |
| `/topics` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 64 → 24 | 0 → 0 |
| `/answers/is-faith-irrational` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 35 → 51 | 0 → 0 |
| `/search?q=anxiety` | 87 → 92 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 521 → 351 | 0 → 0 |
| `/wisdom/anxiety` | 100 → 99 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 26 → 97 | 0.008 → 0.008 |
| `/family` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 31 → 10 | 0 → 0 |
| `/family/tonight` | 81 → 80 | 100 → 100 | 96 → 96 | 92 → 92 | 1.1 → 1.1 | 5.2 → 5.3 | 63 → 94 | 0.031 → 0.031 |
| `/help` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 6 → 7 | 0 → 0 |
| `/academy` | 87 → 87 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 4.1 → 4.1 | 56 → 74 | 0 → 0 |
| `/tracks/new-to-this/1` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 17 → 34 | 0 → 0 |
| `/books` | 89 → 89 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 3.8 → 3.7 | 14 → 12 | 0 → 0 |
| `/downloads` | 90 → 92 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 3.5 → 3.3 | 27 → 18 | 0 → 0 |
| `/writing` | 100 → 100 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 1.1 → 1.1 | 30 → 33 | 0 → 0 |
| `/about` | 89 → 89 | 100 → 100 | 96 → 96 | 100 → 100 | 1.1 → 1.1 | 3.8 → 3.8 | 55 → 72 | 0 → 0 |

Before and after are both local (the build of `84373f7fd` and of this branch), so they are
compared with each other, not with the live baseline. Read with care:

- **First paint is 1.1 s or less on all twenty, before and after**; no page's largest paint moved by
  more than Lighthouse's own run-to-run spread except `/study` (4.7 to 5.0 s, a picture drawn by
  script, unchanged by this work: its shelf only gained an attribute) and `/downloads` (3.5 to 3.3 s).
- **Best practices 96 everywhere, before and after**, is "errors in the console": locally the API and
  every picture from file storage are missing. The live baseline had 100 on sixteen of these pages.
- **`/search?q=anxiety` blocks less** (521 to 351 ms), though it now ranks with a little more work:
  fewer cards are drawn (a best answer and groups of three, not sixteen in a row).
- **`/` blocks more** (40 to 131 ms, Performance 100 to 99). A first visit draws nothing new (the
  Continue row and its slot need a key in storage); the cause was not found, and the number is
  recorded as it was measured.
- **Shift is unchanged** on all twenty (0 on seventeen; the three that are not, 0.002, 0.008 and
  0.031, are the same before and after). A returning reader's home page, which Lighthouse does not measure, was measured
  separately: layout shift 0 at 390 and 0.000004 at 1440 with the Continue row.
- **Accessibility 100 and SEO as before** (92 on `/family/tonight` is its dated canonical, as in the
  baseline).


## What was built

1. **Continue where you left off (3.2).** A quiet row at the top of the home
   page's hero, and under My Library's title: the chapter last opened, a
   film begun and not finished, a track's next session, a plan or
   self-check left part-way, and on My Library tonight's family devotion
   once a family has begun them (the home page already names tonight's in
   its own line). One tap each, to where it was left. Read only from keys
   the site already keeps; nothing new is stored. A first-time visitor sees
   nothing, and the home page does not move for anyone: the static hero
   holds the row's room for a returning reader from the first frame.
2. **The phone menu (3.2).** Start here, the five doors, Find Help and the
   other rows first; the eight Explore pictures below them. No door renamed
   or reordered.
3. **Search that answers (3.3).** Verses in words, chapter-and-verse words
   and a misspelled book; a ranking that reads most of a question's words in
   a title, a title asked the reader's way, and leans toward the answer
   libraries on a near tie; /search with a best answer first, then groups of
   three with "Show N more", the answers' groups first for a question, and a
   page's parts folded under it.
4. **Reading (3.4).** The first-visit line on a chapter says what a verse
   number does; each number's button is 44px without the text moving.
   Settings, previous and next, and dark mode were already there and were
   looked at, light and dark, phone and laptop.
5. **Learning (3.5).** A finished track's last session leads to the next
   track in the Academy; a day read on the 2027 plan offers the next day as
   its main button. Progress on /academy, its programs and /tracks, and the
   films' Up next, were already there.
6. **Libraries (3.6).** /tracks shows six tracks and any begun, then "Show
   all"; its cards are one link each. 44px targets on the glossary, film
   pages, Explore pages and the welcome film's Captions button.

## Not verified

- A real phone, a slow network, a screen reader, keyboard-only use of the
  new parts beyond the tests, and the live site (the preview's Vercel link
  was not walked from here).
- Tasks 6 and 11 locally (the giving API exists only on Vercel), and
  therefore the gift sheet's and /support's seconds after.
- Search results from the database (essays not rewritten): locally there is
  no database, so only the site's own pages were ranked and seen.
- Films playing, and pictures from file storage (this machine cannot reach
  them), as in the baseline.
