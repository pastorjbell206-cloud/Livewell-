# Round 1: three design directions

Written 2026-12-07 for James's choice. Each direction is a real preview of the
site built from its own branch (`redesign/look-a`, `-b`, `-c`, cut from `main`
at ae76e1a). On any preview, the round switch in the bottom-left corner (or
`?look=a`, `?look=b`, `?look=c` on the address) shows the other two, so all
three can be compared on one phone. Nothing here is live; the live site has no
`data-look` and is untouched.

## What all three share

These are structure, not taste, and come straight from James's words of
2026-12-07:

- **The welcome film is the first thing on the homepage**, full width, with a
  large play button. Still poster-first: nothing plays until tapped, and no
  sound starts by itself. Captions and "Read the words" are kept.
- **The three steps become three coloured cards**, Know, Why and Live, each
  with a still from a film that teaches it (Who Jesus is; Nicaea to Chalcedon;
  Prayer) and the room's own one line from the catalogue. No new words in
  James's voice.
- **Every part of the site has its own colour** (Bible and belief, history,
  questions, life, family, Academy, tools, essays, Find Help), read from the
  address, so a page top tells you where you are.
- **The Academy opens with your progress**: the whole road as one ring, each of
  the five levels as a tile with its own ring, and one button for the next
  session (or "Start session 1"). Read from the tracks' record on the device;
  nothing new is stored, no account.
- Buttons, cards and page tops take the area's colour; corners round off;
  headings use the heavier weights the self-hosted fonts already carry (no new
  font files, so no added weight).
- One motion: the three step cards rise in on load. Off under the phone's
  "reduce motion" setting.
- Care pages get a calm sea-grey, never a step colour, and nothing else changes
  on them.

## A. Daylight

The cream room James knows, brightened to a cleaner paper, with a colour for
every part of the site. Page tops get a soft tint of the area's colour and a
bold coloured bar. The film drawings sit on tinted panels, so their cream takes
the area's colour. The safest change: it will feel like LiveWell, only awake.

| Role | Colour | Text on page |
|---|---|---|
| Page | `#FBF8F2` | ink 17.5:1 |
| Know, Bible | `#1F4FA3` | 7.3:1 |
| Why, history | `#B3362B` | 5.7:1 |
| Live | `#23794A` | 5.1:1 |
| Questions | `#0E6E78` | 5.6:1 |
| Family | `#B5530F` | 4.7:1 |
| Academy | `#5B3BA6` | 7.6:1 |
| Find Help | `#3F6670` | 5.9:1 |

## B. Night reel

Dark like a cinema: deep navy pages, the film drawings inverted so their lines
glow, and bright jewel colours for each area (sky blue, coral, mint, lilac,
amber), with LiveWell's gold for the play button and the Academy ring. Closest
to the streaming apps young people already live in. The risk: long reading
(Bible chapters, essays, answers) on a dark page all day, and it departs
furthest from the brand James has built.

All text colours on the navy page run 8.3:1 to 10.8:1.

## C. Stained glass

Full colour fields with white type for page tops and the three step cards
(cobalt, crimson, emerald, violet, teal), joined by a strip of coloured "panes"
along the bottom edge, like the leading in a church window; gold for the main
buttons. The reading itself stays on cream, so a chapter or an essay is as calm
as it is today. The film drawings turn to white lines on the colour. Labels
drop the small capitals for plain sentence case. The most life and the most
distinct identity, rooted in the church's own long history of colour and light.

White text on each field runs 5.5:1 to 8.9:1; the gold buttons carry ink text.

## Dark mode

A and C keep their colours in a dark room, lifted for contrast (the same jewel
set as B). B is dark already.

## Patterns borrowed (as patterns, never words, art or layout)

- **BibleProject**: the film as the front door, and teaching by drawing.
- **Duolingo and Khan Academy**: a visible road of levels, a ring that fills,
  one obvious "next" button, colour per unit.
- **YouVersion**: a reading view that stays plain while everything around it
  carries the colour.
- **Apple's learning pages**: one big tile per choice, a picture on every tile,
  few words.

## Recommendation

**C, Stained glass.** It answers "bland" most clearly, gives a sixteen-year-old
bold, tappable colour, and still reads as serious: the picture is a cathedral
window, not a game. It keeps Scripture and long reading on cream, which B does
not, and it is more distinct than A. If James wants a gentler step, A is the
fallback; B is the bold outlier.

## What changes after James picks

1. `CLAUDE.md`: the palette, typography, motion and imagery sections and a
   Decision Log entry quoting his choice and the date.
2. The tokens move from `client/src/styles/looks.css` into `:root` and
   `html.dark` in `client/src/index.css`; the look switch and the two unchosen
   looks are deleted.
3. Then Round 2 (the homepage and the first ten minutes) in that direction.

## Open questions for James (from the brief)

1. Which direction.
2. Whether the homepage film may show a short, silent, captioned motion preview
   before it is tapped. Until he says yes, it stays a still card with a play
   button.
3. Whether to use any photography, and from where.
4. Progress signals: which ones, and whether any badges at all.
5. An optional free account later, or everything stays on the device.
6. Which homepage blocks are cut (Round 2).
7. Not in the brief: Vercel Web Analytics is off for the project, so pages
   could not be ranked by traffic. Turning it on is a setting in his Vercel
   account.
