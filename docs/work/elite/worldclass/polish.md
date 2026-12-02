# World class, items 3.7 to 3.9: dark mode on, accessible to everyone, fast everywhere

The run of `/home/user/worldclass-prompt.md` items 3.7 (dark mode, finished and turned on), 3.8 (accessible to everyone) and 3.9 (fast everywhere), on `preview/worldclass`. Section 0 of the prompt held throughout: no wording of James's changed, no fact added, nothing remembered off the device, the films' data and player left as they are.

How it was measured. Each "before" is the build of the branch as this run found it (main at 1cb57f6b1 with the fourth pass merged in, below), kept in a folder of its own and served by `scripts/serve-like-vercel.mjs` beside the "after" build, so the two were measured the same way on the same machine. Chromium (Chrome for Testing 153) through Playwright at 390 by 844 and 1440 by 900, nothing loaded from outside the site.

The fourth pass's dark-mode sweep (187 places, `docs/work/elite/inner-2026-12.md`) was on `claude/todo-implementation-hhp4bm`, not yet on main, so this branch merges it first (900938646) and builds on it rather than doing it again.

## 1. Dark mode, finished and turned on (3.7)

### How the remaining failures were found

Two ways, as the fourth pass did, each widened.

**In the code.** A scan that reads every style object in the site's files and every rule in its stylesheets, finds the ground each text colour sits on (its own background, a parent element's, or a class's), works out both tokens' values in light (`:root`) and dark (`html.dark`), and flags a pair whose dark contrast is under 4.5 to 1 and worse than in light, or under 2.2 in any case. Only files a reader can reach count: the scan follows imports from `main.tsx` (767 files reach; the page files of folded and retired pages do not). It flagged 66 places in 27 files. Read one by one, 24 were real; the rest were two branches of a condition read across each other (a selected chip's ground with an unselected chip's words), a print rule, or a rule no page uses.

**On the page.** Every one of 236 addresses (the fourth pass's 237, less one duplicate, plus this run's 68) at 390, measured three ways: as it lands, with every closed fold in the page opened, and with the menu sheet open; the 68 again at 1440 (as it lands, folds open). Each piece of text is measured against the colour actually under it, once in light and once with `html.dark`, with transitions stopped so the reading is the settled colour. A piece counts when its dark contrast is under 4.5 (3 for large text) and worse than in light, or under 2.2. Then the states a sweep does not reach: 21 tools and checks answered through to their results screens by a script (choose an answer, press Next, until the results), the gift sheet opened from /downloads, a book and a study guide, and the search sheet open with results.

| Measure | Before | After |
|---|---|---|
| 236 addresses at 390: on arrival, folds open, menu open | 46 pieces on 23 addresses | 0 |
| 68 addresses at 1440: on arrival, folds open | 0 | 0 |
| 21 tools answered through to their results | 6 pieces on 5 tools | 0 |
| The gift sheet (3 pages) and the search sheet (2 pages) | 0 | 0 |

The 46 were one button, "Check again", on the 23 thank-you pages of the held books, counted once on arrival and once with folds open. The six were a chosen answer and the Next or See results button in the Marriage Health Self-Check, the Life Audit, Start Here's quiz, the Prayer Generator and the Verse Finder: ink words on mustard, which turn pale in dark while the mustard stays.

### What was fixed (24 places in 16 files)

Two new tokens in `index.css`, each with its light value, the same in both themes, so light mode does not change by a pixel:

- `--on-light: #14110C`: words on a ground that stays light in both themes (mustard, gold). It is the light theme's `--ink`, kept.
- `--charcoal-fg-soft: #D9D3C4`: hairlines and quiet words on a ground that stays dark. It is the light theme's `--border` and `--bone-muted`, kept. (This is the value the fourth pass found no token for.)

| Where | Was | Now |
|---|---|---|
| Mustard and gold buttons and chosen answers: a chosen answer, Next and the results page's next-step link in the Marriage Health Self-Check (3) and the Life Audit (3); Next Step in the Conflict Guide; Next in Start Here's quiz; a chosen prayer and Another Prayer in the Prayer Generator; a chosen topic in the Verse Finder; Export All in Saved Items | `--ink` on mustard or gold | `--on-light` (Start Here's Next keeps `--ink` while it is disabled, on its grey ground) |
| The held books' thank-you pages: Download the PDF, Try again, Check again | `--ink` on mustard | `--on-light` |
| Email my results (EmailResults), the signup's two mustard buttons (SegmentedSignup) | `--ink` on mustard | `--on-light` |
| Selected text everywhere (`::selection`) | `--ink` on mustard | `--on-light` |
| The theology quiz's "Browse All Essays" | `white` on `--ink` (white on cream in dark) | `--card` (white in light, as before) |
| The loading shell under a page (App.tsx) and the static masthead bar in `index.html` | the light nav colour written out | `var(--nav-bg)`, the same value in light |
| A book's sample-chapter sheet (BookPreview) | Tailwind `bg-white` under `--ink` words | `var(--card)` (white in light) |
| The Study Bible's `Lede` on a dark band | `--bone-muted` | `--charcoal-fg-soft` (no page passes `dark` today; fixed so the first one reads) |

The fourth pass's leftovers, read again: the 8 `--border` hairlines are each on a light ground in the branch where they appear (the dark ground belongs to the other branch of the same condition), so nothing needed changing; of the two `--bone-muted` uses, one is the `Lede` above and the other is the glossary's empty-state book icon, a drawing on `--bone`, faint in both themes by design, left.

### Light mode, pixel for pixel

One full-page picture (to 15,000px) of 67 addresses at 390, clock fixed, nothing from outside the site, twice before and once after (with the new footer switch hidden, so the comparison is of everything else). The two before sets differ from each other on 8 addresses (pictures drawn or not yet drawn, the shelf that changes order), so that is the noise. After, 57 pictures are identical to a before picture. Of the 10 that differ from the first before set, 6 are in the noise set; the other 4 were looked at where they differ: the front page's three room drawings (drawn in one, not yet in the other), the film library's posters (a broken-picture mark present or not, as the posters come from outside the site), How to study's "Try it on John 3" / "Try it on Genesis 1" (the page picks one), and Quotes (the order the quotes are drawn). No colour changed anywhere.

### Turned on

- **It follows the device.** With no choice made, `html.dark` follows `prefers-color-scheme` and changes with it while the page is open (`contexts/ThemeContext.tsx`).
- **A switch to override it.** In the footer's bottom bar, after the links: "Appearance" and three chips, System, Light and Dark (`components/ThemeSwitch.tsx`), using the site's one chip part (`.lw-chip`) drawn for a dark ground, each 44px tall, `aria-pressed`, in a group named "Appearance". On a phone the label sits over the chips so the last chip stays clear of the back-to-top button.
- **Kept on the device.** `livewell-theme-v1` in this browser's storage, through `lib/storage.ts`; if it cannot be kept, the switch says so ("Couldn't save to this browser. This choice will not survive a reload.").
- **No flash.** A few lines in `client/index.html`'s head read the same key and the device's setting and set the class before any style or body is read. Checked by holding the app's scripts back four seconds with the device in dark: the front page's static hero, a prerendered chapter (John 3) and /writing paint dark from the first frame, and stay dark when the app arrives. The static masthead bar uses `--nav-bg`, so it turns too.
- **The admin stays light.** The head script and the provider leave any `/admin` address light, and `.admin-scope` already holds the admin's tokens light if the class is on (checked: /admin on a dark device paints cream).
- The old one-way toggle (never shown: the provider was not switchable) and its comment in `App.tsx` are gone; the test harness uses the new provider.

New test: `components/ThemeSwitch.test.tsx` (follows the device and its change; a choice overrides it and is kept under the key; a kept or a broken value on load; a named group of three; index.html's head script reads the same key, leaves /admin light, and comes before the first stylesheet).

### Walked

The front page, /about, the eight tools changed, a held book's thank-you page, John 3 and /family at 390 and 1440, light and dark (the device's setting): no page scrolls sideways, none throws, each shows the theme the device asked for. The gift sheet and the footer switch looked at in both.

## 2. Accessible to everyone (3.8)

### axe, before and after

axe-core 4.14 (the copy Lighthouse 13.6.0 uses), every WCAG 2.0, 2.1 and 2.2 A and AA rule and the best-practice rules, on 59 addresses at 390 and at 1440 (118 page loads), each measured 2.5 seconds after the network went quiet. Run four pages at a time, some pages were caught half-way between their prerendered text and the app (an empty heading, a link with no name for a moment); those did not come back when the same page was run alone, so the table is from two at a time, where every finding repeated.

| Rule | Before: pages × widths, places | After |
|---|---|---|
| Label in name (`label-content-name-mismatch`, serious) | 11 page loads, 55 places: the download buttons on /books, /downloads and a book's page; the welcome film's card on / and /study/films; three ages on the church-history timeline | 0 |
| Heading order (moderate) | 14 page loads: the footer's door headings (h3) came straight after a page's h1 on pages with no h2 (/study/bible/search, a history lesson, /topics/prayer, a family devotion, Quotes, /contact, an Academy program) | 0 |
| Contrast (serious) | 2 page loads, 18 places: Quotes' eyebrow and its "Conviction" labels in mustard on cream and white (1.9 and 2.4 to 1), and its chosen filter chip, white on mustard (2.4) | 0 |
| A scrolling region with nothing to focus (serious) | /study/bible at 390: the row of kinds of writing scrolls sideways while its chips are disabled | 0 |
| No main landmark, no h1 (moderate) | /tools/theology-quiz at both widths | main: 0. h1: 2, see below |
| **All** | **32 rule × page findings, 92 places** | **0** (2 before the quiz's last change) |

Dark mode, after: the same 59 addresses at 390 with `html.dark`: one finding, the same quiz h1.

The two left were /tools/theology-quiz's h1: its questions come from the database, which a local build has none of, so it showed its failed-load state with no title. That state now carries the page's own top (below); axe run again on the quiz after that change, at both widths: 0 findings. On the live site the quiz loads.

### What was fixed

- **Label in name.** A control's spoken name now starts with, or contains, the words on it, so a voice-control user can say what they see. The download buttons: "Download free PDF: Blind Spots" (or "Download PDF: …" while giving is open), "Download EPUB: …, for e-readers" (was "Download Blind Spots free, as a PDF"). The welcome film: "Start here: Welcome to LiveWell, the whole site in two minutes. Play the welcome (2 minutes 4 seconds)" (was "Play the film: Welcome to LiveWell (…)"), in the app and in the prerendered hero alike. The three church-history ages whose short name differs from their full name: "Apostles: The Apostolic Age, …" and the like. A space now sits between the parts of each button and card in the code; they are laid out with a gap, so nothing moves on the screen, but a reader that strings the words together no longer reads "Download freePDF".
- **Heading order.** The footer has a heading that is heard and not seen, "Everything on LiveWell" (h2), placed last in its brand block so no footer rule moves anything; the doors' h3s now follow a page's h1 through an h2. Three tests that counted a page's h2s now count those in the page, not the footer's (`siteNav.test.tsx`, `topics.test.tsx`, `family/table-two.test.tsx`).
- **Contrast in light, on Quotes.** The eyebrow and the "Conviction" label use `--mustard-text` (the gold made for words); the chosen filter chip's words use `--on-light`. These are the only light-mode colour changes in this run.
- **The kinds-of-writing row** on /study/bible takes the focus itself while its chips are disabled, so the keys can scroll it.
- **The theology quiz** gets a skip link and a `main`, like every page built on `Layout`, and its page top (title, line, picture) shows while the questions load and if they fail, not only once they arrive.
- **Search results heard.** The Ctrl-K palette says how many results its words found ("3 results"), in a status line a screen reader hears and nobody sees; the front page's find box announces the passage link it offers as you type ("Open John 3:16 in the Study Bible"). /search and every library finder already had this.

### Keyboard only, and a screen-reader-like check

A script walked the top tasks with Tab, Enter, Space and Escape only, at 390 (and at 1440 where the task is the same), on both builds:

| Task | Before | After |
|---|---|---|
| First Tab is "Skip to content"; Enter puts focus on the page | yes | yes |
| Menu: opens, focus inside, Escape closes, focus back on the menu button | yes | yes |
| Menu: Tab stays on what is in view (the bar and the open sheet) | **no**: 40 of 60 Tabs went to the page hidden behind the sheet | yes: Tab goes round the bar and the sheet |
| Search from the header: type "John 3:16", Enter, land on the verse | yes | yes |
| A chapter's verse number opens its notes; Escape returns focus to the number | yes | yes |
| A folded row opens with Enter and says so (`aria-expanded`) | yes | yes |
| Gift sheet: opens on a download, focus inside, Tab stays inside | yes | yes |
| Gift sheet: Escape closes it and the keyboard is back on the link | **no**: focus fell to the top of the page | yes |
| The footer's Appearance switch by Tab and Space | (new) | yes |
| Find Help within 3 Tabs of a page's top | yes | yes |
| Every button, link, field and box named in the accessibility tree (12 pages of the top tasks) | 11 of 12 (one long search result's name is left out by the tree's snapshot) | 11 of 12, the same one |

The search result: Playwright's snapshot of the accessibility tree leaves out the name of a result card whose line is very long. axe, which works out names itself, finds every result named, before and after. Giving the card a short name (its kind and title) made axe flag it for leaving the visible line out of the name, so that change was taken back and the card is as it was.

New tests: `components/MinimalNav.sheet.test.tsx` (Tab and Shift+Tab go round the bar and the sheet; from the page behind, Tab comes back in; Escape closes and returns focus) and a case in `components/DownloadGift.test.tsx` (Escape puts focus back on the link).

### Reduced motion

With `prefers-reduced-motion: reduce`, nothing runs longer than 50ms or forever on the 59 addresses (each scrolled through so anything drawn on arrival is drawn), nor on three Bible Explorer pages, a film's watch page, the Prayer Generator, the preview of the front page and church history: 0 running animations or transitions. The global guard in `index.css` stops CSS motion; the films' player already checks the setting itself. Two scrolls that were smooth whatever the setting now ask `lib/motion.ts` (`scrollBehavior()`): "Start over" on a family reading plan, and the preview front page's "explore" jump.

### Walked

The front page, Quotes, the theology quiz, /downloads, /books, a book, church history, /study/bible, the film library, family reading plans, a search and /about at 390 and 1440, light and dark: no sideways scroll, no error. Light, pixel for pixel, on the 67 addresses again: the same noise as before, plus Quotes (the three colour changes, looked at) and the theology quiz's failed-load screen (its new page top).

## 3. Fast everywhere (3.9)

### Which twenty

The twenty heaviest addresses: every one of the 236 measured at 390 for the bytes it fetches on arrival (the page, its code, its data, its pictures served by the site), the twenty largest kept. Pictures and films from the outside file store were not counted (this machine cannot reach it), so the weight is the site's own. The heaviest is a search (1.8 MB, most of it the search index); the rest run from 470 to 730 KB, of which 200 to 480 KB is code.

### Lighthouse, before and after

Lighthouse 13.6.0 with the flags of `scripts/lighthouse-median.mjs` (its default phone: a mid-range phone on slow 4G), three runs a side, the median shown. This machine is shared with other work, and a first pass that ran all the "before" runs and then all the "after" runs swung by up to 15 points on pages nothing had touched (/skeptics 100 then 92; a word page 77 then 61). So the runs were taken again in pairs: for each address, before, after, before, after, before, after, each started only when the machine's load was under 5. That table is below. Read a difference of a few points as noise unless the page changed.

| Page | Before: perf / a11y / best pr. / SEO, FCP, LCP, TBT, CLS | After |
|---|---|---|
| `/search?q=grace` | 86 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 549 ms · CLS 0.000 | 89 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 443 ms · CLS 0.000 |
| `/theology/search` | 81 / 98 / 96 / 100 · FCP 1.1 s · LCP 4.8 s · TBT 61 ms · CLS 0.000 | 90 / 100 / 96 / 100 · FCP 1.1 s · LCP 3.4 s · TBT 77 ms · CLS 0.000 |
| `/study/bible/john` | 96 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 211 ms · CLS 0.000 | 94 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 283 ms · CLS 0.000 |
| `/studyguides/lament` | 98 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 150 ms · CLS 0.000 | 100 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 84 ms · CLS 0.000 |
| `/study/word/G26` | 73 / 100 / 96 / 92 · FCP 1.1 s · LCP 5.3 s · TBT 315 ms · CLS 0.000 | 77 / 100 / 96 / 92 · FCP 1.1 s · LCP 5.2 s · TBT 228 ms · CLS 0.000 |
| `/wisdom` | 78 / 100 / 96 / 100 · FCP 1.1 s · LCP 5.6 s · TBT 103 ms · CLS 0.000 | 79 / 100 / 96 / 100 · FCP 1.1 s · LCP 5.5 s · TBT 143 ms · CLS 0.000 |
| `/skeptics` | 100 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 33 ms · CLS 0.000 | 100 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 9 ms · CLS 0.000 |
| `/books/a-higher-allegiance` | 80 / 100 / 96 / 100 · FCP 1.1 s · LCP 5.2 s · TBT 102 ms · CLS 0.000 | 92 / 100 / 96 / 100 · FCP 1.1 s · LCP 3.3 s · TBT 31 ms · CLS 0.000 |
| `/answers/does-god-actually-exist` | 99 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 100 ms · CLS 0.000 | 99 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 94 ms · CLS 0.000 |
| `/study/bible/john/3` | 100 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 28 ms · CLS 0.000 | 100 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 69 ms · CLS 0.000 |
| `/search` | 100 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 15 ms · CLS 0.000 | 99 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 145 ms · CLS 0.000 |
| `/books/blind-spots` | 81 / 100 / 96 / 100 · FCP 1.1 s · LCP 5.0 s · TBT 57 ms · CLS 0.000 | 93 / 100 / 96 / 100 · FCP 1.1 s · LCP 3.2 s · TBT 19 ms · CLS 0.000 |
| `/study/bible/genesis/1` | 79 / 100 / 96 / 100 · FCP 1.1 s · LCP 5.6 s · TBT 34 ms · CLS 0.000 | 79 / 100 / 96 / 100 · FCP 1.1 s · LCP 5.6 s · TBT 47 ms · CLS 0.000 |
| `/theology/passage` | 83 / 98 / 96 / 100 · FCP 1.1 s · LCP 4.8 s · TBT 52 ms · CLS 0.000 | 82 / 100 / 96 / 100 · FCP 1.1 s · LCP 4.8 s · TBT 52 ms · CLS 0.025 |
| `/downloads` | 92 / 100 / 96 / 100 · FCP 1.1 s · LCP 3.3 s · TBT 47 ms · CLS 0.000 | 91 / 100 / 96 / 100 · FCP 1.1 s · LCP 3.5 s · TBT 11 ms · CLS 0.000 |
| `/books/the-reliability-of-scripture` | 81 / 100 / 96 / 69 · FCP 1.1 s · LCP 5.1 s · TBT 121 ms · CLS 0.000 | 80 / 100 / 96 / 69 · FCP 1.1 s · LCP 5.2 s · TBT 94 ms · CLS 0.000 |
| `/study` | 82 / 100 / 96 / 100 · FCP 1.1 s · LCP 4.7 s · TBT 121 ms · CLS 0.000 | 82 / 100 / 96 / 100 · FCP 1.1 s · LCP 4.7 s · TBT 118 ms · CLS 0.000 |
| `/life/marriage-the-long-covenant` | 83 / 100 / 96 / 100 · FCP 1.1 s · LCP 4.5 s · TBT 67 ms · CLS 0.000 | 84 / 100 / 96 / 100 · FCP 1.1 s · LCP 4.7 s · TBT 28 ms · CLS 0.000 |
| `/study/atlas` | 100 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 14 ms · CLS 0.000 | 98 / 100 / 96 / 100 · FCP 1.1 s · LCP 1.1 s · TBT 157 ms · CLS 0.000 |
| `/theology/questions` | 82 / 100 / 96 / 100 · FCP 1.1 s · LCP 4.9 s · TBT 56 ms · CLS 0.000 | 82 / 100 / 96 / 100 · FCP 1.1 s · LCP 4.9 s · TBT 114 ms · CLS 0.000 |

Changed by this run: the two shelf books in the twenty, 80 and 81 to 92 and 93, their largest paint 5.2 and 5.0 s to 3.3 and 3.2 s (it is now the held cover; Lighthouse's slowed network still counts the cover's own download). Accessibility 98 to 100 on /theology/search and /theology/passage: the heading-order fix (part 2). Best practices is 96 on every page, before and after, for one reason: the films' pictures come from the outside file store, which this machine cannot reach, and the console says so. /theology/passage's 0.025 shift (a row of example verses at the foot of the first screen) appears in some runs on both builds (in a further three pairs: before 0.025, 0, 0; after 0, 0, 0.025): a timing of the fonts, not a change. Everything else moved within the spread of the machine. No page got slower in a way that repeated, and no page's first paint changed (1.1 s on all twenty, before and after).

### What blocks, and what was done

Every one of the twenty paints its first content in about 1.1 s on Lighthouse's phone: the static shell and the fonts do their work. What separates a 95 from an 80 is the largest paint. On a page whose own text or picture is written into the HTML by the prerender (a chapter, an answer, a study guide, /skeptics, the atlas), the largest paint is that text, at 1.1 s. On a page that has none, it waits for the app's code to run and draw it, 4.5 to 5.5 s on Lighthouse's slowed phone, and the score falls to about 80.

**Built: the shelf books' pages.** A Higher Allegiance, Blind Spots and Believe had no text of their own in the HTML, and their largest paint is the cover. The prerender now writes each one's cover, title, subtitle and name (from `lib/bookShelf.ts`, the same words the page shows) into the held shell, with the cover preloaded at high priority and drawn at least as wide as the page's own (330px at most; the page's own is 260 on a phone and 320 on a laptop), so the cover the reader sees first is the largest paint. When the app is ready the page takes over in one step, as every held page does (`lib/prerender-hold.ts`). Checked with the app's code held back three seconds: the cover, the title and the subtitle are on screen, in light and dark.

**Images.** Every picture the site serves itself was measured at 390 on a 3× screen across 68 addresses, against the size it is drawn at. Covers already come in 400 and 800 (`build-covers.mjs`) and the film cards use their thumbnails. The only pictures served much larger than needed are the nine "kind" cards on /downloads (400 wide, drawn at 54): about 10 KB each, lazy, below the first screen. Left; a smaller size would mean a new size in the covers gate for a few kilobytes.

**Layout shift.** 0 on all twenty, before and after.

**Not changed, and why** (each is a larger piece of work, or someone else's):

- **Pages with no prerendered text** (/wisdom, /theology/questions, /theology/passage, /study, /life/marriage-the-long-covenant, /theology/search, a word page): the same fix as the books, a held head written from the page's own data, would take each from about 80 to about 95. Each needs its held text to be at least as large as the largest thing the real page draws in the first screen, page by page, or the largest paint moves back to the app's. Proposed as the next step, page type by page type.
- **Genesis 1 (78) against John 3 (99):** both are prerendered, but on Genesis 1 the real chapter's text block is drawn larger than the held text, so the largest paint is the app's, at 5.6 s. The held chapter needs the same size as the real one (the rule `.prerender-content--read` was tuned on John 3).
- **The films' words on every page with a film** (study guides, books, /study, How to study, /skeptics): the film block loads `data/narrated-films.json` whole, every film's words, 133 KB compressed, to show one film. One file per film would save that on each of those pages. The films' data and player belong to the film work, so this is reported, not changed.
- **/search blocks the main thread** for about half a second while it reads and scores the 1.4 MB index (TBT 440 to 550 ms): search is item 3.3's.
- **The one stylesheet** (53 KB compressed) is render-blocking on every page; Lighthouse estimates 380 to 450 ms. Splitting it into a first-screen part and the rest is a build change with its own risks to the first-paint contract; not done here.

## Every visible wording change

| Where | Before | After |
|---|---|---|
| The footer, every page (new) | (nothing) | Appearance · System · Light · Dark |
| The footer, if the choice cannot be kept (new) | (nothing) | Couldn't save to this browser. This choice will not survive a reload. |
| The theology quiz, while its questions load and if they fail | (no page top) | Its page top as it is once loaded: "Where Do You Stand Theologically?", its line and "Ten questions. About four minutes. No grade." |

Heard and not seen (screen readers only): the footer's heading "Everything on LiveWell"; the search palette's "N results"; the new names of the download buttons, the welcome film's card and three church-history ages (part 2). No other words changed.

## Gates

Before each push: `pnpm check`; the 67 content-gate commands of `.github/workflows/ci.yml` (read from the file each time); `pnpm test` (the last full run: 2,847 passed, 1 failed, the Bible timeline's load-failure case, which passed when run again alone: it timed out while the machine was busy); `pnpm build`; `pnpm sitemap`; `pnpm prerender`; `pnpm run audit:canonicals` (every audited page canonicalises to itself); and a served walk (`scripts/serve-like-vercel.mjs`, port 4631) of the changed pages at 390 and 1440, light and dark.

## What was not verified

- A real phone and a real screen reader. The keyboard walk is a script pressing keys in Chromium; the "screen reader" is the accessibility tree and axe, not a voice.
- Safari and Firefox: the head script and `color-scheme` were checked in Chromium only.
- Dark mode on an essay's own page (it needs the database), on the admin beyond its first screen, and on every tool's every step (21 were answered through to results).
- The films' pictures, posters and videos, and anything else served from outside the site, in either theme.
- The gift sheet's "Give and download" (it goes to Stripe).
- Lighthouse on Vercel's real network; these are a shared machine's numbers, and the table says how far they swing.
- The world-class check that the standard's author added to CI (`scripts/check-worldclass.mjs`) was not run on this branch.
