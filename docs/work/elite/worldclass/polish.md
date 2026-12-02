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
| **All** | **32 rule × page findings, 92 places** | **2, 2 places** |

Dark mode, after: the same 59 addresses at 390 with `html.dark`: one finding, the same quiz h1.

The two left: /tools/theology-quiz has no h1 *in this build* because its questions come from the database, which a local build has none of, so it shows its failed-load state. That state now carries the page's own top and title (below), but axe measured the build before that change was made in the run's last step; the h1 is there now (checked by eye and in the accessibility tree). On the live site the quiz loads.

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
