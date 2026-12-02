# Round 5, 2026-12-01: what was measured

Branch `site/round-5`. Measured on the built site (`vite build`, sitemap,
prerender) served by `scripts/serve-like-vercel.mjs`, in Chrome through
playwright-core, at 390 by 844 unless a width is named.

## Book pages (the chapters first, then a closed Contents)

| Page | Chapter tiles, px down | Contents, px down | Page height | CLS |
|------|------------------------|-------------------|-------------|-----|
| /study/bible/john before | 2,229 | 3,156 | 41,552 | 0 |
| /study/bible/john after | 488 | 730 | 41,652 | 0 |
| /study/bible/mark before | 2,316 | 3,189 | 34,621 | 0 |
| /study/bible/mark after | 516 | 704 | 34,721 | 0 |
| /study/bible/psalms before | 2,123 | 4,211 | 49,107 | 0 |
| /study/bible/psalms after | 516 | 1,892 | 49,207 | 0 |
| /study/bible/philemon before | 1,963 | 2,370 | 26,567 | 0 |
| /study/bible/philemon after | 488 | 568 | 26,541 | 0 |

The page is not shorter: every section and its words are still there. What
changed is where the chapters and the list of sections sit.

## Follow along with a film

On a narrated film (/books/the-reliability-of-scripture), a Short
(/questions/god/the-cosmological-argument) and a remade film
(/study/films/watch/the-messiah-you-want-vs-the-messiah-you-need): the
captions file is asked for only once the words are open (a remade film's
words are always open, so there it loads with the words); the marked line
moves on as the film plays; the page itself never scrolls; a press on a
later line puts the film within 0.05 s of that line's first caption (58.80
for 58.80, 38.38 for 38.33, 350.69 for 350.69); Enter on a line's button
does the same; a press on a line before the film was ever started makes the
video and plays from that line; selecting words does not move the film.

## The welcome film

CLS on / is 0 at 390 and at 1280, as before. On a phone the hero is the
same height as before (1,190 px) and the steps under the film sit where they
did (711 px). At 1280 the row under the film is 86 px where it was 44 (the
note has a row to itself); the hero's height is unchanged (898 px). No
captions file is asked for at load; with Captions on and the film started,
the track shows its 19 captions. With captions showing, Chrome counts the
caption box's own movement inside the film as a layout shift (0.004 to
0.012 a caption); with captions off there is none.

## Films on a book

/study/bible/john has the line "Films on John, 33 short films"; it opens
/study/films?book=john: 33 cards, the book's own film first, no one-minute
answers; Enter on the chip takes the filter off; with `&length=short` it
says "3 films on John, under 2 minutes."

## Family devotion

/family/devotions/identity: the Read heading is 567 px down where it was
695; two controls come before it (Start at the table, Watch first) where
there were five; Save, Print and Send to my phone follow Pray.

## Pictures

`book-john-390.png`, `book-john-390-open.png`, `book-john-1280.png`,
`book-john-films-row-390.png`, `films-on-john-390.png`,
`films-on-john-1280.png`, `follow-film-390.png`, `follow-film-1280.png`,
`follow-short-390.png`, `follow-remake-390.png`, `remake-1280.png`,
`home-390.png`, `home-1280.png`, `home-playing-390.png`,
`home-playing-1280.png`, `devotion-390.png`, `devotion-1280.png`.
