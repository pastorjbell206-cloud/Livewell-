# World class: the baseline (2026-12-02)

James, in the world-class prompt: "Before changing anything, measure the live
site so we can prove improvement." This is that measure, taken on
https://www.livewellbyjamesbell.co before any of the world-class work. Every
number below is in `baseline.json` beside this file, with the run's settings.
The "after" is measured the same way, with the same scripts, on the preview.

## How it was measured

- **Where.** The live site, 2026-12-02, between 17:45 and 18:45 UTC, from a
  cloud machine on a fast connection. The site was deployed during the hour (the
  menu's last door changed from "Publishing" to "Essays and books" between
  two walks); every number below is from after that deploy. One walk taken while it was going
  out hit "Something broke on our side" after "Bible films" in the phone
  menu; it could not be made to happen again in eight tries and is put down
  to a code file replaced mid-visit, but it is recorded because a reader
  could meet it the same way (see finding 12).
- **Browser.** Chromium through Playwright, at 390 by 844 (a phone) and 1440
  by 900 (a laptop), a fresh browser for every task, so nothing was
  remembered from one task to the next.
- **What this machine cannot reach.** Pictures and films are served from
  Vercel's file storage, which this machine's network refuses. Film posters
  show as empty frames in the screenshots, and no film could actually play.
  The walk counts a film as started once its player has the film's address.
  Stripe's page cannot be reached either: the Give button was found and not
  pressed (pressing it opens a real checkout session).
- **Screenshots.** One per step, outside the repo, in
  `/home/user/wc-measure-scratch/shots/` (`task-<task>-<width>-<step>.png`),
  with a strip per task in `../sheets/`. Each was read.

### The twelve tasks, and how each was walked

A stranger's path: the most visible thing on the screen that fits the job,
starting at the home page. Where the home page's search box fits, it was
used, because it is in the first screen at both widths. Typing in a box and
pressing Find counts as two taps. Opening the phone menu and then a door is
two taps (and on a phone, a scroll: see finding 2). The stranger reads for
two and a half seconds before the first tap and one second before each later
one; that reading time is **not** counted.

"Seconds" is the time the site took: from asking for the home page to its
first content, plus each step from the tap to the next useful thing on the
screen. It is a fast connection; on a real phone network it will be longer
(Lighthouse's simulated phone, below, is the fairer speed number).

| # | Task | Path walked |
|---|---|---|
| 1 | Read a chapter with notes | Home search "John 3", Find; tap verse 3's number |
| 2 | What the Bible says about anxiety | Home search "anxiety"; tap "Anxiety and Worry" |
| 3 | Watch a film on a book | Menu, Bible Tools, Bible films; type "Mark"; "Mark: the story at a run"; Play |
| 4 | Ask a hard question | Home search "Why does God allow suffering?"; the first Honest Answer |
| 5 | Tonight's family devotion | Menu, Families, Tonight's devotion; Start at the table |
| 6 | Download a book | Menu, Essays and books, Books; Believe; Download PDF; Download without giving |
| 7 | Start the Academy | Menu, Academy, Level 1: Start; New to Faith; Start: New to faith, or coming back |
| 8 | Find help in a crisis | Find Help in the header |
| 9 | Search for a verse | Home search "Romans 8:28", Find |
| 10 | Continue where I left off | (John 3 read and track session 1 opened earlier on the same device) Menu, My Library; then back to the home search for "John 3" |
| 11 | Give | Menu, Essays and books, Support this work; One time; the Give button |
| 12 | Contact James | Menu, Essays and books, Contact |

### The twelve tasks: results

| # | Task | Phone taps | Phone seconds | Laptop taps | Laptop seconds | Dead ends | Next tap obvious at every step? |
|---|---|---|---|---|---|---|---|
| 1 | Chapter with notes | 3 | 1.2 | 3 | 1.1 | none | No: nothing says the small verse numbers (24 px) open the notes; "Study this chapter" competes |
| 2 | Anxiety | 3 | 1.9 | 3 | 1.2 | none | Yes. "Anxiety and Worry" is the second result, under an Honest Answer |
| 3 | Film on a book | 6 + scroll | 2.5 | 5 | 1.9 | none | No: no film door on the home page; films sit under "Bible Tools", below eight pictures in the phone menu |
| 4 | Hard question | 3 | 1.6 | 3 | 1.3 | none | Mostly. The first result is an essay; the Honest Answer is third |
| 5 | Tonight's devotion | 4 + scroll | 2.3 | 3 | 1.8 | none | Yes on a laptop (the menu, or "Tonight at the table" on the home page); on a phone the door is below the pictures |
| 6 | Download a book | 6 + scroll | 2.6 | 5 | 2.1 | none | Mostly. Books are under "Essays and books"; Believe is the third card, about three screens down /books on a phone |
| 7 | Start the Academy | 5 + scroll | 2.4 | 4 | 2.4 | none | Mostly. "Level 1: Start" lands mid-page on /academy; the program card is a guess between two |
| 8 | Crisis help | 1 | 0.7 | 1 | 0.5 | none | Yes. Find Help is in the header on every page, and the crisis lines are first |
| 9 | A verse | 2 | 1.4 | 2 | 0.9 | none | Yes. The chapter opens at the verse with its note open |
| 10 | Continue where I left off | 5 + scroll | 1.9 | 5 | 2.2 | **1**: nothing on the home page; My Library lists the track but not the chapter | No |
| 11 | Give | 5 + scroll | 1.6 | 4 | 1.0 | none | Mostly. "Support this work" is the last row of "Essays and books"; on /support the form is the second band |
| 12 | Contact James | 3 + scroll | 1.4 | 2 | 1.0 | none | Mostly. Contact is under "Essays and books", which a stranger would not guess |
| | **All twelve** | **46** | **21.5** | **40** | **17.4** | **1** | **3 yes (2, 8, 9), 6 mostly, 3 no** |

"+ scroll" means the next tap was below the first screen and had to be
scrolled to. Per step, the timings, the address landed on, the number of
things to tap on the screen and where the next tap sat are in
`baseline.json` (`tasks.phone`, `tasks.laptop`).

What each walk showed (the screenshots that were read):

1. **Chapter.** The home search opens John 3 directly (0.9 s). The chapter's
   first phone screen has 19 things to tap before verse 1 (Read and Study,
   "Study this chapter", a tip, "Summary and reading options", previous and
   next). Tapping a verse number opens a sheet with Notes, Words,
   Cross-references and Translations: excellent once found, but the numbers
   are 24 px and nothing points to them.
2. **Anxiety.** Search answers in under a second with three good results
   (an Honest Answer, What the Bible says, a second Honest Answer). The
   topic page has 11 things to tap in its first phone screen.
3. **Film.** The library's search found Mark at once ("2 films and 10
   one-minute answers"). The film's page puts a short paragraph and the
   title above the player. The library's first phone screen is 18 controls
   (search, eleven series chips, four length chips).
4. **Hard question.** Results are an essay, a life guide, then the Honest
   Answer "Why does God allow earthquakes, cancer, and animal suffering?".
   Search does not lead with the site's own answer.
5. **Devotion.** Two taps from the laptop menu; the page's first screen is
   the title, the date and passage, and one button, "Start at the table".
   The model for a first screen.
6. **Download.** The suggested-gift sheet is clear: the amount filled in,
   "Download without giving" a plain link under it, and the file started.
7. **Academy.** "Level 1: Start" opens /academy scrolled to the level, with
   two programs beside each other ("Exploring Christianity", "New to Faith").
   The program page's first screen has one button, and session 1 opens.
8. **Crisis.** One tap; 988, the text line and 911 are the first thing on
   /help, above the title.
9. **Verse.** Romans 8 opens with verse 28's note open. Best on the site.
10. **Continue.** The home page shows nothing of what was read. My Library
    says "Pick up where you left off" and lists the track ("Session 1 of 12
    is next"), but not John 3, though the chapter is remembered on the
    device (`livewell-bible-last`) and used only by How to study's "Try it
    on". The reader has to find John 3 again.
11. **Give.** /support opens on "Free to read, and it stays free"; the form
    starts in the second band (y 868 on a phone, just under the first
    screen). Choosing "One time" and the Give button work; Stripe was not
    opened.
12. **Contact.** The form starts in the first phone screen, after a short
    note and the crisis line.

## Speed and quality: the twenty pages (phone settings)

Lighthouse 13.6.0 with its default mobile settings (a simulated mid-range
phone on a slow 4G link), three runs each, the median shown. Axe-core 4.10.3
at 390 by 844, after the page had settled, with the WCAG 2.0, 2.1 and 2.2 A
and AA rules and axe's best practices.

| Page | Perf | A11y | Best pr. | SEO | First paint | Largest paint | Blocking | Shift | Axe violations | Axe "needs review" |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 1.1 s | 1.1 s | 52 ms | 0 | 0 | contrast 3, video caption 1, aria 2 |
| `/start` | 100 | 100 | 100 | 100 | 1.1 s | 1.1 s | 35 ms | 0 | 0 | none |
| `/study` | 89 | 100 | 96 | 100 | 1.1 s | 3.5 s | 160 ms | 0 | 0 | contrast 4, target size 66 |
| `/study/bible/john` | 97 | 100 | 100 | 100 | 1.2 s | 1.2 s | 143 ms | 0 | 0 | target size 3 |
| `/study/bible/john/3` | 99 | 100 | 100 | 100 | 1.2 s | 1.2 s | 92 ms | 0 | 0 | contrast 6 |
| `/study/films` | 100 | 100 | 96 | 100 | 1.2 s | 1.2 s | 59 ms | 0 | 0 | contrast 23, video caption 1 |
| `/study/explorer/watch/book-mark` | 100 | 100 | 96 | 100 | 1.2 s | 1.2 s | 38 ms | 0 | 0 | contrast 1 |
| `/topics` | 100 | 100 | 100 | 100 | 1.1 s | 1.1 s | 32 ms | 0 | 0 | contrast 1 |
| `/answers/is-faith-irrational` | 100 | 100 | 100 | 100 | 1.1 s | 1.1 s | 24 ms | 0 | 0 | contrast 7 |
| `/search?q=anxiety` | 90 | 100 | 100 | 100 | 1.1 s | 1.1 s | 409 ms | 0 | 0 | none |
| `/wisdom/anxiety` | 100 | 100 | 100 | 100 | 1.1 s | 1.1 s | 44 ms | 0.008 | 0 | contrast 1 |
| `/family` | 98 | 100 | 100 | 100 | 1.1 s | 1.1 s | 175 ms | 0 | 0 | contrast 1 |
| `/family/tonight` | 93 | 100 | 100 | 92 | 1.1 s | 3.1 s | 101 ms | 0.031 | 0 | contrast 3 |
| `/help` | 100 | 100 | 100 | 100 | 1.1 s | 1.1 s | 34 ms | 0 | 0 | none |
| `/academy` | 92 | 100 | 100 | 100 | 1.1 s | 2.8 s | 205 ms | 0 | 0 | none |
| `/tracks/new-to-this/1` | 97 | 100 | 100 | 100 | 1.1 s | 1.1 s | 206 ms | 0 | 0 | contrast 1 |
| `/books` | 96 | 100 | 100 | 100 | 1.1 s | 2.7 s | 51 ms | 0 | 0 | contrast 3 |
| `/downloads` | 88 | 100 | 100 | 100 | 1.2 s | 3.7 s | 153 ms | 0 | 0 | contrast 18 |
| `/writing` | 100 | 100 | 100 | 100 | 1.1 s | 1.1 s | 85 ms | 0 | 0 | contrast 1 |
| `/about` | 92 | 100 | 96 | 100 | 1.1 s | 3.2 s | 113 ms | 0 | 0 | contrast 9 |

Read with care:

- **Every page paints its first content in 1.1 to 1.2 s** on Lighthouse's
  simulated phone, so the standard's "first content in under two seconds" is
  met today on all twenty. **Six pages paint their largest thing after 2.5 s**
  (`/study` 3.5, `/downloads` 3.7, `/about` 3.2, `/family/tonight` 3.1,
  `/academy` 2.8, `/books` 2.7): each is a picture or an engraving drawn
  after the code runs.
- **Axe finds no violations on any of the twenty.** Its "needs review" items
  are where it could not decide alone: mostly text over a picture or a
  gradient (contrast) and, on `/study`, 66 small targets it could not size
  (the book spines). They are not failures; they are where a person must look.
- **Best practices 96** on four pages is "errors in the console": every one
  is a picture or film from Vercel's file storage that this machine cannot
  reach. On the real network they load. Not a site fault, so not counted.
- **`/family/tonight` SEO 92**: its canonical address is the dated devotion
  (`/family/devotions/advent-2`), which Lighthouse flags. It is the right
  canonical (tonight changes daily); flagged, not a fault.
- **`/search` blocks for 409 ms**, the most of the twenty: the search index is
  read and scored on the main thread.

## Clarity: the first screen, by page type

For one example of every page type, at 390 and 1440: the number of things to
tap in the first screen (all of them, and in brackets those in the page's own
main area, without the header), the words between the page's title and its
first control, that control, and the page's length in phone screens.

| Page type | Example | Phone: choices (main) | Laptop: choices (main) | Words before first action | First action | Phone screens |
|---|---|---|---|---|---|---|
| Home | `/` | 14 (9) | 27 (17) | 20 | John 3:16, or your question | 12.5 |
| Start here | `/start` | 11 (6) | 17 (7) | 22 | I'm skeptical Weigh the case first | 2.9 |
| Door: Bible | `/study` | 7 (2) | 12 (2) | 15 | Open the Study Bible | 8.7 |
| Door: History | `/theology/history` | 15 (10) | 18 (8) | 10 | Start at lesson 1 | 8.3 |
| Door: Questions | `/topics` | 10 (5) | 15 (5) | 11 | All 35 Honest Answers | 12 |
| Door: Family | `/family` | 8 (3) | 12 (2) | 38 | Start tonight's devotion | 8.4 |
| Door: Tools | `/tools` | 9 (4) | 12 (2) | 15 | Find a tool | 11 |
| Door: Essays | `/writing` | 12 (7) | 17 (7) | 21 | Substack | 14.4 |
| Door: About | `/about` | 6 (1) | 20 (10) | 15 | ENDS (Ends of the Earth Initiative) | 10.6 |
| Explore subject | `/explore/bible` | 24 (19) | 34 (24) | 20 | Start with Read the Study Bible | 10.7 |
| Everything on LiveWell | `/explore` | 14 (9) | 15 (5) | 21 | Try: prayer, creeds, marriage | 18.5 |
| Bible book | `/study/bible/john` | 29 (24) | 37 (27) | 33 | Act Nine, Christ, the Center | 49.4 |
| Bible chapter | `/study/bible/john/3` | 19 (14) | 42 (32) | 5 | Read | 15.2 |
| Study Bible index | `/study/bible` | 23 (18) | 59 (49) | 20 | John 3:16, or a word to find | 6.2 |
| Film library | `/study/films` | 23 (18) | 28 (18) | 47 | Search titles and spoken words | 13.4 |
| Film page | `/study/explorer/watch/book-mark` | 8 (3) | 12 (2) | 80 | Play the film | 5.9 |
| Honest Answer | `/answers/is-faith-irrational` | 6 (1) | 14 (4) | 2049 | (the contents list) | 15.8 |
| Answers list | `/answers` | 13 (8) | 27 (17) | 24 | Find a question | 5.8 |
| Case for the faith piece | `/questions/god/the-cosmological-argument` | 6 (1) | 11 (1) | 201 | a one-minute film | 22.1 |
| What the Bible says (topic) | `/wisdom/anxiety` | 16 (11) | 22 (12) | 36 | Fear, worry and the heavy mind | 15.9 |
| How-to guide | `/how-tos/dm-how-to-build-a-weekly-rhythm-you-can-actually-keep` | 7 (2) | 12 (2) | 1072 | More on Following Jesus | 9.3 |
| Everyday-life guide | `/life/addiction-and-the-long-road-back` | 7 (2) | 12 (2) | 5564 | The next guide | 36.4 |
| Essay | `/writing/every-generation-was-sure-it-was` | 17 (12) | 22 (12) | 26 | Listen | 24.6 |
| Family devotion | `/family/devotions/advent-2` | 7 (2) | 14 (4) | 10 | Start at the table | 5.0 |
| Catechism | `/family/catechism` | 8 (3) | 13 (3) | 11 | New to this? How to use a family catechism | 13.5 |
| Tool | `/tools/wisdom-finder` | 11 (6) | 22 (12) | 48 | How long, and what this keeps | 5.5 |
| Self-check | `/tools/emotional-health` | 10 (5) | 15 (5) | 37 | How long, and what this keeps | 3.9 |
| Academy | `/academy` | 6 (1) | 11 (1) | 40 | Choose where to begin | 10.3 |
| Academy program | `/academy/new-to-faith` | 8 (3) | 13 (3) | 12 | Start: New to faith, or coming back | 5.5 |
| Track | `/tracks/new-to-this` | 8 (3) | 13 (3) | 43 | Start at session 1 | 5.5 |
| Track session | `/tracks/new-to-this/1` | 9 (4) | 14 (4) | 3 | (the track's name) | 6.7 |
| History lesson | `/theology/history/the-apostolic-age` | 7 (2) | 13 (3) | 87 | Play the film | 15.1 |
| Creed | `/resources/creeds/apostles-creed` | 6 (1) | 12 (2) | 586 | a verse link | 7.1 |
| Doctrine studies list | `/study/bible/doctrines` | 7 (2) | 14 (4) | 62 | the first study | 20.2 |
| Find Help | `/help` | 14 (9) | 27 (17) | 50 | the "what are you facing" box | 15.0 |
| Care page | `/help/anxiety` | 11 (6) | 21 (11) | 237 | Call 988 | 37.8 |
| Study guide | `/studyguides/lament` | 9 (4) | 14 (4) | 37 | Leader's Guide (PDF) | 67.7 |
| Bible background | `/resources/context` | 10 (5) | 14 (4) | 28 | The Old Testament's world | 8.5 |
| Books | `/books` | 6 (1) | 11 (1) | 57 | A Higher Allegiance | 6.4 |
| Book page | `/books/believe` | 9 (4) | 14 (4) | 9 | Download PDF | 7.1 |
| Downloads | `/downloads` | 7 (2) | 12 (2) | 107 | Support this work | 42.6 |
| Search results | `/search?q=anxiety` | 12 (7) | 17 (7) | 5 | the search box | 6.4 |
| Support | `/support` | 6 (1) | 11 (1) | 79 | Each month | 5.3 |
| Contact | `/contact` | 11 (6) | 25 (15) | 23 | his email address | 3.1 |
| My Library | `/my-library` | 11 (6) | 16 (6) | 60 | Find help for what you're facing | 3.8 |
| Not found | `/no-such-page-xyz` | 8 (3) | 13 (3) | 29 | Back to the front page | 2.4 |

A phone's header holds five of the phone counts (LiveWell, Find Help,
Search, Subscribe, Menu); a laptop's holds ten.

**The worst first screens** (more than the standard's four primary choices
before "See everything", or a first action buried or wrong):

1. **A Bible book** (`/study/bible/john`): 24 choices in the phone's first
   screen, 27 on a laptop, 49 phone screens long; the first control after
   the title is a story-act link, not "Start at chapter 1".
2. **The Study Bible index** (`/study/bible`): 49 choices on a laptop's
   first screen (the 66 books and the search).
3. **A chapter** (`/study/bible/john/3`): 14 on a phone and 32 on a laptop
   before verse 1.
4. **An Explore subject** (`/explore/bible`): 19 on a phone, 24 on a laptop.
5. **The film library** (`/study/films`): 18 (a search, eleven series chips,
   four length chips) and 47 words first.
6. **What the Bible says, a topic** (`/wisdom/anxiety`): 11 on a phone.
7. **The History door** (`/theology/history`): 10 on a phone (the timeline's
   age buttons).
8. **/downloads**: 107 words before the first control, and that control is
   "Support this work", not a download.
9. **/support**: 79 words and a whole band ("Free to read, and it stays
   free") before the gift form.
10. **A tool and a self-check**: the first control is "How long, and what
    this keeps", not the tool.

Seven pages have no clear first action of their own: the Essays door's first
control is "Substack", the About door's is the ENDS link, Contact's is the
email address, My Library's is "Find help", a creed's is a verse reference,
and the long reading pages (an answer, a guide) have none until the end,
which is right for a reading page.

## Consistency: one thing, many names

The same places are named differently in five places a reader meets them.
The full table, with a proposal, is `names.md`; the disagreements in short:

- **The top of the site has three maps.** The menu (Explore, Academy, Bible
  Tools, Families, Churches, Essays and books, then Find Help); the footer and
  the "where am I" line over each page (Bible, History, Questions, Family,
  Tools, Essays, About, from the catalogue); and the menu's Explore door and
  the home page (Bible, Theology, Church history, Apologetics, Christianity
  and culture, Difficult questions, Christian living, Church and
  leadership). The welcome film names a fourth shape: three steps (Know what
  you believe, Understand why, Learn to live it well).
- **A page's place line names a door the menu does not have.** A reader on a
  how-to guide sees "Questions · Everyday life" and finds neither word in the
  menu; on a tool, "Tools · Study" while the menu calls that door "Bible
  Tools" and fills it with Bible pages.
- **Door words and page titles differ.** Bible opens "Study the Bible";
  Questions opens "Hard questions"; Family opens "Faith at the family table"
  (and the menu says "Families"); Tools opens "Tools and resources"; About
  opens "James Bell" (the menu says "About James").
- **One word, two things.** "Plans" is both the Bible reading plans
  (`/study/plans`) and the eight-week plans for a hard season (`/plans`).
  "Tracks" are the Academy's courses, but the place line puts them under
  "Bible · How to study the Bible".
- **Search labels.** Results carry the catalogue's door (BIBLE, HISTORY,
  QUESTIONS) for main pages, but the library's own names for the rest
  ("Doctrine", "Compare the Views", "The Integrated Life", "Family
  Devotions"), none of which is a menu word.
- **My Library** sits under the eyebrow "Tools" on its own page, and in the
  menu beside Find Help.

## What the baseline says to build (for items 3.2 to 3.6)

Ranked by how much each would move the twelve tasks and the first-screen
counts. Each is a place to start, not a decision.

1. **Continue where you left off (3.2).** The one dead end. The chapter is
   already remembered on the device (`livewell-bible-last`), as are tracks,
   films (`livewell-progress-films-v1`) and plans; nothing shows them on the
   home page, and My Library shows only tracks. One "Continue" row on the
   home page and in My Library would turn task 10 from 5 taps and a dead end
   into 1.
2. **The phone menu (3.1, 3.2).** The six doors start at y 925, below the
   eight Explore pictures (the menu is 1,510 px tall in an 844 px screen).
   Four of the twelve tasks need a scroll inside the menu on a phone.
3. **Films have no door.** "Bible films" is a room of "Bible Tools". A
   stranger looking for a film has no word to follow. (3.1 names it; 3.2 and
   3.6 place it.)
4. **Search should lead with the site's own answer (3.3).** For "Why does
   God allow suffering?" the Honest Answer is third, under an essay and a
   life guide. For "anxiety" the What the Bible says topic is second. Verse
   references are already excellent (task 9).
5. **The chapter's verse numbers (3.4).** 24 px, and nothing says they open
   the notes. They are the way into the best thing on the site.
6. **First screens over four choices (3.4, 3.6).** A Bible book, the Study
   Bible index, a chapter, an Explore subject, the film library, a wisdom
   topic. The worst list above is the order to take them in.
7. **First actions that are not the page's job (3.6).** /downloads,
   /support, the tools' "How long" rows, the Essays door's "Substack".
8. **The Academy's "Level 1: Start" (3.5)** lands mid-page between two
   programs; the program page and session 1 are excellent.
9. **Largest paint after 2.5 s on six pages (3.9):** each an engraving or
   picture drawn by script.

## Not verified

- A real phone, a real slow network, a screen reader, keyboard-only use (the
  check and the accessibility work cover some of this; a person must do the
  rest), sound, any film actually playing, any picture from file storage,
  and Stripe's page (a gift was not made).
- Dark mode: the site cannot be switched to it today, so it was not walked.
  The automated check measures contrast with `html.dark` set.
- The essay pages and search's essay results come from the database and were
  seen as they are live; the automated check, run on a local build with no
  database, sees their empty states instead.
