# World class: the standard every page is held to

James, in the world-class prompt: "the easiest serious Christian learning
site on the web to use, calm and beautiful, and obvious to a fifteen-year-old
on a phone and to a seventy-year-old on a laptop ... prove it with evidence,
not adjectives."

These are the rules. Each says how it is tested, and by what: **machine**
means `scripts/check-worldclass.mjs` checks it on every route in the route
table (its rule id is given); **measure** means the baseline's scripts
(Lighthouse, axe, the first-screen count, the task walk) on the pages named;
**person** means someone has to look, and the rule says exactly at what. A
page meets the standard when every rule that applies to it passes. "Phone"
is 390 by 844; "laptop" is 1440 by 900.

The palette, type, tokens, art kit, the one button family and the one card
are not up for change here (CLAUDE.md). These rules govern how pages use
them.

## A. What the page is for

**1. One obvious job per screen.** Each page type has one job, written down
(below, "The job of each page type"). The first screen serves that job;
nothing else on it is as large or as dark as the control that does it.
*Test (person):* at phone and laptop width, name the largest, darkest
control in the first screen. It must be the job's control, or the job's
content itself (a chapter's text, an answer's short answer).

**2. The first screen says what the page is and offers one clear next
action.** The page's title is in the first screen, and so is the control
that does its job.
*Test (machine, `h1`):* a visible h1 on every route. *(measure)* the first
control after the h1 is the job's control, on the 46 page types of the
baseline; at most 60 words stand between the title and it on a page whose
job is to send the reader somewhere (a door, a library, a hub, a tool, a
form). Reading pages (a chapter, an answer, a guide, an essay) are exempt
from the word count: their words are the job.

**3. Four or fewer primary choices before "See everything".** A door, hub
or library page shows at most four large choices before a single link that
opens the rest ("See everything in Bible", "All 35 answers").
*Test (measure):* in the first phone screen, the page's own main area holds
no more than six things to tap (the four choices, "See everything", and one
search box or one "Start here"), the header not counted. Lists the reader
came to browse (the film library's results, the 66 books) count as one
choice when they sit behind their own heading.

**4. Plain labels a newcomer recognises.** A link or button says what
happens or where it goes, in words a fifteen-year-old who has never been to
church would know. No in-house names on their own ("Plate I", "Further in",
"Ten ways in"); a library's own name ("Honest Answers") may stand only
beside a plain line of what it holds. One place has one name everywhere
(`names.md`).
*Test (person):* read every label in the first screen aloud to someone who
has not used the site and ask where it goes. *(measure)* the names table has
no row where the menu, footer, place line, search and the welcome film
disagree.

## B. Finding the way

**5. Every page ends on a next step.** The last thing in the page's main
area is a way on: the next chapter, session or devotion, "Where to go next",
or a door back. A page never ends on a paragraph, the last row of a list, or
nothing.
*Test (machine, `next-step`):* the last link or button in `<main>` sits
within one and a half screens of its foot.

**6. You always know where you are, and how to get back.** Every page below
a door says where it is (the place line, `components/art/Place.tsx`) and
links up; things read in order have previous and next.
*Test (person):* on every page type, the place line names a door the menu
also names (rule 4), and its first word goes to that door. *(machine, `h1`)*
covers the page's own name.

**7. Find Help is one tap away from every page.** A visible link to /help is
in the first screen of every page, including the 404 and error states.
*Test (machine, `find-help`):* a visible `a[href="/help"]` in the first
screen.

**8. The twelve top tasks have no dead end, and every next tap is in
sight.** The tasks are listed in `baseline.md`. Each is done from the home
page with no dead end, and at every step the next thing to tap is in the
first screen, without scrolling, on a phone.
*Test (measure):* the task walk (baseline method), at phone and laptop,
before and after: taps, seconds, dead ends, and the position of each next
tap.

## C. Hands, eyes and ears

**9. Nothing below 44 px to tap.** Every link, button, field and control is
at least 44 by 44 CSS pixels. A link inside a sentence is exempt (WCAG
2.5.8's inline exception), as is a box or radio whose own label is 44 by 44,
and a part marked `data-tap-equivalent` whose small targets are all reached
by 44px controls beside it (2.5.8's "equivalent" exception; today only the
Bible shelf's spines, reached with Previous and Next book).
*Test (machine, `tap-target`).*

**10. Text contrast at least 4.5:1, in light and in dark.** 3:1 for large
text (24 px, or 18.66 px bold). Text over a picture or a gradient is judged
by a person against the darkest and lightest point behind it.
*Test (machine, `contrast-light`, `contrast-dark`):* every visible text
node against its real background, light, then in a fresh page with the
device asking for dark and `html.dark` set. *(person)* the text over
pictures that the machine skips (axe lists them as "needs review").

**11. Keyboard and screen reader can do everything a finger can.** Every
control reaches focus in reading order with a visible ring, opens and closes
with Enter, Space and Escape, and has a name a screen reader says. Motion
stops when the device asks for reduced motion.
*Test (measure):* axe (WCAG 2.0, 2.1 and 2.2 A and AA) finds no violation on
the twenty pages. *(person)* the twelve tasks done with the keyboard alone,
and with VoiceOver or NVDA, on a phone and a laptop.

**12. No sideways scroll at phone width.**
*Test (machine, `overflow`).*

## D. Speed and steadiness

**13. First content on a phone in under two seconds.**
*Test (measure):* Lighthouse 13.6.0, default mobile settings, median of
three: first contentful paint under 2.0 s on each of the twenty pages; and
the largest paint under 2.5 s.

**14. No layout jump.** Nothing on the page moves once it has appeared,
unless the reader moved it.
*Test (measure):* Lighthouse cumulative layout shift 0.1 or less (the CI
threshold) on each of the twenty pages, aiming at 0.

**15. Every failed load says so and offers Try again.** No "Loading…" that
never ends: within ten seconds a page shows its content, or says it did not
load, with Try again and a way back (`lib/fetch-json.ts`,
`components/LoadFailed`).
*Test (machine, `loading`):* after ten seconds no "Loading…", "Opening…",
"Searching…" or "One moment." is on the screen. *(person)* with the network
cut after the page shell loads, the page's data area says so and offers Try
again.

**16. No errors in the console.** The site's own code raises no error and
asks for no address that is not there.
*Test (machine, `console`):* no console error or uncaught exception, apart
from pictures and films on another host and, on a local server, Vercel's
own analytics and the API (which exist only on Vercel).

## The job of each page type

Rule 1 needs each page type's job written down. This is the list the walk
and the first-screen count are held to.

| Page type | Its one job | The job's control |
|---|---|---|
| Home | Say what LiveWell is; start, or continue | Start here, the search box, and Continue (for a returning reader) |
| A door (Bible, History, Questions, Family, Tools, Essays, About) | Send the reader into the door's best room | The door's first button |
| Start here | Help someone choose where to begin | The road cards |
| A library (films, answers, downloads, study guides, plans, tools) | Find one thing in it | Its search or filter, then the best few |
| A Bible book | Start reading it | Start at chapter 1, and the chapters |
| A chapter | Read it | The text; the notes one tap away |
| A film | Watch it | Play |
| An answer, a guide, an essay, a lesson, a creed | Read it | The text |
| A wisdom topic | See what Scripture says about it | The passages |
| A tool or self-check | Use it | The tool's first question or box |
| The Academy, a program, a track | Begin or continue the next session | Start, or Continue at session N |
| A session, a devotion | Do it | Its first step |
| Find Help, a care page | Get help now | The crisis lines, then "What are you facing" |
| Books, a book | Read or download it | Download |
| Support | Give | The gift form |
| Contact | Write to James | The form |
| My Library | Continue what was started | The first thing in progress |
| Search | Find the best answer | The first result |
| Not found | Get back on the road | Search, and the front page |

## How the check enforces it

`node scripts/check-worldclass.mjs` (or `pnpm run check:worldclass`) runs
against a served build (`scripts/serve-like-vercel.mjs`), every route of
`client/src/App.tsx` at 390 by 844, with one real example per dynamic
route. It prints the failures by route and rule. Today's failures are
recorded in `scripts/worldclass-baseline.json`; the check fails only on a
failure that is new or larger, the way `scripts/validate-design.mjs` holds
the hardcoded-colour count. "Larger" allows for the small difference between
machines (CI once counted 45 where the run that wrote the baseline counted
44): a route may rise by 1 item, or 5% of its baseline for that rule, the
larger, before it fails, and the check prints every such rise. A rule
failing on a route with no entry for it always fails. When a page is fixed, run it with `--update` to
lower the baseline, so the gain cannot be lost. It runs in CI's `quality`
job, which does not block a merge, because it needs a browser.

What the machine cannot judge (rules 1, 3, 4, 6, 8, 11's keyboard and
screen-reader walk, and 15's network cut) is measured by the baseline's
scripts or by a person, before and after each part of the work.
