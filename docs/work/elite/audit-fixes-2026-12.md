# The site audit's work order, run (2026-12-02)

James read the LiveWell Site Audit and said "run it". This is the record of
the developer work order built from it: tasks 1 to 4 and 7 to 14 (the
audit's numbers). Tasks 5 and 6 (the home page's first screen, the subscribe
promise) and the welcome film wait for James's own words and were not built.
Branch `elite/audit-fixes`, pushed to `claude/todo-implementation-hhp4bm`.

Measured on a served build (`scripts/serve-like-vercel.mjs`, port 4633) at
390x844 and 1440x900, with curl for the raw HTML a crawler gets.

## 1. Crisis numbers are 44px tap targets

**Changed.** The 988, "HOME to 741741" and 911 links in the /help banner, the
care pages' banner, the compact crisis note (the worry journal and every
page that uses it) and /help's prerendered banner carry `.crisis-tap`
(index.css): the line is 44px tall, and a short number's hit area reaches
44px wide past its letters, so the sentence keeps its spacing. Same words,
same links.

**Done when.** Hit areas measured by `elementFromPoint` on a phone: 988
44x44, 911 44x44, HOME to 741741 107 to 115 x 44, on /help, /help/pastors and
/tools/worry-journal. Met.

## 2. Pastors reach their page from the menu and the home chip

**Changed.** The Churches menu opens on "For pastors" ("When you're running
on empty."), linking /help/pastors. The Home chip and the /start card "I'm a
pastor or group leader" open /help/pastors under the page's own title
("I'm a pastor and I'm running on empty", note "When you're running on
empty"), in `client/src/lib/startRoad.json` and `pages/home/roadChips.ts`.

**Tests changed.** `start.test.tsx` pins the chip to /help/pastors and its
link to `needs/pastors.json`'s title; `PreviewHome.test.tsx` accepts
/help/pastors as a real page.

## 3. /skeptics

**Changed.** The line under the title is James's own sentence from /about,
word for word: "I was an atheist before I was a Christian." The old line
("Weigh the case at your own pace. Push back anywhere.") stays under it. The
main button reads "Start with the first question" (still /tools/test-the-case),
and under it "Or take the 12-session path: Weigh the case for yourself"
opens /tracks/skeptical, by the track's own title and length
(`SKEPTICAL_TRACK` in `lib/tracks.ts`, held to `tracks/skeptical.json` by
`hq.test.tsx`). The prerendered head says the same.

## 4. "Is it true?" finds the pages made for it

**Changed.** `askedIfTrue` in `lib/siteSearch.ts` reads a search that asks
whether the faith is true or real ("is christianity true", "is god real",
"evidence for christianity"); then the pages the index marks for that
question lead, in order: /skeptics, the Honest Answers of "Is it true?" that
the words or the subject find, /tracks/skeptical. The index
(`build-search-index.mjs`) marks them from their own data: /skeptics joins
MAIN_PAGES with keywords from its own title, line and lists; each answer in
the group carries the group's name. Every other search ranks as before.

| Query | Before (top 3) | After (top 3) |
|---|---|---|
| is christianity true | /help/curious, /wisdom/why-follow-jesus, /help/doubt | /skeptics, /answers/what-if-christianity-is-wrong, /tracks/skeptical |
| is christianity real | /help/doubt, /questions/authors/did-paul-invent-christianity, /studyguides/believe | /skeptics, /answers/what-if-christianity-is-wrong, /tracks/skeptical |
| is god real | /family/catechism, /answers/is-jesus-the-only-way, /questions/old-testament/the-god-of-the-old-testament | /skeptics, /answers/does-god-actually-exist, /tracks/skeptical |
| evidence for christianity | /help/curious, /academy/exploring, /writing/did-the-resurrection-happen | /skeptics, /answers/what-if-christianity-is-wrong, /tracks/skeptical |

`siteSearch.test.ts` holds the four.

## 7. Prerendered text for the pages written in their own components

**Changed.** `prerender-heads.mjs` renders the app once in Node at each of
these addresses (`scripts/ssr/render-app.tsx`, bundled by
`scripts/lib/prerender-ssr.mjs`), reduces the rendered `<main>` to plain
headings, paragraphs, lists and links, and writes it as the held text the
chapters and essays already use. Nothing is copied into the script, so the
text cannot drift. The one server answer it is given is the giving switch's,
so a download reads "Suggested gift" as the live page does. /academy's
program list waits on data, so its text is written from `programs.json`
under the page's own head.

| Page | Words in raw HTML before | After |
|---|---|---|
| /about | 39 | 1,300 |
| /books | 82 | 430 |
| /books/believe | 39 | 501 |
| /books/blind-spots | 39 | 422 |
| /books/a-higher-allegiance | 39 | 580 |
| /academy | 39 | 777 |
| /study | 39 | 493 |
| /support | 39 | 325 |
| /subscribe | 39 | 123 (the page is short) |
| /contact | 39 | 127 (the page is short) |
| /connect | 39 | 232 (the page is short) |
| 27 of the 28 tool pages | 39 each (the Wisdom Finder 236) | 75 to 1,235 (e.g. worry journal 276, test the case 270, scripture memory 1,235) |

Each holds its one H1. Titles and canonicals did not change (the diff of
heads before and after, for these pages, was empty). The held text is
released in one step: layout shift 0.000 on all of them at both sizes.
**Not done:** /tools/theology-quiz (its questions come from the database,
so it renders no page here; it keeps the masthead only).

## 8. /faq pages, /search, the SearchAction

**Changed.** The ten /faq/<slug> pages 301 once (vercel.json, and a
`redirectTo` stub in App.tsx), seven to their Honest Answer twin, three
where no answer asks the same question: both denomination pages to
/theology/traditions, religious trauma to /help/church-hurt. They leave the
sitemap and the Questions door's list. /search says noindex. The home page's
WebSite SearchAction is `/search?q={search_term_string}`.

**Tests changed.** `site-structure.test.ts` holds each destination;
`siteCatalog.test.ts`, `pagePlace.test.ts` and `Everything.test.tsx` use
/theology/questions where they used a /faq page as their example.

## 9. Titles and descriptions

| Page | Before | After |
|---|---|---|
| / title | Study the Bible, Church History, Family Devotions \| LiveWell | LiveWell: Know What You Believe, and Why \| James Bell |
| / description | Know what you believe, understand why, and learn to live it well: a free Study Bible with notes on every chapter, church history, family devotions, and… | Know what you believe and why: a free Study Bible with notes on every chapter, church history, family devotions, and honest answers to hard questions. |
| /about | About James Bell | About James Bell: Pastor, Writer, Former Atheist \| LiveWell |
| /writing | Essays by James Bell | Essays by James Bell \| LiveWell |
| /books | Books by James Bell | Books by James Bell \| LiveWell |
| /books description (prerendered) | ...Each is a free ebook to download. | ...Each is an ebook to download, as a PDF and an EPUB. (as the page already said) |
| /connect | Find James Bell: Substack, Facebook, Essays, and Contact | Find James Bell: Substack, Facebook and Contact \| LiveWell |
| /contact | Contact James Bell | Contact James Bell \| LiveWell |
| /skeptics | For Skeptics: Questions You Can Test \| LiveWell | Is Christianity True? A Former Atheist Makes the Case \| LiveWell (64 characters) |
| /downloads title | Free Printable Bible Study Guides and PDFs | Printable Bible Study Guides and PDFs |
| /downloads description | Every printable in one place, free: study guides, ... | Every printable in one place: study guides, ... |
| /academy title | The LiveWell Academy: Learn the Bible from the Beginning | Free Bible Academy: Learn the Bible Step by Step \| LiveWell |
| /academy description | A free Bible academy in five levels: from first opening the Bible, to understanding it whole, ... and explaining… | A free Bible academy in five levels, from first opening the Bible to knowing what Christians believe and why, and explaining it to others. Unaccredited. |
| John 3 title | John 3 Study Notes – Nicodemus, New Birth, and God's Love for the World (82) | John 3: Nicodemus, New Birth \| LiveWell (39) |
| John 3 description | Nicodemus, a Pharisee ... unless he is born… | John 3, Nicodemus, New Birth, and God's Love for the World: study notes, cross-references, and the Greek beneath every word. |

A chapter's title and description follow one rule for the page and its
prerendered head (`lib/chapterHead.ts`); `chapterHead.test.ts` holds all
1,189 chapters within 60 and 155 characters, with no ellipsis.

## 10. Structured data

Added, from the site's own data (no ISBN, no date a file does not hold):
Book on the three shelf books' pages; VideoObject on every page that shows a
narrated film and on each remade film's watch page (no uploadDate: the data
has none, and Google's video results ask for one); the Academy's programs as
an ItemList of Course; FAQPage on each Honest Answer (the question and the
answer's own opening); BreadcrumbList on /study, /topics, /skeptics, /family,
/tools, /academy, /books, the book pages, /downloads, /help and /writing.
The static Person's url is /about, and Person and Organization name the live
channels in `channels.ts`, YouTube among them. Each block renders once:
SEOMeta drops the prerendered copy of a title, description, canonical or
JSON-LD type the page renders itself (two of each before).
`SEOMeta.dedupe.test.tsx` holds it. Checked by a script against schema.org
shapes on 21 pages: no duplicate, every required property present.

## 11. Tap targets, contrast, headings

/study's shelf books are at least 44px tall (66 cannot each be 44px wide on
a phone; Previous book and Next book are 44px). The film watch page's
quotation reference and play-from time sat in a charcoal box (index.css's
bare `footer{}` rule reached the quotation's own `<footer>`): the box is
gone, and the muted ink reads at about 6.9:1 on the page's cream (the brief
said to use the on-dark muted token; the dark box was the fault, so the
fix removes it). /subscribe's "Subscribe on Substack" is an h2. /contact
names its form with a hidden h2, "Send a message", so it steps h1, h2 before
the footer's h3s. The home film's Captions switch and Skip to content are
44px tall.

## 12. Pictures and the Bible's words

Each kind's card on /downloads has a 112px copy (`build-covers.mjs`), shown
at 56px with the 400px copy in its srcset. The three book pages offer the
400px cover beside the 800px one, sized for the 260 to 320px they are shown
at. /search fetches the Bible's words only when the reader presses "Search
the Bible for “<words>”"; later searches on the page include the Bible.

## 13. /help/pastors

Its long parts (what's going on, what Scripture says, why this is so hard,
what to do this week, when to get more help, if you're helping someone,
questions people ask) are rows that open in place (the Fold of the Bible
lists). What's going on and What to do this week start open; a link to a
part opens it. The crisis lines are never folded. The page ends on "Write to
James" ("A message sent from the contact page is saved for James to read.",
linking /contact); nothing promises coaching. On a phone: 37 screens before;
11.6 with every row closed, 17.1 as it opens.

## 14. One main page per subject

`client/src/data/topic-clusters.json` names the main page for anxiety (Find
Help: I can't stop worrying), suffering (If God is good, why is there so
much suffering?), the Trinity (What Is the Trinity? One God in Three
Persons) and Christian nationalism (What Christian Nationalism Actually Is),
and the pages on each. Each of those 26 pages ends with "The main page on
<subject>" and the main page's own title (`components/ClusterMain.tsx`,
shown once the page has settled so it moves nothing), and its prerendered
text names it. Before: 16 of the 26 did not link to their main page; after:
all 26 do. No canonical changed.

## Not verified here

- Lighthouse and axe were not rerun (the run measured layout shift, tap
  areas, contrast and headings directly).
- The pathway pages have a layout shift of their own (0.09 to 0.24) that was
  there before this work.
- Google's Rich Results Test was not run against a live URL; the shapes were
  checked against schema.org by a script.
- The Stripe gift sheet, the contact form and the subscribe form were not
  submitted.
