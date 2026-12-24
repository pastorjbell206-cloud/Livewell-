# Site review, 24 December 2026

Speeds are lab medians of three runs on a phone profile, measured on a local build. They are not readers' own numbers.

## Fixed in this change

| Finding | Before | After |
| --- | --- | --- |
| Pages that shared under a bare "LiveWell" card | 799 | 0 |
| Share cards not in the site's lettering | All drawn by `/api/og` | Cormorant Garamond, with a safe fallback |
| `/theology/questions` gave search engines links and no answers | 0 of 112 | 112, with FAQ data |
| `/theology/glossary` and `/theology/traditions` nearly empty in the HTML | 54 and 60 words | Every term and tradition |
| Crisis lines missing from the first paint of sensitive Find Help pages | Missing | First thing on the page |
| Essay: speed score, main text settled | 77, 5.1 s | 93, 1.1 s |
| Find Help page | 78, 4.8 s | 92, 1.1 s |
| Case for the faith page | 78, 5.1 s | 98, 1.1 s |
| Study guide | 81, 5.0 s | 99, 1.1 s |
| How-to page | 85, 4.0 s | 99, 1.1 s |
| Known package warnings | 29 (2 critical, 17 high) | 1 moderate |
| Lint errors | 8 | 0 |

Why pages were slow: the saved text painted at about 1 second, then the live page drew the same paragraph a little larger, and the browser counts the larger, later paint. The saved text now matches the live page, and each serif has a stand-in of the same width while its file loads.

## Checked and sound

3,379 sitemap addresses: none missing, blocked, redirected, untitled or with a wrong canonical. 496 pages of every type loaded on a phone: no script errors, sideways scroll or broken images. Unknown addresses answer 404. The old domain redirects.

## Open, in order

1. No page answers "How do I become a Christian?" Needs James's words.
2. No book can be bought. Four pages say "Coming soon", and `/books` says "Print-published".
3. Search Console: not known whether Google has moved to readlivewell.com.
4. The same question is answered on up to four pages. Choose a lead page for each.
5. 72 titles over 65 characters, 117 descriptions too short or long. Rewrite by what Search Console shows.
6. About 190 files nothing imports. Remove components first; pages wait for James.
7. 19 older pull requests need a decision.
8. `@vercel/og` 1.x clears the last package warning; it is a major version, so test it alone.
