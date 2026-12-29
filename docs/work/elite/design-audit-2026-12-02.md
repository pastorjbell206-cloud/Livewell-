# LiveWell design audit, 2 December 2026

The brief: make the site feel clear, warm, interactive and effortless, keep the
identity, and change only what shortens a visitor's path. This audit was made
against the live site, www.livewellbyjamesbell.co, on a desktop window
(1360px) and a phone (390px).

## How it was checked

- Ten key pages at both widths: home, /academy, /study, /family, /help,
  /about, a track session (/tracks/new-to-this/1), /explore/bible,
  /subscribe and /writing.
- **Accessibility:** an automated WCAG 2.1 A and AA scan (axe-core 4.10) on
  every page.
- **Layout:** sideways scroll, tap-target sizes, image alt text and heading
  order, measured on every page.
- **The eye:** screenshots of each page's first screen, and the phone menu
  open.

**Placeholders the brief left open:**

- **Primary visitor:** someone who has never really read the Bible, or a
  Christian with questions, coming from James's Facebook or a search.
- **What makes them hesitate:** not knowing where to start, and wondering
  whether this is a sales funnel.
- **The one action:** start the Academy (the first session of a track).
  Subscribe is second.
- **Platform:** custom React on Vercel.
- **Keep:** cream, black and mustard; Cormorant, Inter and Source Serif; the
  engraved plates.

**What the numbers say.**

- **Zero WCAG violations** on every page tested.
- **No page scrolls sideways** on a phone.
- **No image lacks alt text.**
- **One heading skips a level**, on /subscribe.
- **Pages are light:** roughly 85 to 155 KB over 17 to 53 requests, loading
  in 1 to 2.4 seconds even through this sandbox's proxy. This counts the
  bytes servers declared, so compressed streams are undercounted; treat the
  figures as relative.

The site is technically sound. Its problems are clarity and choice, not
code.

**What I could not see:** analytics (which pages people land on, where they
leave, what they search), so "Impact" below is judgment, not data. With
Vercel Analytics on, the first thing to read is the home page's exit rate
and which first-screen link gets clicked.

---

## 1. First impression

**What a stranger believes in 5 seconds.** On desktop: "a serious Christian
teaching site with a search box and a welcome video." On a phone: the same,
but the first screen is entirely the question, the headline, the search box
and the welcome video. That is good. The Academy, now the heart of the site,
is not on the first screen at all, on either width.

**What competes on the home page's first screen (desktop):**
- The search box.
- The welcome video card, with its captions control.
- The three numbered rows.
- "Tonight at the table".
- Seven "Start where you are" chips.
- The large plate.

That is six things asking to be first. The header's only filled button is
Subscribe, so the strongest visual call to action on the page is the
second-most-important one.

**The first screen, rewritten (same words where James chose them):**
- **Line above:** keep James's "So many voices tell you what to believe ...
  Where do you start?"
- **Headline:** keep "Know what you believe. Understand why. Learn to live it
  well."
- **Subheadline (new, one line):** "A free Bible academy, from your first
  question to explaining your faith to someone else. Ten minutes at a time."
- **Primary button:** "Find where to begin" (opens the one-question chooser,
  section D1). **Secondary text link:** "Watch the two-minute welcome".
- **Visual:** keep Plate I.
- **Below the fold:** move the search box to sit just below the first
  screen, and keep the numbered rows. The seven chips go; the chooser
  replaces them.

## 2. Layout and visual hierarchy

- **Home.** The eye goes headline → search box → video card → plate. It
  should go headline → primary button → plate.
  - The phone home page is about 10,500px tall, roughly twelve screens, with
    seven sections after the first screen. "From the desk", "The whole Bible
    on one shelf" and "Two thousand years on one line" can each become one
    linked card in a single "Go deeper" row.
- **/academy.** It works: one focal point per level. The only fix is that the
  hero button "Choose where to begin" scrolls to the road. On a phone it
  should open the chooser too.
- **/study.** The page has one strong focal point: the plate and "Open the
  Study Bible". Leave it.
  - The film below rendered as a broken image here: the poster at
    `…blob.vercel-storage.com/films/one-story-poster.jpg`.
  - This sandbox cannot reach that host, so check it in a normal browser
    before fixing anything. If it fails there too, the poster file is
    missing from Blob storage.
- **Track session (phone).** Excellent reading column: Source Serif at a
  generous size, and the progress bar on top. The one weakness is that
  "Mark this session done" sits far down the page, after the teaching, the
  links, the question, the do and the verse.
- **Type scale.** Already set in tokens and consistent across pages. Keep it
  (see C).

## 3. Menus and wayfinding

- **The desktop menu is right:** Explore, Academy, Bible Tools, Families,
  Churches, Essays and books, then Find Help, search and Subscribe. That is
  six doors plus help, under the limit of seven, in plain words.
- **The phone menu buries the flagship.**
  - Opened, it shows "New here? Start here", then eight tall Explore picture
    cards. Academy appears only after about three screens of scrolling.
  - Two labels are insider language: "Apologetics" and "Christianity and
    culture".
  - **Fix:**
    - Lead the phone sheet with the six doors as a compact list: name plus
      one line, with a small picture at about 56px.
    - Open each door's pictures inside it.
    - Rename "Apologetics" to "Is it true?" and "Christianity and culture"
      to "Faith and the world".
- **Two "start here" systems.** /start (the roads, with its quiz) and /academy
  ("Begin where you are") answer the same question differently. The home
  page offers both: the seven chips go to /start, and the Academy is in the
  menu.
  - **Fix:** point every "New here? Start here" to the chooser, which lands
    on an Academy program.
  - Keep /start as the long-form page, linked from the chooser's result
    ("See every first step").
- **Where am I, what's here, where next.** Every inner page tested has the
  place line (door · room) and a clear H1. Track sessions add "Session 1 of
  12" and a bar. Keep this.

## 4. Interactivity that earns its place

| Element | Purpose | Placement | Behavior | Verdict |
|---|---|---|---|---|
| One-question chooser | Turn "where do I start?" into one tap | Home, first screen; /academy hero on phone; "New here?" in the menu | Four answers as large radio cards; the result shows one program with a Start button | **Add** (D1) |
| Continue bar (phone) | Bring a returning reader straight back | Bottom of the screen on home, /academy and door pages, when progress exists | Shows "Continue: Who Jesus is · session 2"; dismissible for the visit | **Add** (D2) |
| Session action bar (phone) | Put "Mark done → next session" within thumb reach | Track sessions, after the reader scrolls past the teaching | Sticky bottom bar; becomes "Session 1 done · Go on" once ticked | **Add** (D3) |
| Accordions on FAQ-style pages | Shorten /help and /about on phones | /help's long lists; /about's "How the writing works" | `<details>`, closed by default on phones only | Add later |
| Tabs or filters | Find an essay by subject | /writing (12,000px tall on a phone) | Filter chips by topic, with the URL kept in sync | Add later |
| Live search results | Already there | Home and /search | — | Keep |
| Scroll-triggered fades | Decoration | — | — | **Reject** |
| Pop-up newsletter ask | Interrupts | — | — | **Reject** |

## 5. Mobile first

- **Nothing overflows** on any page tested.
- **Tap targets under 44px** were found on these pages:
  - **/help (the most important).** The crisis lines "988", "HOME to 741741"
    and "911" are inline links about 17px tall. So are "More lines below"
    and the "the tools / every printable" links.
  - **Track sessions.** Scripture references (26px) and the breadcrumb
    (17px).
  - **/explore/bible.** "Eight ways in" (17px), and the three buttons
    (31px).
  - **/about.** Inline links (17 to 22px).
- **Fixes:**
  - On a phone, the crisis lines become three full-width buttons in the dark
    band, each at least 48px: "Call 988", "Text HOME to 741741", "Call 911".
    Use `tel:` and `sms:` links.
  - Everywhere else, give inline links `padding-block: 10px; margin-block:
    -10px` so the tap area grows without moving the text.
- **The primary action within one thumb movement.** Today the only button in
  reach on every page is the header's Subscribe. D2 and D3 put the
  reader's real next step at the bottom of the screen.

## 6. Usability and trust

**What a nervous first-time visitor wonders that the site doesn't answer near
the top:**
- **"Is it free? Will I be asked for money?"** The answer is yes, it's free,
  with gifts optional. It is said on /academy and /support, not on the home
  page. Add it to the home subheadline.
- **"Who is behind this, and is he safe to trust?"**
  - The home page names James only in the footer and "From the desk".
  - Add a one-line byline under the welcome card: "Written by James Bell,
    Lead Pastor of First Baptist Church of Fenton, Michigan, a pastor for
    16 years".
  - Link it to /about.
- **"Do I need an account?"** No. It's said on /academy; say it once on the
  home page too.
- **"What does a session ask of me?"** /academy answers this well: ten
  minutes, one page, one question. Reuse that line on the home page.

**Missing trust signals:**
- **A real photograph of James.** Earlier work chose "no photograph" on the
  home page. That is James's call, but a small portrait on /about and beside
  "From the desk" is the single strongest trust signal a personal site has.
- **Recent activity.** "Tonight at the table" already proves the site is
  alive; keep it. A line such as "New this week: …" under "From the desk"
  would do the same for essays.

**Friction to remove:**
- **No vague buttons were found:** no "Learn more", "Read more" or "Submit".
  Keep it that way.
- **No pop-ups.**
- **Fix the possibly broken poster on /study** (section 2).

## 7. Accessibility (WCAG 2.1 AA)

- **The automated scan found no violations** on all ten pages at both
  widths. Contrast, alt text, labels and landmarks are all in order.
- **/subscribe:** one heading skips a level (an H1 is followed straight by
  an H3). Make the first sub-heading an H2.
- **Tap targets** (WCAG 2.5.5 at AAA, 2.5.8 at 2.2 AA): see section 5.
- **Not checkable automatically; check by hand once:**
  - Keyboard order through the open menu panels.
  - Focus visibility on the picture cards (they lift on hover; make sure
    `:focus-visible` shows the same lift plus an outline).
  - Captions on the welcome film. A captions control exists; confirm it
    defaults on for muted autoplay, if autoplay is ever added.

## 8. Speed

- **Already light:** about 85 to 155 KB per page, self-hosted fonts,
  lazy-loaded plates, and no third-party trackers seen.
- **Fix:** /family makes 53 requests, the most of any page tested. It fetches
  several data files on load. Load the year map and the catechism only when
  their section scrolls near.
- **Check:** the home page makes 39 requests. If the welcome film's assets
  are among them, load the film only on "Play the welcome", as the home
  page's film reel already does.
- **Watch:** Lighthouse runs in CI. Keep the home page's Largest Contentful
  Paint (when the biggest element finishes drawing) under 2.5 seconds, as
  measured there.

---

## A. Prioritized fixes

| Page | Problem | Fix | Impact | Effort | Who |
|---|---|---|---|---|---|
| Home | Six things compete; the Academy isn't on the first screen | New subheadline; primary "Find where to begin" button; welcome becomes a link; remove the 7 chips | High | M | Developer |
| Home, menu | Two start systems (/start and /academy) | One chooser (D1); every "Start here" opens it | High | M | Developer |
| /help | Crisis-line links are 17px tall on a phone | Three full-width tel:/sms: buttons, at least 48px | High | S | Developer |
| Phone menu | Academy buried under 8 tall cards | Six doors first as a compact list; pictures inside each door | High | M | Developer |
| Track session (phone) | "Mark done" far from the thumb | Sticky action bar (D3) | High | S | Developer |
| Home, /academy (phone) | A returning reader must hunt for their place | Continue bar (D2) | Med | S | Developer |
| Home | No "free, no account, who wrote this" near the top | One subheadline and a byline | Med | S | James (wording), then developer |
| /about, home | No photograph of James | A small portrait | Med | S | James (photo) |
| Menu | "Apologetics", "Christianity and culture" | "Is it true?", "Faith and the world" | Med | S | James approves, then developer |
| /study | Film poster may be broken | Check in a browser; re-upload the poster | Med | S | Developer |
| Home (phone) | About twelve screens long | Merge three late sections into one "Go deeper" row | Med | M | Developer |
| /writing (phone) | 12,000px list | Topic filter chips | Med | M | Developer |
| Inline links site-wide | Under 44px tap areas | Padding trick (section 5) | Low | S | Developer |
| /subscribe | Heading skips a level | H3 to H2 | Low | S | Developer |
| /family, home | Most requests | Lazy-load data and film assets | Low | S | Developer |

## B. The top five this week

1. **/help crisis buttons.** It is the smallest change on the list and
   matters most to the person reading it.
2. **The home first screen:** subheadline, one primary button, the welcome
   as a link, and the chips gone.
3. **The one-question chooser** (D1), wired to every "Start here".
4. **The phone menu:** doors first, Academy visible without scrolling.
5. **The session action bar** (D3), so finishing a session is one thumb
   away.

## C. Design spec (as the site already defines it, made explicit)

- **Colour use:**
  - Cream (`--bone`) is the page.
  - Warm cream (`--bone-warm`) is the alternate band.
  - Black (`--ink` and dark bands) is for weight.
  - White (`--card`) is only for cards and inputs.
  - Mustard is for accents only: kicker labels, link underlines, the active
    door, the "now" marker. Keep it under 8% of any screen.
  - The /help band and the crisis bar may use black with cream type.
- **Type scale (tokens):**

  | Element | Font and size | Notes |
  |---|---|---|
  | H1 | Cormorant 400, `--fs-h1` | Only Home and About use `--fs-display` |
  | H2 | Cormorant 400, `--fs-h2` | |
  | H3 | Cormorant 500, `--fs-h3` | |
  | Reading | Source Serif 4, 19 to 20px | Line height 1.6 |
  | Interface | Inter 400, 15 to 17px | Line height 1.6 to 1.7 |
  | Captions and meta | Inter, 13 to 14.5px | `--ink-muted` |
  | Eyebrows | Inter 500, 0.75rem | Uppercase, 0.18em letter spacing, mustard |
- **Spacing:** the `--s-1` … `--s-5` steps only. Side gutter `--gutter`, which
  is 16px on a phone. Sections are padded `--s-5` top and bottom, cards 20
  to 24px.
- **Buttons** (`.btn`):

  | State | Look |
  |---|---|
  | Default | Ink fill, cream text, 2px mustard underline, at least 48px tall |
  | Hover | Lifts 1px; underline thickens |
  | Focus | `:focus-visible` 2px ink outline, offset 3px |
  | Disabled | 50% opacity, no lift, `cursor: not-allowed` |

  `--quiet` is an outline variant and `--text` is underline only.
- **Cards** (`.pv-pcard`, `.ed-card`): white, 16px radius, hairline border
  plus a soft shadow. Hover and focus both lift 6px, and focus adds an
  outline. The whole card is one link.
- **Forms:** white input, 1.5px border, 48px tall, a label always above
  (never placeholder-only). Errors show in words under the field, linked by
  `aria-describedby`. Nothing is validated before the first blur.

## D. The three interactive elements

The platform is this repository's own React, so these are written for it:
tokens only, no new libraries. Each is small enough to drop in as one
component and a few lines of CSS.

### D1. One-question chooser (home first screen, phone /academy, "New here?")

```tsx
// client/src/components/StartChooser.tsx
import { useState } from "react";
import { Link } from "wouter";
import { programHref } from "@/lib/academy";

const CHOICES = [
  { id: "unsure", label: "I'm not sure any of it is true", program: "exploring", title: "Exploring Christianity" },
  { id: "new", label: "I'm new to faith, or coming back", program: "new-to-faith", title: "New to Faith" },
  { id: "never-read", label: "I believe, but I've never really read the Bible", program: "big-story", title: "The Bible's Big Story" },
  { id: "deeper", label: "I want to go deeper and explain it to others", program: "beliefs", title: "What Christians Believe" },
];

export default function StartChooser() {
  const [pick, setPick] = useState<string | null>(null);
  const chosen = CHOICES.find(c => c.id === pick);
  return (
    <form className="sc" onSubmit={e => e.preventDefault()}>
      <fieldset>
        <legend className="sc__q">Which sounds most like you?</legend>
        {CHOICES.map(c => (
          <label key={c.id} className="sc__opt">
            <input type="radio" name="start" value={c.id} checked={pick === c.id} onChange={() => setPick(c.id)} />
            <span>{c.label}</span>
          </label>
        ))}
      </fieldset>
      <p className="sc__result" aria-live="polite">
        {chosen && (
          <>Start with <strong>{chosen.title}</strong>. <Link href={programHref(chosen.program)} className="btn">Begin here</Link></>
        )}
      </p>
    </form>
  );
}
```

```css
.sc fieldset{border:0;margin:0;padding:0;display:grid;gap:10px}
.sc__q{font-family:var(--F);font-size:var(--fs-h3);margin-bottom:8px}
.sc__opt{display:flex;align-items:center;gap:12px;min-height:52px;padding:10px 16px;background:var(--card);border:1.5px solid var(--border);border-radius:12px;cursor:pointer}
.sc__opt:has(input:checked){border-color:var(--ink);box-shadow:inset 0 -3px 0 var(--mustard)}
.sc__opt input{width:20px;height:20px;accent-color:var(--ink)}
.sc__opt:focus-within{outline:2px solid var(--ink);outline-offset:2px}
.sc__result{min-height:52px;margin-top:14px;display:flex;flex-wrap:wrap;align-items:center;gap:12px}
```

**Placement:** on home, replace the seven chips. On /academy (phone), the hero
button scrolls to it. The menu's "New here? Start here" links to the home
page's `#start` anchor.

### D2. Continue bar (phone only, when the reader has progress)

```tsx
// client/src/components/ContinueBar.tsx
import { useState } from "react";
import { Link } from "wouter";
import { trackToContinue } from "@/lib/tracks";

export default function ContinueBar() {
  const next = trackToContinue();
  const [closed, setClosed] = useState(() => sessionStorage.getItem("lw-continue-closed") === "1");
  if (!next || closed) return null;
  return (
    <div className="cb" role="region" aria-label="Continue where you left off">
      <Link href={next.href} className="cb__go">Continue: {next.title}, session {next.n}</Link>
      <button type="button" className="cb__x" aria-label="Hide for now" onClick={() => { sessionStorage.setItem("lw-continue-closed", "1"); setClosed(true); }}>×</button>
    </div>
  );
}
```

```css
.cb{display:none}
@media (max-width:640px){
  .cb{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:40;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 16px;background:var(--ink);color:var(--bone);border-radius:14px;box-shadow:0 16px 40px -20px var(--art-ink)}
  .cb__go{flex:1;min-height:48px;display:flex;align-items:center;color:inherit;font-family:var(--U);font-weight:500;text-decoration:underline;text-decoration-color:var(--mustard);text-underline-offset:.2em}
  .cb__x{width:44px;height:44px;border:0;background:none;color:inherit;font-size:22px}
}
```

**Placement:** mount it in `Layout` on home, /academy and the door pages only.
Never mount it on track pages, which have the return bar, or on /help.
Wrap the `sessionStorage` calls in try/catch through `lib/storage` to match
house rules.

### D3. Session action bar (track sessions, phone)

```tsx
// inside TrackSession.tsx, after the teaching
<div className={`tk-actbar${isDone ? " is-done" : ""}`}>
  {isDone ? (
    next ? <Link href={sessionHref(track.slug, next.n)} className="btn">Done · Go on to session {next.n}</Link>
         : <Link href={trackHref(track.slug)} className="btn">Track finished</Link>
  ) : (
    <button type="button" className="btn" onClick={() => keep(withDone(progress, id, s.n))}>Mark this session done</button>
  )}
</div>
```

```css
.tk-actbar{display:none}
@media (max-width:640px){
  .tk-actbar{position:sticky;bottom:0;display:flex;justify-content:center;padding:10px var(--gutter) calc(10px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bone) 92%,transparent);backdrop-filter:blur(6px);border-top:1px solid var(--border)}
  .tk-actbar .btn{width:100%;min-height:52px;justify-content:center}
}
```

**Placement:** put it after the "One verse to keep" block. Because it is
`sticky`, it rides at the bottom of the screen while the reader is inside the
session and settles in place at the end. The existing in-page "Mark this
session done" stays for desktop.

## E. Three things that work: do not touch

1. **The reading experience in tracks and the Study Bible.**
   - Source Serif at a generous size.
   - A narrow column.
   - "First, read this", then one page, one question, one verse.

   It is calm and it is the product.
2. **The engraved plates and the cream, black and mustard palette.** No other
   Christian site looks like this. It is unhurried, weighted and grown-up,
   exactly the emotional brief.
3. **The technical floor:**
   - Zero accessibility violations.
   - No sideways scroll.
   - Light pages with self-hosted fonts.
   - Honest labels ("computer-made voice", "unaccredited", "no account").

   Every change above has to keep this, and none of them needs to touch it.
