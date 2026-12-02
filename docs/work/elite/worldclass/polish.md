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
