# Round 0: the whole-site census

Measured 2026-12-07 on the live site, www.livewellbyjamesbell.co (main at
ae76e1a), before any redesign change. No code was changed for this round.

## How it was measured

- **Every route, not a sample.** The route table in `client/src/App.tsx` has
  356 routes. Every route without a parameter was opened; for each route with
  a parameter (a chapter, an answer, a track session), two real addresses were
  taken from the live sitemap (3,355 addresses), the first and the middle one.
  Admin pages were left out. That is **358 pages**, of which **94 redirect**
  to another page and **264 are pages in their own right**.
- A phone: Chrome at 390 by 844, touch, iPhone user agent, one browser at a
  time (playwright-core from `film/node_modules`). Each page was given 2.5
  seconds after load, then measured and photographed.
- **Words above the fold**: words visible on the first phone screen, not
  counting the menu bar. **Choices**: links, buttons and fields on the first
  screen, not counting the menu bar. **Colour %**: the share of the first
  screen's pixels that are clearly coloured (saturation over 35%), from the
  screenshot. **Cream %**: the share that is the cream page colour.
  **Picture %**: the share of the first screen covered by pictures, drawings
  or video.
- **Grades** are worked out the same way for every page, so they can be
  compared and re-measured after the redesign:
  - *Clarity* starts at 5 and loses a point each for: more than 90 words above
    the fold; more than 10 choices on the first screen; no "next",
    "continue" or "start" anywhere on the page; more than 2,500 words with
    nothing folded away.
  - *Life* starts at 1 and gains a point each for: colour on at least 5% of
    the first screen; pictures on at least 20% of it; a video or a live
    drawing; at least three things to press or type into.
  - *Would a 16-year-old stay*: the average of the two, less one for pages
    over 3,000 words, plus one for a page that shows progress.
- Screenshots: every page at 390 (kept in the session's scratch folder; one
  per template is in `census-shots/`), and one page per template at 1280.

### Limits, said plainly

- **Traffic.** Vercel Web Analytics is not switched on for the project (the
  query answered "Web Analytics not found"), and the repo holds no other
  analytics. The ranking of the 20 pages below is **by purpose**, not by
  traffic.
- **Speed.** These runs were not throttled, and one browser visited all
  pages in turn, so files it had already fetched were cached. The page weight
  is therefore only a true first-visit weight for the homepage (398 kB, the
  first page opened). Throttled phone measurements belong to each round's
  before-and-after check.
- **Progress.** The census browser opened track sessions and lessons as it
  went, so pages visited later (My Library, the church history course) show
  "pick up where you left off" lines a first-time visitor would not see.
- The grades are a measuring stick, not a verdict. Where my eye disagrees
  with the number, the template note says so.

## What the census found, in short

1. **It is a cream site.** On the average first phone screen of the 264 real
   pages, **72% of the pixels are cream and 1% are any colour at all.** 224 of the 264 real
   pages have less than 2% colour. The homepage itself is 82% cream and 0%
   colour. James's word "bland" is measurable.
2. **It is wordy at the top.** The average first phone screen carries
   **99 words** before anyone has scrolled. 105 pages carry more than 100;
   38 carry more than 150, led by the small-group study guides (457 and 323),
   the story of the Bible (275) and the reading guide (215).
3. **The welcome film is not first.** On a phone the homepage opens with the
   need, the headline and Find; the film card starts half way down the first
   screen (James, 2026-12-01, "words first"). On 2026-12-07 he asked for the
   opposite.
4. **Almost nothing moves or plays.** Only 2 of 264 pages show a video on
   load (the homepage card and the film pages). The site owns more than 120
   narrated films and their drawings, and most pages carry one small drawn
   plate at most: pictures cover 5% of the average first screen.
5. **Progress exists but hides.** The device keeps tracks, plans, Bible walks
   and the church history course (`lib/myProgress.ts`, `lib/tracks.ts`,
   `lib/academy.ts`), but the Academy's front page opens with a paragraph and
   four facts, and shows your progress only as thin bars on program cards
   further down. **197 of 264 pages offer no "next", "continue" or "start".**
6. **The bones are good.** No page failed to load. No page scrolls sideways
   on a phone. Every page has exactly one main heading. Layout shift is zero
   on all but five pages. Clarity averages 3.6 of 5; it is life (1.7) that
   pulls the "would a 16-year-old stay" grade down to 2.9.

## Broken or shaky (fix in the round that touches the template)

| Page | What happens |
|---|---|
| `/disruption/witnesses` | Layout shift 0.655: the page jumps after it appears |
| `/justice/witnesses` | Layout shift 0.609 |
| `/justice/timeline` | Layout shift 0.384 |
| `/family/reading-plans` | Layout shift 0.108 |
| `/writing/do-i-have-to-go-to-church-to-be-a-christian` | A file on the page answers 404 (console error) |
| `/help/anxiety` | Largest paint 3.7 s on a throttled phone (live, 2026-12-07), over the 3-second budget |
| 14 pages | Buttons or links under 44 px tall on the first screen: worst are `/tools/bible-on` (14), `/tools/parenting-verses` (11), `/tools/life-audit` (8), `/start/quiz` (7), Bible chapters (5 to 6) |

## Every template

The summary table first; a note on each template follows. Numbers are
averages over the template's pages.

| Template | Pages | Words above fold | Total words | Choices on first screen | Colour % | Cream % | Picture % of first screen | With video | Shows progress | Has a next step | kB | Largest paint ms | Clarity | Life | Would a 16-year-old stay |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Redirects (land elsewhere) | 94 | 85 | 1484 | 4 | 2 | 67 | 13 | 0 | 24 | 29 | 17 | 426 | 3.7 | 2.2 | 3.1 |
| Tools | 32 | 99 | 415 | 6 | 0 | 81 | 2 | 0 | 2 | 8 | 27 | 230 | 3.5 | 1.9 | 3.0 |
| Ebook landing pages | 23 | 89 | 158 | 4 | 1 | 82 | 3 | 0 | 0 | 0 | 5 | 505 | 3.9 | 1.0 | 2.9 |
| Ebook thank-you pages | 23 | 57 | 57 | 4 | 4 | 83 | 0 | 0 | 0 | 0 | 10 | 410 | 4.0 | 1.0 | 3.0 |
| The nation series | 15 | 150 | 1856 | 0 | 1 | 54 | 0 | 0 | 2 | 0 | 12 | 602 | 2.8 | 1.2 | 2.2 |
| Academy and tracks | 14 | 132 | 1646 | 4 | 0 | 80 | 1 | 0 | 7 | 8 | 19 | 231 | 3.4 | 1.4 | 3.1 |
| Study Bible explore pages (timeline, atlas, words, themes) | 14 | 121 | 1353 | 5 | 0 | 82 | 6 | 0 | 2 | 1 | 50 | 286 | 3.1 | 1.7 | 2.6 |
| Everyday life guides | 12 | 128 | 2447 | 5 | 1 | 49 | 1 | 0 | 2 | 5 | 55 | 521 | 3.3 | 1.6 | 2.6 |
| Books and downloads | 11 | 39 | 701 | 2 | 2 | 38 | 25 | 0 | 2 | 2 | 29 | 444 | 4.0 | 2.4 | 3.5 |
| Questions hubs | 10 | 96 | 1277 | 3 | 1 | 69 | 5 | 0 | 0 | 3 | 24 | 394 | 3.8 | 1.6 | 2.9 |
| Search and explore | 10 | 73 | 562 | 9 | 2 | 68 | 22 | 0 | 0 | 8 | 22 | 489 | 4.2 | 2.2 | 3.4 |
| Bible films | 9 | 90 | 1512 | 4 | 0 | 76 | 13 | 1 | 1 | 8 | 33 | 456 | 4.4 | 2.6 | 3.7 |
| Theology reference (glossary, passage, which view) | 8 | 109 | 2415 | 3 | 1 | 74 | 1 | 0 | 2 | 0 | 61 | 609 | 3.1 | 1.5 | 2.6 |
| About, connect, support | 8 | 71 | 350 | 3 | 1 | 82 | 6 | 0 | 0 | 0 | 7 | 331 | 3.9 | 1.9 | 3.0 |
| Creeds and context guides | 8 | 79 | 3862 | 3 | 3 | 52 | 8 | 0 | 1 | 4 | 29 | 539 | 3.6 | 1.9 | 2.5 |
| Church history | 7 | 110 | 1292 | 4 | 0 | 75 | 4 | 0 | 2 | 0 | 45 | 546 | 3.4 | 1.9 | 3.1 |
| Small group guides | 7 | 167 | 4978 | 3 | 1 | 51 | 0 | 0 | 2 | 0 | 34 | 402 | 2.9 | 1.4 | 2.1 |
| Family and devotions | 6 | 84 | 629 | 5 | 2 | 81 | 4 | 0 | 0 | 4 | 33 | 357 | 4.3 | 2.2 | 3.3 |
| Where Christians differ (compare) | 6 | 111 | 1044 | 1 | 1 | 83 | 1 | 0 | 1 | 0 | 11 | 535 | 3.0 | 2.0 | 3.2 |
| Doctrine study | 5 | 115 | 4874 | 1 | 0 | 57 | 8 | 0 | 3 | 1 | 28 | 262 | 3.2 | 1.4 | 2.6 |
| Bible and study hubs | 4 | 60 | 413 | 8 | 1 | 69 | 18 | 0 | 0 | 2 | 9 | 381 | 4.3 | 2.5 | 3.5 |
| Hard-question answer | 4 | 162 | 2642 | 1 | 1 | 78 | 1 | 0 | 0 | 4 | 19 | 482 | 3.0 | 1.5 | 2.5 |
| Previews and 404 | 3 | 62 | 436 | 5 | 1 | 73 | 15 | 0 | 0 | 2 | 26 | 473 | 4.7 | 1.7 | 3.7 |
| Care and Find Help | 3 | 135 | 4149 | 5 | 1 | 16 | 0 | 0 | 0 | 0 | 23 | 509 | 2.3 | 2.0 | 1.7 |
| Essays | 3 | 117 | 2694 | 4 | 3 | 78 | 14 | 0 | 1 | 1 | 44 | 209 | 3.7 | 2.7 | 3.7 |
| Self-checks and roadmaps | 3 | 78 | 141 | 4 | 1 | 70 | 2 | 0 | 0 | 0 | 10 | 495 | 3.7 | 1.3 | 3.0 |
| Bible word study | 3 | 96 | 606 | 7 | 0 | 82 | 1 | 0 | 0 | 0 | 107 | 372 | 3.0 | 1.7 | 2.7 |
| Legal | 3 | 140 | 327 | 0 | 0 | 76 | 0 | 0 | 0 | 0 | 6 | 536 | 3.0 | 1.0 | 2.0 |
| Bible chapter | 2 | 110 | 1473 | 13 | 1 | 80 | 5 | 0 | 0 | 2 | 151 | 434 | 3.0 | 2.0 | 3.0 |
| Start and roads | 2 | 51 | 72 | 8 | 1 | 84 | 6 | 0 | 0 | 1 | 13 | 420 | 4.5 | 1.5 | 3.5 |
| Resources hub | 2 | 112 | 560 | 3 | 0 | 81 | 1 | 0 | 0 | 0 | 19 | 466 | 3.0 | 1.0 | 2.0 |
| Bible book page | 2 | 72 | 5402 | 28 | 1 | 81 | 1 | 0 | 0 | 2 | 48 | 234 | 4.5 | 2.0 | 3.0 |
| Homepage | 1 | 97 | 523 | 9 | 0 | 82 | 22 | 1 | 0 | 1 | 398 | 308 | 4.0 | 4.0 | 4.0 |
| My Library and progress | 1 | 71 | 246 | 3 | 1 | 88 | 1 | 0 | 1 | 0 | 13 | 552 | 4.0 | 2.0 | 4.0 |

### Notes, template by template

**Homepage** (`/`). For everyone; the first page most visitors see. 97 words
and 9 choices on the first phone screen. The film card is there but under the
headline and Find; the three steps are a plain numbered list; then eight
picture doors, a dark film reel, a question picker, a shelf of 66 books,
tonight at the table, a history strip, the latest writing and books. 10,558
pixels tall on a phone, about twelve screens. It does the most of any page
and still reads cream-and-black. *Grades 4 / 4 / 4; by eye, clarity is lower
than 4: too many sections, each with its own heading.*

**Start and roads** (`/start`, `/start/quiz`). For the newcomer who taps
"Start here". Clear: a short heading and the roads as picture rows ("I'm
skeptical", "I have doubts", "I'm new to this"). But each road is a list row,
not a card you want to tap, and nothing on the page shows a path you are now
on. `/start/quiz` has 7 small targets. *4.5 / 1.5 / 3.5.*

**Bible chapter** (`/study/bible/:book/:chapter`). For anyone reading. Arrive
from search, Find, a plan, a book page. The text starts under the title, the
Read/Study switch, "Study this chapter", a hint line and "Summary and reading
options": on a phone, verse 1 of Genesis 1 starts a third of the way down the
first screen, under the title, two rows of controls, a hint line and an
options row. 13 choices on the first screen, 5 to 6 of them small. Rich once
you are in (notes, words, cross-references) but none of that is visible at
first. No reading-plan progress on the page. 253 kB. *3 / 2 / 3.*

**Bible book page** (`/study/bible/:book`). Long (2,600 to 8,200 words)
but well folded; 28 choices because every chapter is a button.
*4.5 / 2 / 3.*

**Bible and study hubs** (`/study`, `/study/bible`, `/study/how-to-study`,
`/study/plans`). The doors into the Bible. `/study` and How to study are
among the clearest pages on the site (5 / 3 / 4).

**Study Bible explore pages** (timeline, atlas, key words, hard passages,
books at a glance, key chapters, themes, cross-references, the story of the
Bible). `/study/bible/story` puts 275 words on the first screen. Interactive in
substance, but the first screen of each is a heading and a paragraph in
black on cream (0% colour); the interaction starts below the fold. *3.1 /
1.7 / 2.6.* Prime ground for "a timeline you can scrub, an atlas you can
tap" (Round 3).

**Bible word study** (`/study/words`, `/study/word/:strong`). Plain lists. A
word page weighs 107 kB. *3 / 1.7 / 2.7.*

**Bible films** (`/study/films`, `/study/explorer/*`). The liveliest content
on the site, and the pages that hold it are still cream lists: 133 words
above the fold on `/study/films`, posters below. Search, series and length
filters work. *4.4 / 2.6 / 3.7.*

**Doctrine study** (`/study/bible/doctrines`, `/theology/doctrine/:slug`).
Step one of the three ("Know what you believe"). 115 words above the fold,
4,900 words a page, one choice on the first screen, no next study offered on
most. *3.2 / 1.4 / 2.6.*

**Academy and tracks** (`/academy`, `/academy/:program`, `/tracks/*`). The
heart of "show progress". The Academy opens with a 37-word introduction and a
button "Choose where to begin", then four facts with icons; your progress
appears only as thin bars inside program cards further down. A track session
is clear and has a real "next". *3.4 / 1.4 / 3.1.* The Academy front page
alone: *3 / 1 / 2*, the lowest "would a 16-year-old stay" of the 20 that
matter most.

**Church history** (`/theology/history`, traditions, the timeline and
witness pages). The course front is good (a large drawing, "Pick up at
lesson 14", a timeline you can step through: 4 / 3 / 4). The witness and
timeline pages under `/justice` and `/disruption` jump as they load (above).

**Creeds and context guides** (`/resources/creeds/*`, `/resources/context/*`).
Long (3,900 words) reference documents, cream, well folded. *3.6 / 1.9 /
2.5.*

**Theology reference** (glossary, passage, which view, reading the Bible,
search). Dense and useful; 2,400 words average; `/theology/reading-the-bible`
puts 215 words on the first screen. No next step on any. *3.1 / 1.5 / 2.6.*

**Where Christians differ** (`/compare/*`). Side-by-side views; one choice on
the first screen; no next comparison offered. *3 / 2 / 3.2.*

**Hard-question answer** (`/answers/:slug`, `/questions/:area/:slug`). For
the skeptic and the doubter. The answer begins on the first screen, which is
right, but as a wall: 145 to 162 words on a phone, black on cream, one
choice. Contents, sources and "next question" are good and sit at the
bottom. *3 / 1.5 / 2.5.*

**Questions hubs** (`/answers`, `/questions`, `/topics`, `/skeptics`).
`/topics` is clear with a drawing (4 / 3 / 4); `/answers` is a plain list.

**Everyday life guides** (`/life/*`, `/wisdom/*`, `/how-tos/*`, `/plans/*`).
Step three ("Learn to live it well"). `/life` runs 4,660 words; the eight-week
plans put about 200 words on the first screen. *3.3 / 1.6 / 2.6.*

**Family and devotions** (`/family/*`). The best-looking area today: a big
coloured drawing of the house, "Tonight at the table" as the first card, one
clear button. 8% colour on `/family`, the highest of the 20 pages that
matter. *4.3 / 2.2 / 3.3.* `/family/reading-plans` jumps on load.

**Care and Find Help** (`/help`, `/help/:slug`). Crisis lines first, on dark,
then "What are you facing?" and a field to type in. This must stay calm; the
census grade (2.3 / 2 / 1.7) is not a target here. Notes: `/help/anxiety`
puts 171 words on the first screen; each page runs about 4,000 words.

**Essays** (`/writing`, `/writing/:slug`). `/writing` is the most visual page
on the site (42% pictures, 8% colour; 5 / 4 / 5). One essay page has a file
that answers 404.

**Small group guides** (`/studyguides`, `/studyguides/*`, `/pathways/*`,
`/group-guide/*`). The wordiest first screens on the site: 457 and 323 words
(addiction and recovery; marriage), and up to 16,800 words a guide. No
pictures, no next step. *2.9 / 1.4 / 2.1.*

**Tools** (`/tools/*`, 32 pages). Interactive by nature; first screens are
plain; many small targets (14 on `/tools/bible-on`). *3.5 / 1.9 / 3.*

**My Library** (`/my-library`). Exactly the right idea ("Pick up where you
left off"), drawn as a plain list on cream; nothing tells a reader what they
have finished. *4 / 2 / 4.*

**The nation series** (`/nation/*`, 15 pages, out of the menu). Long essays
in James's voice; 150 words on the first screen, no choices, no next. *2.8 /
1.2 / 2.2.* Redesign touches only how they are shown.

**Books and downloads**, **ebook landing pages** (23 single-word addresses
such as `/consider-the-birds`, each now "This ebook is being revised" for a
held title) and **thank-you pages** (23). Short, clear, plain; the held-title
pages are working as designed.

**About, connect, support**, **search and explore**, **self-checks**,
**legal**, **resources hub**, **previews and 404**: small pages, mostly
clear, all cream. `/search` weighs 160 kB (its index).

**Redirects** (94 addresses). Every one landed on a live page. None are
pages to redesign.

## The 20 pages that matter most

Ranked by purpose (no traffic data exists; see Limits): the front door, the
newcomer's first steps, the three steps, the Bible, the Academy and progress,
the films, the hard questions, and the family at the table.

| # | Page | Why it matters | Words above fold | Choices | Colour % | Picture % | C / L / T |
|---|---|---|---|---|---|---|---|
| 1 | `/` | The front door; the film must be first | 97 | 9 | 0 | 22 | 4 / 4 / 4 |
| 2 | `/start` | A newcomer's first tap | 65 | 6 | 1 | 12 | 4 / 1 / 3 |
| 3 | `/study/bible/genesis/1` | Reading the Bible itself (chapter pages, all 1,189) | 122 | 13 | 1 | 4 | 3 / 2 / 3 |
| 4 | `/study/bible` | Choosing a book | 66 | 16 | 1 | 1 | 3 / 2 / 3 |
| 5 | `/study` | The Bible door | 45 | 2 | 1 | 40 | 5 / 3 / 4 |
| 6 | `/study/how-to-study` | How to study, step by step | 59 | 5 | 1 | 23 | 5 / 3 / 4 |
| 7 | `/academy` | The Academy and visible progress | 117 | 1 | 0 | 1 | 3 / 1 / 2 |
| 8 | `/tracks` | Every track | 101 | 5 | 1 | 1 | 4 / 1 / 3 |
| 9 | `/my-library` | Your progress in one place | 71 | 3 | 1 | 1 | 4 / 2 / 4 |
| 10 | `/study/films` | The film library | 133 | 10 | 0 | 6 | 4 / 3 / 4 |
| 11 | `/study/bible/doctrines` | Step 1: Know what you believe | 98 | 2 | 0 | 26 | 3 / 2 / 3 |
| 12 | `/theology/history` | Step 2: Understand why (the roots) | 30 | 10 | 1 | 23 | 4 / 3 / 4 |
| 13 | `/life` | Step 3: Learn to live it well | 59 | 10 | 1 | 1 | 3 / 2 / 2 |
| 14 | `/answers` | The hard questions | 58 | 8 | 0 | 1 | 4 / 1 / 3 |
| 15 | `/answers/did-the-resurrection-actually-happen` | One hard-question answer | 145 | 1 | 0 | 1 | 3 / 1 / 2 |
| 16 | `/topics` | Questions by subject | 39 | 5 | 1 | 23 | 4 / 3 / 4 |
| 17 | `/family` | Tonight at the table | 52 | 3 | 8 | 23 | 5 / 3 / 4 |
| 18 | `/help` | Find Help (calm, crisis lines first) | 94 | 9 | 1 | 1 | 3 / 2 / 3 |
| 19 | `/search` | Find | 53 | 5 | 0 | 1 | 4 / 2 / 3 |
| 20 | `/writing` | Essays | 29 | 7 | 8 | 42 | 5 / 4 / 5 |

## What this means for the redesign

- Colour is the single largest gap, and the cheapest to close: tokens flow
  through every template, so one palette change moves all 264 pages.
- Words above the fold come next: the heads of the chapter page, the
  Academy, answers, doctrine studies, life plans and group guides each need
  their opening cut or folded, not rewritten (their wording is James's).
- Progress: the Academy, My Library and the chapter page should show what
  the device already knows. No new storage is needed.
- Pictures: the films' own drawings are the illustration library. They are
  cream-and-mustard line drawings themselves, so colour must come from the
  page around them (tinted panels, or white lines on a colour field), not
  from the drawings.
- Fix the five broken pages when their templates come up (Round 4).

## Appendix: every page

C = clarity, L = life, T = would a 16-year-old stay. "Lands on" is filled
when the address redirects. kB is after cache (see Limits).

| Address | Template | Status | Lands on | Words above fold | Total words | Choices | Colour % | Picture % | kB | LCP ms | CLS | C | L | T |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `/about` | About, connect, support | 200 |  | 130 | 1310 | 1 | 0 | 2 | 2 | 400 | 0 | 3 | 1 | 2 |
| `/app` | About, connect, support | 200 |  | 40 | 220 | 4 | 1 | 15 | 10 | 456 | 0 | 4 | 2 | 3 |
| `/connect` | About, connect, support | 200 |  | 49 | 321 | 3 | 6 | 24 | 10 | 300 | 0 | 4 | 3 | 4 |
| `/contact` | About, connect, support | 200 |  | 82 | 120 | 6 | 0 | 1 | 6 | 124 | 0 | 4 | 2 | 3 |
| `/speaking` | About, connect, support | 200 |  | 55 | 226 | 5 | 0 | 1 | 9 | 500 | 0 | 4 | 2 | 3 |
| `/subscribe` | About, connect, support | 200 |  | 71 | 130 | 2 | 1 | 1 | 2 | 120 | 0 | 4 | 2 | 3 |
| `/support` | About, connect, support | 200 |  | 80 | 413 | 1 | 1 | 1 | 10 | 244 | 0 | 4 | 2 | 3 |
| `/support/thanks` | About, connect, support | 200 |  | 61 | 61 | 4 | 1 | 1 | 6 | 500 | 0 | 4 | 1 | 3 |
| `/academy` | Academy and tracks | 200 |  | 117 | 1089 | 1 | 0 | 1 | 53 | 156 | 0 | 3 | 1 | 2 |
| `/academy/beliefs` | Academy and tracks | 200 |  | 116 | 448 | 3 | 1 | 1 | 5 | 204 | 0 | 4 | 1 | 3 |
| `/academy/certificate/track/new-to-this` | Academy and tracks | 200 |  | 70 | 71 | 1 | 1 | 0 | 12 | 416 | 0 | 5 | 1 | 4 |
| `/academy/exploring` | Academy and tracks | 200 |  | 111 | 401 | 3 | 1 | 1 | 8 | 156 | 0 | 4 | 1 | 3 |
| `/academy/learned` | Academy and tracks | 200 |  | 76 | 76 | 2 | 0 | 1 | 44 | 500 | 0 | 4 | 1 | 3 |
| `/tracks` | Academy and tracks | 200 |  | 101 | 1184 | 5 | 1 | 1 | 11 | 276 | 0 | 4 | 1 | 3 |
| `/tracks/living-marriage` | Academy and tracks | 200 |  | 165 | 458 | 3 | 0 | 1 | 18 | 176 | 0 | 4 | 1 | 3 |
| `/tracks/living-marriage/leader` | Academy and tracks | 200 |  | 150 | 2681 | 5 | 0 | 1 | 10 | 224 | 0 | 2 | 2 | 3 |
| `/tracks/living-marriage/print` | Academy and tracks | 200 |  | 152 | 4940 | 5 | 0 | 0 | 16 | 176 | 0 | 2 | 2 | 2 |
| `/tracks/skeptical` | Academy and tracks | 200 |  | 189 | 579 | 3 | 0 | 1 | 24 | 204 | 0 | 4 | 1 | 3 |
| `/tracks/skeptical/1` | Academy and tracks | 200 |  | 185 | 581 | 3 | 0 | 0 | 11 | 176 | 0 | 3 | 2 | 4 |
| `/tracks/skeptical/leader` | Academy and tracks | 200 |  | 109 | 3423 | 5 | 0 | 1 | 15 | 188 | 0 | 3 | 2 | 3 |
| `/tracks/skeptical/print` | Academy and tracks | 200 |  | 164 | 6428 | 5 | 0 | 0 | 22 | 172 | 0 | 3 | 2 | 3 |
| `/tracks/study-method/4` | Academy and tracks | 200 |  | 139 | 687 | 5 | 0 | 0 | 18 | 212 | 0 | 3 | 2 | 4 |
| `/study` | Bible and study hubs | 200 |  | 45 | 528 | 2 | 1 | 40 | 2 | 408 | 0 | 5 | 3 | 4 |
| `/study/bible` | Bible and study hubs | 200 |  | 66 | 257 | 16 | 1 | 1 | 10 | 220 | 0 | 3 | 2 | 3 |
| `/study/how-to-study` | Bible and study hubs | 200 |  | 59 | 469 | 5 | 1 | 23 | 12 | 636 | 0 | 5 | 3 | 4 |
| `/study/plans` | Bible and study hubs | 200 |  | 70 | 398 | 9 | 1 | 7 | 10 | 260 | 0 | 4 | 2 | 3 |
| `/study/bible/genesis` | Bible book page | 200 |  | 80 | 8168 | 50 | 0 | 1 | 77 | 244 | 0 | 4 | 2 | 2 |
| `/study/bible/zephaniah` | Bible book page | 200 |  | 64 | 2635 | 6 | 1 | 1 | 20 | 224 | 0 | 5 | 2 | 4 |
| `/study/bible/genesis/1` | Bible chapter | 200 |  | 122 | 1860 | 13 | 1 | 4 | 253 | 620 | 0 | 3 | 2 | 3 |
| `/study/bible/proverbs/16` | Bible chapter | 200 |  | 98 | 1086 | 12 | 1 | 5 | 50 | 248 | 0 | 3 | 2 | 3 |
| `/study/explorer` | Bible films | 200 |  | 76 | 6192 | 1 | 0 | 1 | 21 | 168 | 0 | 3 | 2 | 3 |
| `/study/explorer/abrahams-road` | Bible films | 200 |  | 123 | 356 | 2 | 0 | 1 | 13 | 236 | 0 | 4 | 2 | 3 |
| `/study/explorer/land` | Bible films | 200 |  | 66 | 827 | 1 | 1 | 17 | 17 | 188 | 0 | 5 | 2 | 4 |
| `/study/explorer/pauls-travels` | Bible films | 200 |  | 119 | 317 | 3 | 0 | 1 | 48 | 232 | 0 | 4 | 2 | 3 |
| `/study/explorer/watch/bible-two-minutes` | Bible films | 200 |  | 73 | 324 | 3 | 1 | 23 | 87 | 1228 | 0 | 5 | 3 | 4 |
| `/study/explorer/watch/holy-spirit` | Bible films | 200 |  | 84 | 406 | 3 | 0 | 23 | 16 | 1084 | 0 | 5 | 3 | 4 |
| `/study/films` | Bible films | 200 |  | 133 | 2011 | 10 | 0 | 6 | 22 | 516 | 0 | 4 | 3 | 4 |
| `/study/films/watch/the-cross-and-the-sword` | Bible films | 200 |  | 63 | 1541 | 5 | 1 | 22 | 14 | 192 | 0 | 5 | 3 | 4 |
| `/study/films/watch/the-messiah-you-want-vs-the-messiah-you-need` | Bible films | 200 |  | 70 | 1634 | 5 | 1 | 22 | 60 | 260 | 0 | 5 | 3 | 4 |
| `/study/word` | Bible word study | 200 |  | 98 | 201 | 4 | 1 | 1 | 5 | 160 | 0 | 3 | 1 | 2 |
| `/study/word/G26` | Bible word study | 200 |  | 115 | 1041 | 4 | 0 | 0 | 200 | 748 | 0.001 | 3 | 2 | 3 |
| `/study/words` | Bible word study | 200 |  | 75 | 577 | 12 | 0 | 1 | 116 | 208 | 0 | 3 | 2 | 3 |
| `/books` | Books and downloads | 200 |  | 54 | 391 | 2 | 1 | 25 | 2 | 128 | 0 | 4 | 2 | 4 |
| `/books/a-higher-allegiance` | Books and downloads | 200 |  | 24 | 609 | 2 | 1 | 31 | 15 | 512 | 0 | 4 | 3 | 4 |
| `/books/believe` | Books and downloads | 200 |  | 22 | 468 | 2 | 1 | 31 | 9 | 496 | 0 | 4 | 2 | 3 |
| `/books/bible-and-homosexuality` | Books and downloads | 200 |  | 21 | 366 | 2 | 1 | 31 | 47 | 464 | 0 | 4 | 2 | 3 |
| `/books/bible-and-transgender-identity` | Books and downloads | 200 |  | 20 | 369 | 2 | 1 | 31 | 57 | 472 | 0 | 4 | 2 | 3 |
| `/books/blind-spots` | Books and downloads | 200 |  | 30 | 425 | 2 | 1 | 31 | 9 | 616 | 0 | 5 | 3 | 4 |
| `/books/critical-race-theory-biblical` | Books and downloads | 200 |  | 21 | 431 | 2 | 5 | 31 | 60 | 444 | 0 | 4 | 3 | 4 |
| `/books/deconstruction-of-faith` | Books and downloads | 200 |  | 19 | 544 | 2 | 6 | 31 | 59 | 476 | 0 | 4 | 3 | 4 |
| `/books/the-reliability-of-scripture` | Books and downloads | 200 |  | 27 | 429 | 2 | 4 | 31 | 48 | 404 | 0 | 5 | 3 | 4 |
| `/downloads` | Books and downloads | 200 |  | 124 | 3611 | 2 | 1 | 1 | 2 | 412 | 0 | 2 | 2 | 2 |
| `/downloads/thanks` | Books and downloads | 200 |  | 70 | 70 | 6 | 1 | 1 | 8 | 460 | 0 | 4 | 1 | 3 |
| `/help` | Care and Find Help | 200 |  | 94 | 1914 | 9 | 1 | 1 | 10 | 220 | 0 | 3 | 2 | 3 |
| `/help/anxiety` | Care and Find Help | 200 |  | 171 | 5308 | 5 | 1 | 0 | 30 | 696 | 0 | 2 | 2 | 1 |
| `/help/work-burnout` | Care and Find Help | 200 |  | 141 | 5224 | 0 | 0 | 0 | 30 | 612 | 0 | 2 | 2 | 1 |
| `/disruption/witnesses` | Church history | 200 |  | 126 | 2262 | 2 | 1 | 1 | 13 | 840 | 0.655 | 3 | 1 | 3 |
| `/justice/timeline` | Church history | 200 |  | 152 | 495 | 5 | 0 | 1 | 24 | 684 | 0.384 | 3 | 2 | 3 |
| `/justice/witnesses` | Church history | 200 |  | 170 | 2077 | 2 | 1 | 1 | 11 | 808 | 0.609 | 3 | 1 | 2 |
| `/theology/history` | Church history | 200 |  | 30 | 549 | 10 | 1 | 23 | 17 | 200 | 0 | 4 | 3 | 4 |
| `/theology/history/people` | Church history | 200 |  | 53 | 665 | 4 | 0 | 1 | 43 | 220 | 0 | 4 | 2 | 3 |
| `/theology/history/the-global-church` | Church history | 200 |  | 87 | 2267 | 1 | 0 | 1 | 196 | 476 | 0 | 4 | 2 | 4 |
| `/theology/traditions` | Church history | 200 |  | 152 | 728 | 1 | 0 | 1 | 15 | 592 | 0 | 3 | 2 | 3 |
| `/resources/context` | Creeds and context guides | 200 |  | 49 | 554 | 5 | 3 | 20 | 8 | 508 | 0 | 4 | 2 | 3 |
| `/resources/context/pharisees-sadducees-essenes` | Creeds and context guides | 200 |  | 94 | 1246 | 4 | 2 | 0 | 12 | 264 | 0 | 3 | 2 | 3 |
| `/resources/context/wisdom-and-the-nations` | Creeds and context guides | 200 |  | 52 | 1265 | 4 | 3 | 0 | 15 | 620 | 0 | 4 | 2 | 3 |
| `/resources/context/world/honor-and-shame` | Creeds and context guides | 200 |  | 68 | 10500 | 5 | 3 | 23 | 88 | 236 | 0 | 4 | 2 | 2 |
| `/resources/context/world/old-testament-world` | Creeds and context guides | 200 |  | 59 | 10722 | 4 | 7 | 23 | 53 | 256 | 0 | 4 | 3 | 3 |
| `/resources/creeds` | Creeds and context guides | 200 |  | 49 | 176 | 3 | 1 | 1 | 8 | 848 | 0 | 4 | 2 | 3 |
| `/resources/creeds/london-baptist-confession-1689-summary` | Creeds and context guides | 200 |  | 145 | 3009 | 0 | 1 | 0 | 24 | 688 | 0 | 3 | 1 | 1 |
| `/resources/creeds/thirty-nine-articles-summary` | Creeds and context guides | 200 |  | 119 | 3420 | 0 | 1 | 0 | 21 | 892 | 0 | 3 | 1 | 2 |
| `/study/bible/doctrines` | Doctrine study | 200 |  | 98 | 1786 | 2 | 0 | 26 | 2 | 416 | 0 | 3 | 2 | 3 |
| `/study/bible/doctrines/repentance` | Doctrine study | 200 |  | 83 | 6473 | 1 | 0 | 4 | 41 | 224 | 0 | 5 | 2 | 4 |
| `/study/bible/doctrines/revelation` | Doctrine study | 200 |  | 73 | 6043 | 2 | 0 | 8 | 43 | 220 | 0 | 4 | 1 | 3 |
| `/theology/doctrine/anthropology` | Doctrine study | 200 |  | 162 | 4825 | 0 | 1 | 0 | 27 | 268 | 0 | 2 | 1 | 1 |
| `/theology/doctrine/miracles` | Doctrine study | 200 |  | 158 | 5243 | 0 | 1 | 0 | 27 | 184 | 0 | 2 | 1 | 2 |
| `/alone-in-a-crowded-church` | Ebook landing pages | 200 |  | 90 | 159 | 4 | 1 | 3 | 5 | 452 | 0 | 4 | 1 | 3 |
| `/babylon` | Ebook landing pages | 200 |  | 86 | 155 | 4 | 1 | 3 | 5 | 464 | 0 | 4 | 1 | 3 |
| `/be-true-to-yourself` | Ebook landing pages | 200 |  | 89 | 158 | 4 | 1 | 3 | 5 | 444 | 0 | 4 | 1 | 3 |
| `/born-again-from-atheism` | Ebook landing pages | 200 |  | 89 | 158 | 4 | 1 | 3 | 5 | 512 | 0 | 4 | 1 | 3 |
| `/consider-the-birds` | Ebook landing pages | 200 |  | 88 | 157 | 4 | 1 | 3 | 6 | 440 | 0 | 4 | 1 | 3 |
| `/covenant` | Ebook landing pages | 200 |  | 86 | 155 | 4 | 1 | 3 | 5 | 448 | 0 | 4 | 1 | 3 |
| `/faith-after-deconstruction` | Ebook landing pages | 200 |  | 88 | 157 | 4 | 1 | 3 | 5 | 512 | 0 | 4 | 1 | 3 |
| `/healwell` | Ebook landing pages | 200 |  | 91 | 160 | 4 | 1 | 3 | 5 | 484 | 0 | 3 | 1 | 2 |
| `/heaven-is-not-your-reward` | Ebook landing pages | 200 |  | 90 | 159 | 4 | 1 | 3 | 5 | 788 | 0 | 4 | 1 | 3 |
| `/how-to-read-the-bible` | Ebook landing pages | 200 |  | 90 | 159 | 4 | 1 | 3 | 5 | 452 | 0 | 4 | 1 | 3 |
| `/marriage-in-ministry` | Ebook landing pages | 200 |  | 88 | 157 | 4 | 1 | 3 | 5 | 460 | 0 | 4 | 1 | 3 |
| `/ordinary-holiness` | Ebook landing pages | 200 |  | 87 | 156 | 4 | 1 | 3 | 5 | 496 | 0 | 4 | 1 | 3 |
| `/prayer-in-the-dark` | Ebook landing pages | 200 |  | 89 | 158 | 4 | 1 | 3 | 5 | 564 | 0 | 4 | 1 | 3 |
| `/prophetic-justice-101` | Ebook landing pages | 200 |  | 88 | 157 | 4 | 1 | 3 | 5 | 500 | 0 | 4 | 1 | 3 |
| `/rule-of-life` | Ebook landing pages | 200 |  | 88 | 157 | 4 | 1 | 3 | 5 | 496 | 0 | 4 | 1 | 3 |
| `/sermon-on-the-mount-as-politics` | Ebook landing pages | 200 |  | 92 | 161 | 4 | 1 | 3 | 5 | 512 | 0 | 3 | 1 | 2 |
| `/the-body-you-left` | Ebook landing pages | 200 |  | 89 | 158 | 4 | 1 | 3 | 5 | 532 | 0 | 4 | 1 | 3 |
| `/the-god-who-is-not-nice` | Ebook landing pages | 200 |  | 91 | 160 | 4 | 1 | 3 | 5 | 496 | 0 | 3 | 1 | 2 |
| `/the-loneliness-of-the-pastor` | Ebook landing pages | 200 |  | 90 | 159 | 4 | 1 | 3 | 5 | 488 | 0 | 4 | 1 | 3 |
| `/the-scandal-of-the-cross` | Ebook landing pages | 200 |  | 90 | 159 | 4 | 1 | 3 | 5 | 524 | 0 | 4 | 1 | 3 |
| `/what-belongs-to-the-poor` | Ebook landing pages | 200 |  | 90 | 159 | 4 | 1 | 3 | 5 | 516 | 0 | 4 | 1 | 3 |
| `/where-your-treasure-is` | Ebook landing pages | 200 |  | 89 | 158 | 4 | 1 | 3 | 5 | 536 | 0 | 4 | 1 | 3 |
| `/why-not-what` | Ebook landing pages | 200 |  | 88 | 157 | 4 | 1 | 3 | 5 | 504 | 0 | 4 | 1 | 3 |
| `/alone-in-a-crowded-church/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 388 | 0 | 4 | 1 | 3 |
| `/babylon/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 392 | 0 | 4 | 1 | 3 |
| `/be-true-to-yourself/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 412 | 0 | 4 | 1 | 3 |
| `/born-again-from-atheism/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 396 | 0 | 4 | 1 | 3 |
| `/consider-the-birds/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 13 | 392 | 0 | 4 | 1 | 3 |
| `/covenant/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 656 | 0 | 4 | 1 | 3 |
| `/faith-after-deconstruction/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 392 | 0 | 4 | 1 | 3 |
| `/healwell/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 380 | 0 | 4 | 1 | 3 |
| `/heaven-is-not-your-reward/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 388 | 0 | 4 | 1 | 3 |
| `/how-to-read-the-bible/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 400 | 0 | 4 | 1 | 3 |
| `/marriage-in-ministry/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 400 | 0 | 4 | 1 | 3 |
| `/ordinary-holiness/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 400 | 0 | 4 | 1 | 3 |
| `/prayer-in-the-dark/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 392 | 0 | 4 | 1 | 3 |
| `/prophetic-justice-101/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 456 | 0 | 4 | 1 | 3 |
| `/rule-of-life/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 404 | 0 | 4 | 1 | 3 |
| `/sermon-on-the-mount-as-politics/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 400 | 0 | 4 | 1 | 3 |
| `/the-body-you-left/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 396 | 0 | 4 | 1 | 3 |
| `/the-god-who-is-not-nice/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 404 | 0 | 4 | 1 | 3 |
| `/the-loneliness-of-the-pastor/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 384 | 0 | 4 | 1 | 3 |
| `/the-scandal-of-the-cross/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 392 | 0 | 4 | 1 | 3 |
| `/what-belongs-to-the-poor/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 400 | 0 | 4 | 1 | 3 |
| `/where-your-treasure-is/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 400 | 0 | 4 | 1 | 3 |
| `/why-not-what/thank-you` | Ebook thank-you pages | 200 |  | 57 | 57 | 4 | 4 | 0 | 10 | 412 | 0 | 4 | 1 | 3 |
| `/writing` | Essays | 200 |  | 29 | 1069 | 7 | 8 | 42 | 2 | 160 | 0 | 5 | 4 | 5 |
| `/writing/do-i-have-to-go-to-church-to-be-a-christian` | Essays | 200 |  | 162 | 2821 | 3 | 0 | 0 | 21 | 224 | 0 | 3 | 2 | 4 |
| `/writing/the-early-church-under-rome` | Essays | 200 |  | 160 | 4191 | 3 | 0 | 0 | 109 | 244 | 0 | 3 | 2 | 2 |
| `/how-tos` | Everyday life guides | 200 |  | 61 | 5422 | 14 | 1 | 1 | 21 | 460 | 0 | 2 | 2 | 2 |
| `/how-tos/dm-how-to-build-a-weekly-rhythm-you-can-actually-keep` | Everyday life guides | 200 |  | 148 | 1098 | 0 | 0 | 0 | 13 | 616 | 0 | 3 | 1 | 2 |
| `/how-tos/rel-how-to-handle-loneliness` | Everyday life guides | 200 |  | 126 | 836 | 0 | 0 | 0 | 9 | 612 | 0 | 3 | 1 | 2 |
| `/life` | Everyday life guides | 200 |  | 59 | 4660 | 10 | 1 | 1 | 28 | 456 | 0 | 3 | 2 | 2 |
| `/life/assessment` | Everyday life guides | 200 |  | 148 | 272 | 3 | 0 | 1 | 76 | 456 | 0 | 4 | 1 | 3 |
| `/life/making-disciples-at-the-table` | Everyday life guides | 200 |  | 187 | 5514 | 0 | 1 | 0 | 151 | 588 | 0 | 2 | 1 | 1 |
| `/plans` | Everyday life guides | 200 |  | 60 | 923 | 6 | 0 | 1 | 13 | 460 | 0 | 4 | 2 | 4 |
| `/plans/decisions` | Everyday life guides | 200 |  | 200 | 2812 | 0 | 1 | 0 | 18 | 548 | 0 | 3 | 2 | 3 |
| `/plans/marriage` | Everyday life guides | 200 |  | 192 | 2548 | 0 | 1 | 0 | 21 | 580 | 0 | 3 | 2 | 3 |
| `/wisdom` | Everyday life guides | 200 |  | 76 | 568 | 7 | 1 | 1 | 252 | 516 | 0 | 4 | 1 | 3 |
| `/wisdom/losing-a-spouse` | Everyday life guides | 200 |  | 136 | 2421 | 7 | 1 | 1 | 15 | 212 | 0 | 4 | 2 | 3 |
| `/wisdom/wayward-child` | Everyday life guides | 200 |  | 141 | 2294 | 8 | 1 | 1 | 38 | 744 | 0 | 4 | 2 | 3 |
| `/family` | Family and devotions | 200 |  | 52 | 468 | 3 | 8 | 23 | 2 | 124 | 0 | 5 | 3 | 4 |
| `/family/catechism` | Family and devotions | 200 |  | 86 | 990 | 3 | 0 | 1 | 96 | 216 | 0 | 4 | 2 | 3 |
| `/family/devotions` | Family and devotions | 200 |  | 86 | 1086 | 10 | 1 | 0 | 15 | 480 | 0 | 4 | 2 | 3 |
| `/family/devotions/identity` | Family and devotions | 200 |  | 95 | 490 | 6 | 1 | 0 | 16 | 680 | 0 | 4 | 2 | 3 |
| `/family/devotions/trusting-enough-to-obey` | Family and devotions | 200 |  | 74 | 413 | 7 | 1 | 0 | 46 | 248 | 0 | 5 | 2 | 4 |
| `/family/reading-plans` | Family and devotions | 200 |  | 111 | 324 | 3 | 1 | 1 | 24 | 392 | 0.108 | 4 | 2 | 3 |
| `/answers/did-the-resurrection-actually-happen` | Hard-question answer | 200 |  | 145 | 2551 | 1 | 0 | 1 | 17 | 144 | 0 | 3 | 1 | 2 |
| `/answers/what-about-those-who-never-heard` | Hard-question answer | 200 |  | 153 | 2543 | 1 | 0 | 1 | 12 | 296 | 0 | 3 | 1 | 2 |
| `/questions/god/the-cosmological-argument` | Hard-question answer | 200 |  | 170 | 2857 | 1 | 1 | 0 | 28 | 712 | 0 | 3 | 2 | 3 |
| `/questions/old-testament/did-the-exodus-happen` | Hard-question answer | 200 |  | 181 | 2618 | 1 | 1 | 0 | 19 | 776 | 0 | 3 | 2 | 3 |
| `/` | Homepage | 200 |  | 97 | 523 | 9 | 0 | 22 | 398 | 308 | 0 | 4 | 4 | 4 |
| `/accessibility` | Legal | 200 |  | 116 | 208 | 0 | 1 | 0 | 6 | 472 | 0 | 3 | 1 | 2 |
| `/privacy` | Legal | 200 |  | 157 | 590 | 0 | 0 | 0 | 7 | 664 | 0 | 3 | 1 | 2 |
| `/terms` | Legal | 200 |  | 146 | 184 | 0 | 0 | 0 | 6 | 472 | 0 | 3 | 1 | 2 |
| `/my-library` | My Library and progress | 200 |  | 71 | 246 | 3 | 1 | 1 | 13 | 552 | 0 | 4 | 2 | 4 |
| `/404` | Previews and 404 | 200 |  | 42 | 42 | 3 | 0 | 0 | 9 | 144 | 0 | 4 | 1 | 3 |
| `/preview/explore/history` | Previews and 404 | 200 |  | 75 | 500 | 10 | 1 | 25 | 56 | 768 | 0 | 5 | 2 | 4 |
| `/preview/home` | Previews and 404 | 200 |  | 69 | 767 | 3 | 1 | 19 | 12 | 508 | 0 | 5 | 2 | 4 |
| `/answers` | Questions hubs | 200 |  | 58 | 314 | 8 | 0 | 1 | 2 | 108 | 0 | 4 | 1 | 3 |
| `/questions` | Questions hubs | 200 |  | 71 | 313 | 4 | 0 | 1 | 7 | 204 | 0 | 4 | 1 | 3 |
| `/questions/claims` | Questions hubs | 200 |  | 107 | 7297 | 3 | 1 | 0 | 26 | 252 | 0 | 2 | 1 | 1 |
| `/questions/jesus` | Questions hubs | 200 |  | 136 | 1254 | 2 | 0 | 0 | 13 | 188 | 0 | 3 | 1 | 2 |
| `/skeptic-track` | Questions hubs | 200 |  | 83 | 395 | 0 | 1 | 0 | 116 | 508 | 0 | 4 | 1 | 3 |
| `/skeptics` | Questions hubs | 200 |  | 65 | 295 | 5 | 1 | 23 | 8 | 612 | 0 | 5 | 3 | 4 |
| `/theology/compare` | Questions hubs | 200 |  | 59 | 757 | 3 | 2 | 1 | 19 | 608 | 0 | 4 | 1 | 3 |
| `/topics` | Questions hubs | 200 |  | 39 | 617 | 5 | 1 | 23 | 10 | 176 | 0 | 4 | 3 | 4 |
| `/topics/faith-politics-and-the-flag` | Questions hubs | 200 |  | 187 | 846 | 1 | 0 | 0 | 19 | 628 | 0 | 4 | 2 | 3 |
| `/topics/living-after-christendom` | Questions hubs | 200 |  | 151 | 686 | 1 | 0 | 0 | 22 | 660 | 0 | 4 | 2 | 3 |
| `/after-christendom` | Redirects (land elsewhere) | 200 | `/writing` | 65 | 134 | 6 | 1 | 3 | 2 | 196 | 0 | 4 | 2 | 3 |
| `/article-collections` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 176 | 0 | 5 | 4 | 5 |
| `/articles` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 180 | 0 | 5 | 4 | 5 |
| `/authors/james-bell` | Redirects (land elsewhere) | 200 | `/about` | 130 | 1310 | 1 | 0 | 2 | 67 | 524 | 0 | 3 | 1 | 2 |
| `/book-bundles` | Redirects (land elsewhere) | 200 | `/books` | 54 | 391 | 2 | 1 | 25 | 2 | 176 | 0 | 4 | 2 | 4 |
| `/books/believe/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 480 | 0 | 2 | 2 | 2 |
| `/books/bible-and-homosexuality/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 468 | 0 | 2 | 2 | 2 |
| `/books/bible-and-transgender-identity/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 472 | 0 | 2 | 2 | 2 |
| `/books/critical-race-theory-biblical/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 480 | 0 | 2 | 2 | 2 |
| `/books/deconstruction-of-faith/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 500 | 0 | 2 | 2 | 2 |
| `/books/raising-believers` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 47 | 548 | 0 | 2 | 2 | 2 |
| `/books/raising-believers/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 480 | 0 | 2 | 2 | 2 |
| `/books/the-monster-in-the-mirror` | Redirects (land elsewhere) | 200 | `/books/blind-spots` | 30 | 425 | 2 | 1 | 31 | 2 | 468 | 0 | 5 | 3 | 4 |
| `/books/the-monster-in-the-mirror/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 464 | 0 | 2 | 2 | 2 |
| `/books/the-reliability-of-scripture/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 448 | 0 | 2 | 2 | 2 |
| `/books/when-god-bless-america` | Redirects (land elsewhere) | 200 | `/books/a-higher-allegiance` | 24 | 609 | 2 | 1 | 31 | 2 | 468 | 0 | 4 | 3 | 4 |
| `/books/when-god-bless-america/thank-you` | Redirects (land elsewhere) | 200 | `/downloads` | 124 | 3611 | 2 | 1 | 1 | 2 | 496 | 0 | 2 | 2 | 2 |
| `/capture-by-the-left` | Redirects (land elsewhere) | 200 | `/writing` | 56 | 220 | 5 | 0 | 3 | 2 | 460 | 0 | 4 | 2 | 3 |
| `/capture-by-the-right` | Redirects (land elsewhere) | 200 | `/writing` | 56 | 220 | 5 | 0 | 3 | 2 | 428 | 0 | 4 | 2 | 3 |
| `/church-history` | Redirects (land elsewhere) | 200 | `/theology/history` | 30 | 549 | 10 | 1 | 23 | 2 | 172 | 0 | 4 | 3 | 4 |
| `/church-hurt` | Redirects (land elsewhere) | 200 | `/help/church-hurt` | 164 | 5299 | 5 | 1 | 0 | 29 | 808 | 0 | 2 | 2 | 1 |
| `/dashboard` | Redirects (land elsewhere) | 200 | `/my-library` | 71 | 246 | 3 | 1 | 1 | 2 | 460 | 0 | 4 | 2 | 4 |
| `/deconstruction` | Redirects (land elsewhere) | 200 | `/help/deconstructing` | 163 | 5272 | 1 | 0 | 0 | 30 | 664 | 0 | 2 | 2 | 2 |
| `/disciple-making` | Redirects (land elsewhere) | 200 | `/tools` | 33 | 923 | 2 | 1 | 23 | 2 | 192 | 0 | 4 | 2 | 4 |
| `/discipleship` | Redirects (land elsewhere) | 200 | `/tools` | 33 | 923 | 2 | 1 | 23 | 2 | 176 | 0 | 4 | 2 | 4 |
| `/disruption` | Redirects (land elsewhere) | 200 | `/writing` | 56 | 220 | 5 | 0 | 3 | 2 | 952 | 0 | 4 | 2 | 3 |
| `/disruption/glossary` | Redirects (land elsewhere) | 200 | `/writing` | 56 | 220 | 5 | 0 | 3 | 2 | 468 | 0 | 4 | 2 | 3 |
| `/disruption/posture` | Redirects (land elsewhere) | 200 | `/writing` | 56 | 220 | 5 | 0 | 3 | 13 | 500 | 0 | 4 | 2 | 3 |
| `/disruption/questions` | Redirects (land elsewhere) | 200 | `/writing` | 56 | 220 | 5 | 0 | 3 | 2 | 644 | 0 | 4 | 2 | 3 |
| `/disruption/topic/x` | Redirects (land elsewhere) | 200 | `/writing` | 56 | 220 | 5 | 0 | 3 | 2 | 568 | 0 | 4 | 2 | 3 |
| `/doubt` | Redirects (land elsewhere) | 200 | `/answers` | 58 | 314 | 8 | 0 | 1 | 122 | 264 | 0 | 4 | 1 | 3 |
| `/exile` | Redirects (land elsewhere) | 200 | `/writing` | 65 | 134 | 6 | 1 | 3 | 25 | 372 | 0 | 4 | 2 | 3 |
| `/faith-crisis` | Redirects (land elsewhere) | 200 | `/help/doubt` | 147 | 4942 | 0 | 0 | 0 | 29 | 692 | 0 | 2 | 2 | 1 |
| `/family/tonight` | Redirects (land elsewhere) | 200 | `/family/devotions/advent-7` | 107 | 263 | 5 | 1 | 0 | 40 | 940 | 0 | 4 | 2 | 3 |
| `/faq` | Redirects (land elsewhere) | 200 | `/answers` | 58 | 314 | 8 | 0 | 1 | 2 | 168 | 0 | 4 | 1 | 3 |
| `/faq/can-science-and-faith-coexist` | Redirects (land elsewhere) | 200 | `/answers/do-i-have-to-choose-between-faith-and-science` | 134 | 2440 | 1 | 0 | 1 | 12 | 576 | 0 | 4 | 1 | 3 |
| `/faq/catholic-vs-protestant` | Redirects (land elsewhere) | 200 | `/theology/traditions` | 152 | 728 | 1 | 0 | 1 | 2 | 468 | 0 | 3 | 2 | 3 |
| `/faq/does-god-exist` | Redirects (land elsewhere) | 200 | `/answers/does-god-actually-exist` | 119 | 2510 | 1 | 0 | 1 | 12 | 240 | 0 | 3 | 1 | 2 |
| `/faq/is-the-bible-historically-accurate` | Redirects (land elsewhere) | 200 | `/answers/why-would-anyone-trust-the-bible` | 107 | 2137 | 1 | 0 | 1 | 11 | 168 | 0 | 4 | 1 | 3 |
| `/faq/what-denomination-should-i-join` | Redirects (land elsewhere) | 200 | `/theology/traditions` | 152 | 728 | 1 | 0 | 1 | 2 | 468 | 0 | 3 | 2 | 3 |
| `/faq/what-do-christians-believe-about-hell` | Redirects (land elsewhere) | 200 | `/answers/is-hell-forever-or-does-it-end` | 145 | 1899 | 1 | 0 | 1 | 11 | 572 | 0 | 4 | 1 | 4 |
| `/faq/what-is-deconstruction` | Redirects (land elsewhere) | 200 | `/answers/what-happens-after-deconstruction` | 158 | 295 | 1 | 0 | 1 | 6 | 560 | 0 | 4 | 1 | 3 |
| `/faq/what-is-religious-trauma` | Redirects (land elsewhere) | 200 | `/help/church-hurt` | 164 | 5299 | 5 | 1 | 0 | 2 | 568 | 0 | 2 | 2 | 1 |
| `/faq/why-are-people-leaving-church` | Redirects (land elsewhere) | 200 | `/answers/done-with-church-but-not-jesus` | 157 | 316 | 1 | 0 | 1 | 6 | 320 | 0 | 4 | 1 | 3 |
| `/faq/why-do-young-people-leave-church` | Redirects (land elsewhere) | 200 | `/answers/when-your-teenager-says-they-dont-believe` | 174 | 279 | 1 | 0 | 1 | 6 | 568 | 0 | 4 | 1 | 3 |
| `/for-families` | Redirects (land elsewhere) | 200 | `/family` | 52 | 468 | 3 | 8 | 23 | 2 | 176 | 0 | 5 | 3 | 4 |
| `/for-leaders` | Redirects (land elsewhere) | 200 | `/resources` | 93 | 460 | 5 | 0 | 1 | 2 | 460 | 0 | 3 | 1 | 2 |
| `/for-pastors` | Redirects (land elsewhere) | 200 | `/resources` | 93 | 460 | 5 | 0 | 1 | 2 | 468 | 0 | 3 | 1 | 2 |
| `/framework` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 13 | 220 | 0 | 5 | 4 | 5 |
| `/grief` | Redirects (land elsewhere) | 200 | `/help/grief` | 143 | 5102 | 4 | 1 | 0 | 29 | 736 | 0 | 2 | 2 | 1 |
| `/historic-faith` | Redirects (land elsewhere) | 200 | `/study` | 45 | 528 | 2 | 1 | 40 | 2 | 472 | 0 | 5 | 3 | 4 |
| `/honest-questions` | Redirects (land elsewhere) | 200 | `/answers` | 58 | 314 | 8 | 0 | 1 | 2 | 184 | 0 | 4 | 1 | 3 |
| `/james` | Redirects (land elsewhere) | 200 | `/connect` | 49 | 321 | 3 | 6 | 24 | 2 | 192 | 0 | 4 | 3 | 4 |
| `/justice` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 212 | 0 | 5 | 4 | 5 |
| `/justice/glossary` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 312 | 0 | 5 | 4 | 5 |
| `/justice/posture` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 364 | 0 | 5 | 4 | 5 |
| `/justice/topic/x` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 180 | 0 | 5 | 4 | 5 |
| `/lament` | Redirects (land elsewhere) | 200 | `/studyguides/lament` | 272 | 9819 | 4 | 1 | 0 | 71 | 424 | 0 | 3 | 2 | 3 |
| `/leadership/*?` | Redirects (land elsewhere) | 200 | `/resources` | 93 | 460 | 5 | 0 | 1 | 18 | 544 | 0 | 3 | 1 | 2 |
| `/library` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 200 | 0 | 5 | 4 | 5 |
| `/living-well` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 192 | 0 | 5 | 4 | 5 |
| `/map` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 192 | 0 | 5 | 4 | 5 |
| `/marriage` | Redirects (land elsewhere) | 200 | `/help/marriage` | 160 | 5454 | 5 | 1 | 0 | 539 | 1540 | 0 | 2 | 2 | 1 |
| `/marriage-crisis` | Redirects (land elsewhere) | 200 | `/help/marriage` | 160 | 5454 | 5 | 1 | 0 | 2 | 544 | 0 | 2 | 2 | 1 |
| `/membership` | Redirects (land elsewhere) | 200 | `/subscribe` | 71 | 130 | 2 | 1 | 1 | 8 | 200 | 0 | 4 | 2 | 3 |
| `/membership/success` | Redirects (land elsewhere) | 200 | `/subscribe` | 71 | 130 | 2 | 1 | 1 | 2 | 192 | 0 | 4 | 2 | 3 |
| `/parenting` | Redirects (land elsewhere) | 200 | `/family` | 52 | 468 | 3 | 8 | 23 | 63 | 284 | 0 | 5 | 3 | 4 |
| `/parenting-help` | Redirects (land elsewhere) | 200 | `/help/parenting` | 146 | 5425 | 1 | 0 | 0 | 31 | 740 | 0 | 2 | 2 | 1 |
| `/pastoral-burnout` | Redirects (land elsewhere) | 200 | `/help/pastors` | 169 | 1951 | 5 | 1 | 0 | 30 | 784 | 0 | 3 | 2 | 3 |
| `/pastors` | Redirects (land elsewhere) | 200 | `/resources` | 93 | 460 | 5 | 0 | 1 | 2 | 456 | 0 | 3 | 1 | 2 |
| `/pastors-resource-wall` | Redirects (land elsewhere) | 200 | `/resources` | 93 | 460 | 5 | 0 | 1 | 2 | 460 | 0 | 3 | 1 | 2 |
| `/pathways` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 244 | 0 | 5 | 4 | 5 |
| `/pathways/discipleship` | Redirects (land elsewhere) | 200 | `/start` | 65 | 94 | 6 | 1 | 12 | 2 | 192 | 0 | 4 | 1 | 3 |
| `/pillars` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 208 | 0 | 5 | 4 | 5 |
| `/post-christian` | Redirects (land elsewhere) | 200 | `/writing` | 65 | 134 | 6 | 1 | 3 | 2 | 176 | 0 | 4 | 2 | 3 |
| `/quiz` | Redirects (land elsewhere) | 200 | `/tools/theology-quiz` | 53 | 142 | 5 | 1 | 1 | 2 | 512 | 0 | 4 | 2 | 4 |
| `/read/*?` | Redirects (land elsewhere) | 200 | `/books` | 54 | 391 | 2 | 1 | 25 | 51 | 348 | 0 | 4 | 2 | 4 |
| `/reading-paths` | Redirects (land elsewhere) | 200 | `/writing` | 29 | 1069 | 7 | 8 | 42 | 2 | 236 | 0 | 5 | 4 | 5 |
| `/reading-scripture-past-our-politics` | Redirects (land elsewhere) | 200 | `/writing` | 56 | 220 | 5 | 0 | 3 | 2 | 488 | 0 | 4 | 2 | 3 |
| `/sermon-series` | Redirects (land elsewhere) | 200 | `/study` | 45 | 528 | 2 | 1 | 40 | 2 | 492 | 0 | 5 | 3 | 4 |
| `/start-here` | Redirects (land elsewhere) | 200 | `/start` | 65 | 94 | 6 | 1 | 12 | 2 | 208 | 0 | 4 | 1 | 3 |
| `/substack` | Redirects (land elsewhere) | 200 | `/subscribe` | 71 | 130 | 2 | 1 | 1 | 2 | 160 | 0 | 4 | 2 | 3 |
| `/table/*?` | Redirects (land elsewhere) | 200 | `/tools` | 33 | 923 | 2 | 1 | 23 | 11 | 344 | 0 | 4 | 2 | 4 |
| `/the-pastoral-angle` | Redirects (land elsewhere) | 200 | `/resources` | 93 | 460 | 5 | 0 | 1 | 2 | 448 | 0 | 3 | 1 | 2 |
| `/theology` | Redirects (land elsewhere) | 200 | `/study` | 45 | 528 | 2 | 1 | 40 | 2 | 496 | 0 | 5 | 3 | 4 |
| `/theology/biblical` | Redirects (land elsewhere) | 200 | `/study/bible/story` | 275 | 755 | 3 | 0 | 6 | 72 | 676 | 0 | 4 | 1 | 3 |
| `/theology/explorer` | Redirects (land elsewhere) | 200 | `/study/bible/doctrines` | 98 | 1786 | 2 | 0 | 26 | 21 | 648 | 0 | 3 | 2 | 3 |
| `/theology/hermeneutics` | Redirects (land elsewhere) | 200 | `/study/bible/guides` | 139 | 775 | 3 | 0 | 14 | 10 | 812 | 0 | 3 | 1 | 2 |
| `/theology/paths` | Redirects (land elsewhere) | 200 | `/study` | 45 | 528 | 2 | 1 | 40 | 13 | 848 | 0 | 5 | 3 | 4 |
| `/tools/church-health` | Redirects (land elsewhere) | 200 | `/tools` | 33 | 923 | 2 | 1 | 23 | 2 | 260 | 0 | 4 | 2 | 4 |
| `/tools/discipleship-table` | Redirects (land elsewhere) | 200 | `/tools` | 33 | 923 | 2 | 1 | 23 | 2 | 188 | 0 | 4 | 2 | 4 |
| `/tools/pastor-burnout` | Redirects (land elsewhere) | 200 | `/tools` | 33 | 923 | 2 | 1 | 23 | 2 | 184 | 0 | 4 | 2 | 4 |
| `/tools/sermon-outline` | Redirects (land elsewhere) | 200 | `/tools` | 33 | 923 | 2 | 1 | 23 | 2 | 184 | 0 | 4 | 2 | 4 |
| `/work-with-james` | Redirects (land elsewhere) | 200 | `/speaking` | 55 | 226 | 5 | 0 | 1 | 2 | 476 | 0 | 4 | 2 | 3 |
| `/resources` | Resources hub | 200 |  | 93 | 460 | 5 | 0 | 1 | 2 | 396 | 0 | 3 | 1 | 2 |
| `/resources/hard-issues-series` | Resources hub | 200 |  | 130 | 660 | 1 | 0 | 1 | 36 | 536 | 0 | 3 | 1 | 2 |
| `/explore` | Search and explore | 200 |  | 162 | 1637 | 3 | 0 | 23 | 13 | 268 | 0 | 3 | 2 | 3 |
| `/explore/apologetics` | Search and explore | 200 |  | 60 | 537 | 11 | 1 | 25 | 6 | 536 | 0 | 4 | 2 | 3 |
| `/explore/bible` | Search and explore | 200 |  | 74 | 663 | 11 | 1 | 25 | 6 | 416 | 0 | 4 | 2 | 3 |
| `/explore/church` | Search and explore | 200 |  | 66 | 490 | 9 | 2 | 25 | 6 | 504 | 0 | 5 | 2 | 4 |
| `/explore/culture` | Search and explore | 200 |  | 68 | 366 | 10 | 8 | 25 | 6 | 728 | 0 | 5 | 3 | 4 |
| `/explore/history` | Search and explore | 200 |  | 67 | 489 | 11 | 1 | 25 | 6 | 540 | 0 | 4 | 2 | 3 |
| `/explore/living` | Search and explore | 200 |  | 66 | 488 | 11 | 5 | 25 | 6 | 500 | 0 | 4 | 3 | 4 |
| `/explore/questions` | Search and explore | 200 |  | 56 | 356 | 10 | 1 | 25 | 6 | 540 | 0 | 5 | 2 | 4 |
| `/explore/theology` | Search and explore | 200 |  | 61 | 542 | 11 | 2 | 25 | 6 | 620 | 0 | 4 | 2 | 3 |
| `/search` | Search and explore | 200 |  | 53 | 53 | 5 | 0 | 1 | 160 | 236 | 0 | 4 | 2 | 3 |
| `/assessments` | Self-checks and roadmaps | 200 |  | 90 | 215 | 5 | 0 | 0 | 6 | 460 | 0 | 4 | 1 | 3 |
| `/diagnostic` | Self-checks and roadmaps | 200 |  | 94 | 96 | 5 | 1 | 1 | 16 | 528 | 0 | 3 | 2 | 3 |
| `/roadmap` | Self-checks and roadmaps | 200 |  | 49 | 113 | 1 | 1 | 6 | 6 | 496 | 0 | 4 | 1 | 3 |
| `/group-guide/john` | Small group guides | 200 |  | 28 | 28 | 1 | 0 | 0 | 12 | 380 | 0 | 4 | 1 | 3 |
| `/pathways/anxiety` | Small group guides | 200 |  | 95 | 275 | 1 | 1 | 0 | 9 | 580 | 0 | 3 | 1 | 2 |
| `/pathways/parenting` | Small group guides | 200 |  | 92 | 245 | 0 | 1 | 0 | 7 | 536 | 0 | 3 | 1 | 2 |
| `/reading-paths/skeptic` | Small group guides | 200 |  | 119 | 275 | 1 | 0 | 1 | 20 | 652 | 0 | 3 | 1 | 2 |
| `/studyguides` | Small group guides | 200 |  | 56 | 3407 | 8 | 1 | 1 | 53 | 244 | 0 | 3 | 2 | 2 |
| `/studyguides/addiction-and-recovery` | Small group guides | 200 |  | 457 | 16848 | 4 | 1 | 0 | 71 | 196 | 0 | 2 | 2 | 2 |
| `/studyguides/marriage` | Small group guides | 200 |  | 323 | 13768 | 4 | 1 | 0 | 65 | 228 | 0 | 2 | 2 | 2 |
| `/start` | Start and roads | 200 |  | 65 | 94 | 6 | 1 | 12 | 17 | 276 | 0 | 4 | 1 | 3 |
| `/start/quiz` | Start and roads | 200 |  | 37 | 49 | 10 | 1 | 0 | 10 | 564 | 0 | 5 | 2 | 4 |
| `/study/atlas` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 94 | 248 | 6 | 0 | 46 | 154 | 272 | 0 | 3 | 3 | 3 |
| `/study/bible/guides` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 139 | 775 | 3 | 0 | 14 | 2 | 424 | 0 | 3 | 1 | 2 |
| `/study/bible/guides/reading-apocalyptic` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 57 | 5353 | 1 | 0 | 4 | 30 | 240 | 0 | 3 | 1 | 1 |
| `/study/bible/guides/whole-story-2027` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 100 | 568 | 7 | 1 | 0 | 44 | 500 | 0 | 3 | 2 | 3 |
| `/study/bible/search` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 97 | 139 | 5 | 0 | 2 | 12 | 512 | 0 | 3 | 2 | 3 |
| `/study/bible/story` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 275 | 755 | 3 | 0 | 6 | 2 | 392 | 0 | 4 | 1 | 3 |
| `/study/bible/story/creation` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 193 | 613 | 1 | 0 | 4 | 6 | 220 | 0 | 3 | 1 | 3 |
| `/study/bible/story/kingdom` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 149 | 4806 | 1 | 0 | 4 | 16 | 244 | 0 | 2 | 2 | 2 |
| `/study/books-at-a-glance` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 71 | 1669 | 6 | 0 | 1 | 78 | 180 | 0 | 4 | 2 | 3 |
| `/study/cross-references` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 103 | 648 | 5 | 1 | 1 | 15 | 224 | 0 | 3 | 1 | 2 |
| `/study/hard-passages` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 140 | 946 | 4 | 0 | 1 | 89 | 184 | 0 | 3 | 2 | 3 |
| `/study/key-chapters` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 93 | 1449 | 8 | 0 | 1 | 47 | 176 | 0 | 3 | 2 | 3 |
| `/study/themes` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 103 | 611 | 8 | 0 | 1 | 111 | 224 | 0 | 3 | 2 | 3 |
| `/study/timeline` | Study Bible explore pages (timeline, atlas, words, themes) | 200 |  | 82 | 356 | 10 | 0 | 1 | 90 | 212 | 0 | 4 | 2 | 3 |
| `/disruption/consistency` | The nation series | 200 |  | 203 | 922 | 2 | 1 | 1 | 15 | 864 | 0 | 3 | 2 | 3 |
| `/nation` | The nation series | 200 |  | 118 | 570 | 2 | 1 | 1 | 8 | 436 | 0 | 3 | 1 | 2 |
| `/nation/christian-nation` | The nation series | 200 |  | 130 | 3240 | 0 | 1 | 0 | 13 | 652 | 0 | 2 | 1 | 1 |
| `/nation/christian-nationalism` | The nation series | 200 |  | 161 | 2024 | 0 | 1 | 0 | 10 | 568 | 0 | 3 | 1 | 2 |
| `/nation/compassion-and-coercion` | The nation series | 200 |  | 140 | 1857 | 0 | 1 | 0 | 10 | 540 | 0 | 3 | 1 | 2 |
| `/nation/empire` | The nation series | 200 |  | 149 | 2489 | 0 | 1 | 0 | 11 | 572 | 0 | 3 | 1 | 2 |
| `/nation/nationalism-history` | The nation series | 200 |  | 156 | 1934 | 0 | 1 | 0 | 10 | 680 | 0 | 3 | 1 | 2 |
| `/nation/policy` | The nation series | 200 |  | 204 | 919 | 1 | 1 | 1 | 14 | 552 | 0 | 3 | 2 | 3 |
| `/nation/power-and-church` | The nation series | 200 |  | 152 | 1888 | 0 | 1 | 0 | 10 | 652 | 0 | 3 | 1 | 2 |
| `/nation/progressive-captivity` | The nation series | 200 |  | 156 | 1815 | 0 | 1 | 0 | 10 | 536 | 0 | 3 | 1 | 2 |
| `/nation/render` | The nation series | 200 |  | 116 | 3027 | 0 | 1 | 0 | 12 | 552 | 0 | 2 | 1 | 1 |
| `/nation/scorecard` | The nation series | 200 |  | 178 | 822 | 1 | 1 | 1 | 14 | 544 | 0 | 3 | 2 | 4 |
| `/nation/state-of-the-american-church` | The nation series | 200 |  | 123 | 1467 | 0 | 1 | 0 | 15 | 656 | 0 | 3 | 1 | 3 |
| `/nation/theocracy` | The nation series | 200 |  | 162 | 2933 | 0 | 1 | 0 | 12 | 656 | 0 | 2 | 1 | 2 |
| `/nation/which-party` | The nation series | 200 |  | 107 | 1927 | 0 | 1 | 0 | 10 | 564 | 0 | 3 | 1 | 2 |
| `/theology/creeds` | Theology reference (glossary, passage, which view) | 200 |  | 141 | 924 | 2 | 1 | 1 | 12 | 660 | 0 | 3 | 2 | 3 |
| `/theology/glossary` | Theology reference (glossary, passage, which view) | 200 |  | 50 | 9746 | 2 | 1 | 1 | 29 | 524 | 0 | 3 | 1 | 2 |
| `/theology/how-to-use` | Theology reference (glossary, passage, which view) | 200 |  | 110 | 1378 | 1 | 0 | 1 | 10 | 708 | 0.001 | 3 | 1 | 2 |
| `/theology/passage` | Theology reference (glossary, passage, which view) | 200 |  | 93 | 305 | 10 | 1 | 1 | 258 | 552 | 0 | 3 | 2 | 3 |
| `/theology/questions` | Theology reference (glossary, passage, which view) | 200 |  | 80 | 5232 | 4 | 1 | 1 | 137 | 836 | 0.008 | 3 | 2 | 2 |
| `/theology/reading-the-bible` | Theology reference (glossary, passage, which view) | 200 |  | 215 | 1367 | 1 | 0 | 1 | 12 | 640 | 0 | 3 | 1 | 3 |
| `/theology/search` | Theology reference (glossary, passage, which view) | 200 |  | 39 | 39 | 2 | 0 | 1 | 8 | 456 | 0 | 4 | 1 | 3 |
| `/theology/which-view` | Theology reference (glossary, passage, which view) | 200 |  | 142 | 327 | 3 | 1 | 1 | 19 | 492 | 0 | 3 | 2 | 3 |
| `/tools` | Tools | 200 |  | 33 | 923 | 2 | 1 | 23 | 2 | 196 | 0 | 4 | 2 | 4 |
| `/tools/bible-on` | Tools | 200 |  | 106 | 269 | 17 | 1 | 1 | 12 | 168 | 0 | 2 | 2 | 2 |
| `/tools/bible-says` | Tools | 200 |  | 57 | 204 | 5 | 0 | 1 | 52 | 156 | 0 | 4 | 2 | 3 |
| `/tools/bible-study` | Tools | 200 |  | 53 | 64 | 6 | 0 | 1 | 17 | 240 | 0 | 4 | 2 | 3 |
| `/tools/conflict-guide` | Tools | 200 |  | 133 | 351 | 2 | 1 | 1 | 23 | 160 | 0 | 3 | 2 | 3 |
| `/tools/connection-planner` | Tools | 200 |  | 162 | 865 | 6 | 0 | 1 | 16 | 240 | 0 | 4 | 2 | 3 |
| `/tools/deep-bible` | Tools | 200 |  | 85 | 291 | 5 | 0 | 1 | 100 | 188 | 0 | 4 | 2 | 3 |
| `/tools/emotional-health` | Tools | 200 |  | 97 | 171 | 3 | 0 | 1 | 22 | 176 | 0 | 3 | 2 | 3 |
| `/tools/family-devotions` | Tools | 200 |  | 65 | 105 | 9 | 1 | 1 | 32 | 160 | 0 | 4 | 2 | 3 |
| `/tools/financial-health` | Tools | 200 |  | 130 | 280 | 3 | 1 | 1 | 22 | 204 | 0 | 3 | 2 | 3 |
| `/tools/glossary` | Tools | 200 |  | 78 | 2326 | 9 | 0 | 1 | 60 | 208 | 0 | 4 | 2 | 3 |
| `/tools/life-audit` | Tools | 200 |  | 129 | 251 | 11 | 0 | 1 | 29 | 240 | 0 | 3 | 2 | 3 |
| `/tools/marriage-assessment` | Tools | 200 |  | 114 | 223 | 8 | 0 | 1 | 27 | 192 | 0 | 4 | 2 | 3 |
| `/tools/parent-teen-conversation` | Tools | 200 |  | 142 | 197 | 3 | 1 | 1 | 11 | 168 | 0 | 3 | 1 | 2 |
| `/tools/parenting-guide` | Tools | 200 |  | 51 | 65 | 5 | 1 | 1 | 21 | 204 | 0 | 4 | 2 | 3 |
| `/tools/parenting-verses` | Tools | 200 |  | 85 | 255 | 14 | 0 | 1 | 11 | 208 | 0 | 3 | 2 | 3 |
| `/tools/pray-the-psalms` | Tools | 200 |  | 124 | 736 | 3 | 0 | 1 | 35 | 436 | 0 | 4 | 2 | 3 |
| `/tools/prayer-generator` | Tools | 200 |  | 59 | 149 | 12 | 0 | 1 | 15 | 192 | 0 | 3 | 2 | 3 |
| `/tools/prayer-planner` | Tools | 200 |  | 153 | 361 | 3 | 1 | 1 | 10 | 216 | 0 | 4 | 2 | 3 |
| `/tools/proverbs-31` | Tools | 200 |  | 110 | 174 | 6 | 1 | 1 | 11 | 176 | 0 | 4 | 2 | 3 |
| `/tools/quotes` | Tools | 200 |  | 96 | 984 | 4 | 1 | 1 | 38 | 172 | 0 | 3 | 2 | 3 |
| `/tools/rule-of-life` | Tools | 200 |  | 115 | 483 | 8 | 0 | 1 | 11 | 172 | 0 | 3 | 2 | 3 |
| `/tools/saved` | Tools | 200 |  | 24 | 24 | 2 | 2 | 2 | 8 | 456 | 0 | 4 | 1 | 3 |
| `/tools/scripture-memory` | Tools | 200 |  | 102 | 411 | 3 | 0 | 1 | 17 | 188 | 0 | 3 | 2 | 3 |
| `/tools/spiritual-gifts` | Tools | 200 |  | 131 | 909 | 4 | 1 | 1 | 28 | 172 | 0 | 3 | 2 | 3 |
| `/tools/test-the-case` | Tools | 200 |  | 110 | 319 | 2 | 0 | 1 | 32 | 252 | 0 | 3 | 2 | 3 |
| `/tools/theology-quiz` | Tools | 200 |  | 53 | 142 | 5 | 1 | 1 | 10 | 608 | 0 | 4 | 2 | 4 |
| `/tools/verse-finder` | Tools | 200 |  | 148 | 188 | 5 | 1 | 1 | 16 | 236 | 0 | 3 | 2 | 3 |
| `/tools/which-lens` | Tools | 200 |  | 95 | 95 | 3 | 0 | 1 | 11 | 200 | 0 | 3 | 1 | 2 |
| `/tools/wisdom-books` | Tools | 200 |  | 118 | 638 | 2 | 0 | 1 | 23 | 440 | 0 | 4 | 2 | 3 |
| `/tools/wisdom-finder` | Tools | 200 |  | 86 | 457 | 6 | 0 | 1 | 145 | 156 | 0 | 4 | 2 | 3 |
| `/tools/worry-journal` | Tools | 200 |  | 118 | 366 | 4 | 0 | 1 | 10 | 176 | 0 | 4 | 2 | 3 |
| `/compare/baptist-vs-methodist` | Where Christians differ (compare) | 200 |  | 105 | 1015 | 1 | 1 | 1 | 11 | 544 | 0 | 3 | 2 | 3 |
| `/compare/calvinism-vs-arminianism` | Where Christians differ (compare) | 200 |  | 119 | 1041 | 1 | 1 | 1 | 11 | 528 | 0 | 3 | 2 | 3 |
| `/compare/catholic-vs-protestant` | Where Christians differ (compare) | 200 |  | 101 | 833 | 1 | 1 | 1 | 11 | 536 | 0 | 3 | 2 | 4 |
| `/compare/evangelical-vs-mainline` | Where Christians differ (compare) | 200 |  | 119 | 1043 | 1 | 1 | 1 | 11 | 560 | 0 | 3 | 2 | 3 |
| `/compare/liturgical-vs-contemporary` | Where Christians differ (compare) | 200 |  | 113 | 1168 | 1 | 1 | 1 | 11 | 512 | 0 | 3 | 2 | 3 |
| `/compare/orthodox-vs-catholic` | Where Christians differ (compare) | 200 |  | 107 | 1163 | 1 | 1 | 1 | 12 | 532 | 0 | 3 | 2 | 3 |
