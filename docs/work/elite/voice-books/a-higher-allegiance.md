# A Higher Allegiance: the spoken-voice pass on the book

James, 2026-11-25: "i also want you to go through all the book, pdfs, and downloadable content to make it sound human and like me". And, the same day, on whether a book keeps its fragments: "use full paragraphs in the books too". This is the second book, A Higher Allegiance (id `when-god-bless-america`), edited in `content/books-src/when-god-bless-america/` on branch elite/voice. Governing standards: `docs/VOICE-JAMES-BELL.md`, his manuscript instructions (the lightest possible editorial touch), then `CLAUDE.md`. The original EPUB and PDF are untouched in `content/held-downloads/originals/`. The first book's record is `blind-spots.md`, beside this file; the method is the same.

## Method

This book's profile is the reverse of Blind Spots: few long dashes (about 1 per 1,000 words of his prose) but the most runs of very short sentences of any of his books, and many one-line paragraphs set in a row. So the work here was the fragment stacks. Each chapter was read whole. Edits are exact old/new pairs, each required to match once in the chapter's file, applied to the original text every time (`git diff b25ce6a7 -- content/books-src/when-god-bless-america/` shows every change). One commit per chapter. After the edits the changed sentences were read again in place.

What an edit may be: a stack of fragments joined into a sentence with his own words and the fewest joining words ("and", "but", a comma, a colon before a real list); a run of one-line paragraphs joined into one paragraph (no sentence moved out of order); a dash recast; a stock turn or filler intensifier removed; a word on CLAUDE.md's Forbidden Language list replaced with the plain word the sentence means. Nothing else: no sentence, fact, example or opinion was added, and none was taken out. A short sentence stays where it is a real verdict or hinge.

**Right and left.** This is the book on Christian nationalism, and CLAUDE.md's rule holds: the right and the left are measured with the same instrument. Where the book criticizes both in a pair, both halves took the same change or none. Where it states his position on a contested question, the sentence took nothing beyond punctuation.

Three scripts, kept outside the repo in `/home/user/vs2/` (`apply.py`, `factdiff.py`, `tells.py`):

- **Fact diff** (original chapter file against edited). Every block that is not his running prose must be identical and in the same order: the title, the headings, the pull quote, every block quotation, and the whole end matter of each chapter (Key Takeaways, Reflection Questions, Practices, Sources & Notes), which the source holds as block quotations. The number of paragraphs may fall (a join) but not rise. Inside his prose it extracts every double-quoted string (a full stop or comma just inside the closing mark is set aside, so that a quoted phrase can sit in a list), every single-quoted string, every Scripture reference, every four-digit year, every number in digits, every number word, and every proper name by count. It fails if any count differs. It also counts hedge words (probably, perhaps, may, might, could, some, many, most, often, sometimes, almost, largely, seems, whether and the rest) and fails if any falls or rises. Length may not move more than 5 percent. Where the name counter mistook an ordinary sentence-opening word for a name, the word is listed in that chapter's entry.
- **Tell counter** (his prose only, quotations blanked): em-dashes; "not X but Y"; "Not X. Y."; triplets; runs of three fragments; anaphora runs (three sentences opening on the same word); stock turns; filler intensifiers; a question answered at once; a colon before a reveal; a paragraph closing on eight words or fewer; a paragraph of fifteen words or fewer; any word on the Forbidden Language list. It is a heuristic. Joining three fragments into one sentence often makes a triplet or a "not X but Y" by the counter's lights, so those two counts rise where the stacks fall; read the totals as direction.
- **The build's `--verify`** proves the PDF and EPUB carry the source folder's text word for word (`docs/work/elite/bookshelf.md`, section 8).

## Totals

| Chapter | Words before | after | change | Em-dashes before (per 1,000) | after | Tells before (per 1,000) | after | Edits | Fact diff |
|---|---|---|---|---|---|---|---|---|---|
| Introduction: Not Persecuted—Seduced | 1,758 | 1,734 | -1.4% | 3 (1.7) | 0 (0.0) | 89 (50.6) | 52 (30.0) | 25 | PASS |
| Chapter 1: Zanah | 3,729 | 3,719 | -0.3% | 1 (0.3) | 0 (0.0) | 136 (36.5) | 75 (20.2) | 36 | PASS |
| Chapter 2: Chariots Aren't Evil—But They Aren't Ultimate | 4,249 | 4,208 | -1.0% | 3 (0.7) | 0 (0.0) | 123 (28.9) | 91 (21.6) | 42 | PASS |
| Chapter 3: The Messiah You Want vs. the Messiah You Need | 4,105 | 4,090 | -0.4% | 3 (0.7) | 0 (0.0) | 155 (37.8) | 103 (25.2) | 46 | PASS |
| Chapter 4: "Jesus Is Lord" | 4,674 | 4,661 | -0.3% | 2 (0.4) | 0 (0.0) | 125 (26.7) | 88 (18.9) | 31 | PASS |
| Chapter 5: Civil Religion | 4,670 | 4,673 | +0.1% | 2 (0.4) | 0 (0.0) | 117 (25.1) | 94 (20.1) | 27 | PASS |
| Chapter 6: How Christian Nationalism Quietly Rewrites Doctrine | 5,114 | 5,109 | -0.1% | 1 (0.2) | 0 (0.0) | 111 (21.7) | 84 (16.4) | 21 | PASS |
| Chapter 7: Constantine's Bargain | 3,975 | 3,964 | -0.3% | 2 (0.5) | 1 (0.3) | 106 (26.7) | 79 (19.9) | 36 | PASS |
| Chapter 8: Germany's Warning | 3,680 | 3,678 | -0.1% | 0 (0.0) | 0 (0.0) | 91 (24.7) | 72 (19.6) | 18 | PASS |
| Chapter 9: The Generational Cost | 4,364 | 4,342 | -0.5% | 1 (0.2) | 0 (0.0) | 118 (27.0) | 92 (21.2) | 21 | PASS |
| Chapter 10: Cross and Sword | 4,928 | 4,875 | -1.1% | 2 (0.4) | 0 (0.0) | 163 (33.1) | 122 (25.0) | 41 | PASS |
| **All 11** | 45,246 | 45,053 | -0.4% | 20 (0.4) | 1 (0.0) | 1334 (29.5) | 952 (21.1) | 344 | |

## Introduction: Not Persecuted—Seduced (`sec01.xhtml`)

Words 1,758 to 1,734. Em-dashes in his prose 3 to 0 (1.7 to 0.0 per 1,000 words). Tells 89 to 52 (50.6 to 30.0 per 1,000). Mean sentence 9.8 words to 12.3; sentences of eight words or fewer 57.9% to 43.6%; of five or fewer 33.7% to 19.3%. 25 edits; paragraphs 58 to 41. Paragraphs of fifteen words or fewer 14 to 3; runs of three fragments 6 to 0.

By kind (before to after): emdash 3 to 0, not_but 4 to 6, NotX.Y 4 to 3, isnt_its 1 to 1, triplet 9 to 14, frag3 6 to 0, anaphora 14 to 3, intens 9 to 8, colon_reveal 0 to 2, short_close 25 to 12, one_line_para 14 to 3.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 11 quoted strings, 1 Scripture references, 0 years, 0 numbers in digits, 17 number words, proper names by count, and 17 hedge words (after: 17) compared.

Five pairs:

1. Before: It forces a choice. It strips away ambiguity. It makes the church decide whether Jesus is worth losing everything for. Seduction does the opposite. Seduction confuses allegiance. Seduction tells you that you can keep Jesus and keep power, keep worship and keep control, keep the cross and keep the sword.
   After: It forces a choice, strips away ambiguity, and makes the church decide whether Jesus is worth losing everything for. Seduction does the opposite: it confuses allegiance. It tells you that you can keep Jesus and keep power, keep worship and keep control, keep the cross and keep the sword.
2. Before: They simply stopped believing He was enough. They kept Yahweh, but added chariots. They kept worship, but trusted Egypt. They kept the temple, but relied on treaties. That was the betrayal. Not rejection. Relocated trust.
   After: They simply stopped believing He was enough. They kept Yahweh but added chariots, kept worship but trusted Egypt, kept the temple but relied on treaties. That was the betrayal: not rejection but relocated trust.
3. Before: Fear does not patiently reason its way to conclusions. Fear does not wait for careful theological reflection.
   After: It does not patiently reason its way to conclusions or wait for careful theological reflection.
4. Before: It felt patriotic. It felt responsible. It felt necessary. And that is precisely what made it so dangerous.
   After: It felt patriotic, responsible, necessary. And that is what made it so dangerous.
5. Before: If your honest answer involves courts, legislatures, cultural influence, or political victory more than prayer, holiness, sacrificial love, and courageous witness, then this book is for you. Not because you are a bad person. But because you may have been seduced.
   After: If your honest answer involves courts, legislatures, cultural influence, or political victory more than prayer, holiness, sacrificial love, and courageous witness, then this book is for you, not because you are a bad person but because you may have been seduced.

Left alone, and why. "American Christianity is not being persecuted. It is being seduced." is the book's thesis and keeps its own paragraph. "Ten years ago we disagreed. Now we despise.", "They wanted a sword. He brought a towel." and "We distort Christ." are verdicts. "I am not writing as a political commentator. I am writing as a pastor." and the two sentences after it are his own account of himself and were not touched. Three stray dash-and-comma pairs ("That Hebrew word—zanah, is not polite.") were set with commas. One "precisely" went.


## Chapter 1: Zanah (`sec02.xhtml`)

Words 3,729 to 3,719. Em-dashes in his prose 1 to 0 (0.3 to 0.0 per 1,000 words). Tells 136 to 75 (36.5 to 20.2 per 1,000). Mean sentence 12.4 words to 15.7; sentences of eight words or fewer 46.0% to 29.3%; of five or fewer 28.8% to 15.1%. 36 edits; paragraphs 97 to 71. Paragraphs of fifteen words or fewer 28 to 10; runs of three fragments 13 to 2.

By kind (before to after): emdash 1 to 0, not_but 10 to 14, NotX.Y 22 to 4, triplet 10 to 14, frag3 13 to 2, anaphora 28 to 15, stock 2 to 2, intens 2 to 2, colon_reveal 2 to 1, short_close 17 to 11, one_line_para 28 to 10, forbidden 1 to 0.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 45 quoted strings, 19 Scripture references, 0 years, 5 numbers in digits, 24 number words, proper names by count, and 40 hedge words (after: 40) compared.

Five pairs:

1. Before: marriage. Not contract law. Not military desertion. Not commercial fraud. Marriage.
   After: marriage. Not contract law, not military desertion, not commercial fraud, but marriage.
2. Before: So they added. They added alliances with Egypt. They added treaties with Assyria. They added the military resources of foreign nations.
   After: So they added: alliances with Egypt, treaties with Assyria, the military resources of foreign nations.
3. Before: you do not throw God away. You simply add insurance. You do not deny the covenant. You supplement it. You do not leave the marriage. You bring someone else into the bed and tell yourself it is for the good of the family. And God's response is not indifference. It is not theological detachment.
   After: you do not throw God away; you simply add insurance. You do not deny the covenant; you supplement it. You do not leave the marriage; you bring someone else into the bed and tell yourself it is for the good of the family. And God's response is not indifference or theological detachment.
4. Before: God remembers the early days, when Israel trusted Him in the desert with nothing. No armies. No treaties. No chariots. No backup plan. Just manna falling from the sky each morning and a pillar of cloud leading through the wilderness.
   After: God remembers the early days, when Israel trusted Him in the desert with nothing: no armies, no treaties, no chariots, no backup plan, just manna falling from the sky each morning and a pillar of cloud leading through the wilderness.
5. Before: Because the God of Hosea is waiting. Not with folded arms and a lecture. With open arms and a feast. And the road home is shorter than you think.
   After: Because the God of Hosea is waiting, not with folded arms and a lecture but with open arms and a feast. And the road home is shorter than you think.

Left alone, and why. "The vows are still spoken. The heart has moved.", "But zanah is not atheism.", "Israel has not divorced Yahweh. Israel has brought another partner into the covenant bed and called it "strategy."", "It looks like Jesus plus the strongman.", "He asks them to come home." and "Name it. Confess it. And return." are verdicts on their own lines. The six diagnostic markers were not touched except for one word: the double standard ("When your side's leader lies, it is "strategy." When the other side's leader lies, it is "corruption."") is already measured the same both ways and stays word for word. The exegesis of Hosea 14 keeps its quoted phrases and their order ("Not "I will punish their apostasy." ... Heal."). The five "that is evidence" sentences were five paragraphs and are now one; no word changed. Forbidden list: "political leverage" is now "political influence".


## Chapter 2: Chariots Aren't Evil—But They Aren't Ultimate (`sec03.xhtml`)

Words 4,249 to 4,208. Em-dashes in his prose 3 to 0 (0.7 to 0.0 per 1,000 words). Tells 123 to 91 (28.9 to 21.6 per 1,000). Mean sentence 12.7 words to 15.3; sentences of eight words or fewer 41.5% to 30.6%; of five or fewer 21.8% to 11.2%. 42 edits; paragraphs 101 to 81. Paragraphs of fifteen words or fewer 17 to 7; runs of three fragments 6 to 0.

By kind (before to after): emdash 3 to 0, not_but 5 to 8, not_just 1 to 1, NotX.Y 9 to 5, isnt_its 1 to 1, triplet 18 to 21, frag3 6 to 0, anaphora 26 to 15, stock 3 to 3, intens 8 to 6, q_answered 8 to 7, colon_reveal 1 to 1, short_close 17 to 16, one_line_para 17 to 7.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 20 quoted strings, 8 Scripture references, 0 years, 2 numbers in digits, 21 number words, proper names by count, and 52 hedge words (after: 52) compared. A name that was the repeated subject of a stack and is now said once, by count before and after: Egypt 9 to 7.

Five pairs:

1. Before: Chariots can be used. Horses can be ridden. Military resources can be deployed. Political structures can be engaged.
   After: Chariots can be used, horses ridden, military resources deployed, political structures engaged.
2. Before: But the people who trusted in the name of the Lord? They stand. Not because they were passive. Not because they did nothing. But because their standing was never dependent on the chariot in the first place.
   After: But the people who trusted in the name of the Lord stand, not because they were passive or did nothing, but because their standing was never dependent on the chariot in the first place.
3. Before: The problem is not that Egypt exists. The problem is not that military alliances are available. The problem is the direction of the gaze. The posture of the heart. The location of trust.
   After: The problem is not that Egypt exists or that military alliances are available. The problem is the direction of the gaze, the posture of the heart, the location of trust.
4. Before: The king they are demanding will take. Their sons. Their daughters. Their land. Their wealth. Their freedom. The protector will become the predator. The savior will become the enslaver.
   After: The king they are demanding will take: their sons, their daughters, their land, their wealth, their freedom. The protector will become the predator, and the savior will become the enslaver.
5. Before: They engaged politics without worshiping it. They used the chariot without trusting it. They participated in civic life without making civic life ultimate. They held political convictions with deep seriousness and loose hands. They cared about outcomes without being defined by them.
   After: They engaged politics without worshiping it and used the chariot without trusting it. They participated in civic life without making civic life ultimate, held political convictions with deep seriousness and loose hands, and cared about outcomes without being defined by them.

Left alone, and why. "Every idol begins as a gift.", "And God condemns it.", "We have forgotten our Exodus. And we are running back to Egypt." and "Trust Him. And hold the chariot loosely." are verdicts on their own lines. His answer to "Are you saying Christians shouldn't be involved?" is his position and took paragraph joins only. The concession that some fears are legitimate ("Moral decline is real. Cultural hostility to Christianity is real. Legal threats to religious liberty are real. ...") is a fair statement of what the reader he is correcting sees, and stays in its four sentences. The six diagnostic questions were not touched. The six "It looks like ..." sentences were six paragraphs and are one; no word changed. "Precisely" went twice.


## Chapter 3: The Messiah You Want vs. the Messiah You Need (`sec04.xhtml`)

Words 4,105 to 4,090. Em-dashes in his prose 3 to 0 (0.7 to 0.0 per 1,000 words). Tells 155 to 103 (37.8 to 25.2 per 1,000). Mean sentence 11.5 words to 14.9; sentences of eight words or fewer 49.3% to 33.6%; of five or fewer 29.2% to 15.5%. 46 edits; paragraphs 110 to 79. Paragraphs of fifteen words or fewer 27 to 9; runs of three fragments 9 to 2.

By kind (before to after): emdash 3 to 0, not_but 7 to 14, NotX.Y 18 to 3, isnt_its 0 to 1, triplet 18 to 24, frag3 9 to 2, anaphora 33 to 22, stock 4 to 3, intens 5 to 4, q_answered 1 to 1, colon_reveal 3 to 3, short_close 26 to 17, one_line_para 27 to 9, forbidden 1 to 0.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 26 quoted strings, 22 Scripture references, 0 years, 14 numbers in digits, 40 number words, proper names by count, and 38 hedge words (after: 38) compared.

Five pairs:

1. Before: When Jesus arrived, He was not what they expected. He did not raise an army. He did not storm Herod's palace. He did not negotiate with Rome. He did not organize a political movement. Instead, He washed feet. He touched lepers. He ate with tax collectors and prostitutes. He welcomed children. He confronted the religious establishment. He wept over Jerusalem. He told parables about seeds and soil instead of strategy and siege warfare.
   After: When Jesus arrived, He was not what they expected. He did not raise an army, storm Herod's palace, negotiate with Rome, or organize a political movement. Instead, He washed feet and touched lepers. He ate with tax collectors and prostitutes and welcomed children. He confronted the religious establishment, wept over Jerusalem, and told parables about seeds and soil instead of strategy and siege warfare.
2. Before: Suffer. Be rejected. Be killed. Rise again. That is the messianic program. That is the plan. Not political conquest. Not military victory. Not cultural dominance. Suffering, rejection, death, and resurrection.
   After: Suffer, be rejected, be killed, rise again: that is the messianic program. That is the plan, not political conquest or military victory or cultural dominance, but suffering, rejection, death, and resurrection.
3. Before: Jesus calls Peter "Satan." Not an enemy. A disciple. Not someone who denies Christ. Someone who confesses Christ, and then tries to edit the kind of Christ he is willing to follow.
   After: Jesus calls Peter "Satan": not an enemy but a disciple, not someone who denies Christ but someone who confesses Christ, and then tries to edit the kind of Christ he is willing to follow.
4. Before: a non-anxious presence. Not indifferent to the crises around us. Not naive about the real threats and real suffering in our culture. But refusing to let anxiety set the agenda. Refusing to let fear rewrite our theology. Refusing to let the temperature of the political moment determine the posture of the people of God.
   After: a non-anxious presence, not indifferent to the crises around us or naive about the real threats and real suffering in our culture, but refusing to let anxiety set the agenda, refusing to let fear rewrite our theology, refusing to let the temperature of the political moment determine the posture of the people of God.
5. Before: That is the messiah the crowd wanted. That is the messiah Peter demanded. That is the messiah Satan offered in the wilderness.
   After: That is the messiah the crowd wanted, the messiah Peter demanded, the messiah Satan offered in the wilderness.

Left alone, and why. "Jesus ran from the crown.", "And Jesus said no.", "The crowd is celebrating. Jesus is weeping.", "Peter is not rejecting Jesus. He is editing Jesus." and "They chose the strongman over the servant. And they have not stopped choosing." are verdicts. The tempter's speech ("All the kingdoms. All the power. ... Skip all of that. Take the shortcut.") is speech and keeps its beat; so do the crowd's and Peter's thoughts. The paired contrasts of Palm Sunday ("They think He is coming to conquer. He knows He is coming to die.") are the passage's hinge. The answer to "What about justice?" is his position: paragraph joins and semicolons only. The four "anxious church / non-anxious church" pairs and the three "first messiah / second" pairs were one-line paragraphs and are now a paragraph each, word for word. The stock turn "Let that sink in." was taken out ("Let the audacity of this sink in." stays: it says what should sink in). Forbidden list: "the most transformative thing a leader can do" is now "the most powerful thing". One "precisely" went.


## Chapter 4: "Jesus Is Lord" (`sec05.xhtml`)

Words 4,674 to 4,661. Em-dashes in his prose 2 to 0 (0.4 to 0.0 per 1,000 words). Tells 125 to 88 (26.7 to 18.9 per 1,000). Mean sentence 13.6 words to 16.3; sentences of eight words or fewer 33.7% to 25.1%; of five or fewer 19.6% to 13.1%. 31 edits; paragraphs 87 to 80. Paragraphs of fifteen words or fewer 8 to 5; runs of three fragments 6 to 1.

By kind (before to after): emdash 2 to 0, not_but 13 to 14, not_just 1 to 1, NotX.Y 13 to 1, triplet 25 to 29, frag3 6 to 1, anaphora 27 to 11, stock 1 to 1, intens 9 to 9, colon_reveal 2 to 2, short_close 17 to 14, one_line_para 8 to 5, forbidden 1 to 0.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 53 quoted strings, 22 Scripture references, 0 years, 5 numbers in digits, 32 number words, proper names by count, and 52 hedge words (after: 52) compared.

Five pairs:

1. Before: We say it in worship songs. We print it on coffee mugs. We embroider it on throw pillows. We post it on social media with sunset backgrounds and curated fonts.
   After: We say it in worship songs, print it on coffee mugs, embroider it on throw pillows, and post it on social media with sunset backgrounds and curated fonts.
2. Before: They understood the gospel perfectly. Better, in fact, than many modern Christians do. The accusation is that the early Christians are proclaiming a rival king. Not a rival spiritual guru. Not a rival moral teacher. Not a rival source of personal peace and inner fulfillment. A rival king, one whose authority supersedes Caesar's, whose kingdom renders the Roman Empire penultimate, whose decrees override the decrees of the most powerful government on earth.
   After: They understood the gospel perfectly, better, in fact, than many modern Christians do. The accusation is that the early Christians are proclaiming a rival king: not a rival spiritual guru, not a rival moral teacher, not a rival source of personal peace and inner fulfillment, but a rival king, one whose authority supersedes Caesar's, whose kingdom renders the Roman Empire penultimate, whose decrees override the decrees of the most powerful government on earth.
3. Before: They were not forming a political party. They were not running candidates. They were not lobbying for legislative influence. They were not building a voting bloc. They were not making alliances with sympathetic Roman officials in exchange for protection and cultural power. They were worshiping. They were sharing meals. They were caring for the poor. They were telling the truth about who was actually in charge.
   After: They were not forming a political party, running candidates, lobbying for legislative influence, or building a voting bloc. They were not making alliances with sympathetic Roman officials in exchange for protection and cultural power. They were worshiping, sharing meals, caring for the poor, and telling the truth about who was actually in charge.
4. Before: Because if Jesus is truly Lord, then nothing else can be. Not America. Not a party. Not a candidate. Not a movement. Not an ideology. And if nothing else can be Lord, then you are free. Free from the tyranny of political tribalism. Free from the fear that the wrong election will undo the Kingdom of God. Free from the desperate need to control the levers of power in order to feel safe.
   After: Because if Jesus is truly Lord, then nothing else can be: not America, not a party, not a candidate, not a movement, not an ideology. And if nothing else can be Lord, then you are free: free from the tyranny of political tribalism, free from the fear that the wrong election will undo the Kingdom of God, free from the desperate need to control the levers of power in order to feel safe.
5. Before: He has already conquered. He has already been exalted. He has already been given the name above every name.
   After: He has already conquered, already been exalted, already been given the name above every name.

Left alone, and why. The paired contrasts in the Philippians section ("Rome said greatness comes through power. Paul says greatness comes through service." and the five after it) are the argument's form and stay as pairs. "Every knee will bow. Every tongue will confess. Jesus Christ is Lord." is the hymn's own cadence. "And everything changed.", "The domestication is complete. And it is killing us.", "He won by losing. He reigned by serving." and the last three sentences are verdicts. The test he sets both ways ("If "Jesus is Lord" does not challenge your politics, it is not functioning. If it only challenges the other side's politics, it is being weaponized, not confessed.") is word for word. The history of the Reformers ("Luther depended on German princes ...") is three statements of fact, left as three. Forbidden list: "did not leverage it for power" is now "did not exploit it for power".


## Chapter 5: Civil Religion (`sec06.xhtml`)

Words 4,670 to 4,673. Em-dashes in his prose 2 to 0 (0.4 to 0.0 per 1,000 words). Tells 117 to 94 (25.1 to 20.1 per 1,000). Mean sentence 15.0 words to 18.1; sentences of eight words or fewer 36.5% to 25.0%; of five or fewer 19.4% to 14.3%. 27 edits; paragraphs 85 to 77. Paragraphs of fifteen words or fewer 12 to 6; runs of three fragments 0 to 0.

By kind (before to after): emdash 2 to 0, not_but 7 to 9, not_just 3 to 3, NotX.Y 15 to 8, isnt_its 2 to 2, triplet 25 to 28, anaphora 22 to 14, stock 1 to 1, intens 12 to 11, colon_reveal 4 to 3, short_close 12 to 9, one_line_para 12 to 6.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 36 quoted strings, 10 Scripture references, 1 years, 2 numbers in digits, 26 number words, proper names by count, and 34 hedge words (after: 34) compared.

Five pairs:

1. Before: Sojourners and exiles. Not citizens in the ultimate sense. Not people who are at home in any earthly nation. Residents, yes. Participants, yes. Tax-payers and neighbor-lovers and civic contributors, yes. But not people whose deepest identity is national. Not people whose ultimate allegiance is patriotic. Sojourners, people who live in a place without belonging to it ultimately. Exiles, people who know that their true citizenship is elsewhere.
   After: Sojourners and exiles: not citizens in the ultimate sense, not people who are at home in any earthly nation. Residents, yes; participants, yes; tax-payers and neighbor-lovers and civic contributors, yes; but not people whose deepest identity is national, not people whose ultimate allegiance is patriotic. Sojourners are people who live in a place without belonging to it ultimately; exiles are people who know that their true citizenship is elsewhere.
2. Before: Every other citizenship—American, Roman, British, Chinese, is secondary. Temporary. Penultimate.
   After: Every other citizenship (American, Roman, British, Chinese) is secondary, temporary, penultimate.
3. Before: Dissent becomes heresy. Prophetic critique becomes betrayal. And the tradition of the prophets, who loved Israel enough to tell it the truth, is silenced in the name of a loyalty that God Himself never demanded.
   After: Dissent becomes heresy, prophetic critique becomes betrayal, and the tradition of the prophets, who loved Israel enough to tell it the truth, is silenced in the name of a loyalty that God Himself never demanded.
4. Before: A kingdom that cannot be shaken. Not a nation that cannot be shaken, nations shake all the time. Not an empire that cannot fall, empires fall regularly. A kingdom—God's Kingdom, that is founded on something no political earthquake can touch. That is the invitation. Not to stop caring about America. Not to abandon civic responsibility. Not to retreat into apolitical passivity. But to stop treating the American project as though it were the Kingdom of God. To stop wrapping the cross in the flag. To stop borrowing sacred language for national purposes. And to trust that the God who has sustained His church through the fall of Rome, the splintering of Christendom, the rise and fall of empires, and the upheaval of every civilization in history is more than capable of sustaining it through whatever happens to the United States of America. The church does not need a nation to survive. The church needs a King. And it already has one.
   After: A kingdom that cannot be shaken: not a nation that cannot be shaken (nations shake all the time), not an empire that cannot fall (empires fall regularly), but a kingdom, God's Kingdom, that is founded on something no political earthquake can touch. That is the invitation: not to stop caring about America, not to abandon civic responsibility, not to retreat into apolitical passivity, but to stop treating the American project as though it were the Kingdom of God, to stop wrapping the cross in the flag, to stop borrowing sacred language for national purposes, and to trust that the God who has sustained His church through the fall of Rome, the splintering of Christendom, the rise and fall of empires, and the upheaval of every civilization in history is more than capable of sustaining it through whatever happens to the United States of America. The church does not need a nation to survive. The church needs a King. And it already has one.
5. Before: A kingdom that cannot be shaken. Not a nation that cannot be shaken, nations shake all the time. Not an empire that cannot fall, empires fall regularly. A kingdom—God's Kingdom, that is founded on something no political earthquake can touch. That is the invitation. Not to stop caring about America. Not to abandon civic responsibility. Not to retreat into apolitical passivity. But to stop treating the American project as though it were the Kingdom of God. To stop wrapping the cross in the flag. To stop borrowing sacred language for national purposes. And to trust that the God who has sustained His church through the fall of Rome, the splintering of Christendom, the rise and fall of empires, and the upheaval of every civilization in history is more than capable of sustaining it through whatever happens to the United States of America. The church does not need a nation to survive. The church needs a King. And it already has one.
   After: A kingdom that cannot be shaken: not a nation that cannot be shaken (nations shake all the time), not an empire that cannot fall (empires fall regularly), but a kingdom, God's Kingdom, that is founded on something no political earthquake can touch. That is the invitation: not to stop caring about America, not to abandon civic responsibility, not to retreat into apolitical passivity, but to stop treating the American project as though it were the Kingdom of God, to stop wrapping the cross in the flag, to stop borrowing sacred language for national purposes, and to trust that the God who has sustained His church through the fall of Rome, the splintering of Christendom, the rise and fall of empires, and the upheaval of every civilization in history is more than capable of sustaining it through whatever happens to the United States of America. The church does not need a nation to survive. The church needs a King. And it already has one.

Left alone, and why. The five concessions ("It is not wrong to be grateful ... It is not wrong to love your country.") are the fair statement of what is good in patriotism and stay as five sentences. "That is not patriotism. That is theology.", "America is not Israel.", "This is not anti-American sentiment. It is basic Christian theology." and "It deserves honor. It does not deserve worship." are verdicts. His answer to "Wasn't America founded on Christian values?" ("yes, in part. And also: no, in part. And both parts matter.") gives both halves their weight and was not touched. The national-covenant idea is traced "through the abolitionist movement, through the civil rights era, through the religious right", left and right in one sentence, word for word. The four things civil religion teaches and the three pathologies took punctuation only. One "precisely" went.


## Chapter 6: How Christian Nationalism Quietly Rewrites Doctrine (`sec07.xhtml`)

Words 5,114 to 5,109. Em-dashes in his prose 1 to 0 (0.2 to 0.0 per 1,000 words). Tells 111 to 84 (21.7 to 16.4 per 1,000). Mean sentence 13.2 words to 15.7; sentences of eight words or fewer 41.9% to 32.6%; of five or fewer 25.8% to 17.3%. 21 edits; paragraphs 87 to 83. Paragraphs of fifteen words or fewer 7 to 2; runs of three fragments 6 to 0.

By kind (before to after): emdash 1 to 0, not_but 15 to 17, not_just 2 to 3, NotX.Y 10 to 3, triplet 14 to 15, frag3 6 to 0, anaphora 22 to 12, stock 1 to 1, intens 8 to 8, q_answered 6 to 6, colon_reveal 3 to 3, short_close 16 to 14, one_line_para 7 to 2.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 53 quoted strings, 24 Scripture references, 0 years, 19 numbers in digits, 33 number words, proper names by count, and 70 hedge words (after: 70) compared. Words the name counter misread, allowed: Supreme.

Five pairs:

1. Before: The emergency never ends. Because there is always another election. Always another threat. Always another crisis that demands total mobilization.
   After: The emergency never ends, because there is always another election, always another threat, always another crisis that demands total mobilization.
2. Before: The Reformers fought and died over the principle of solus Christus—Christ alone. Salvation is through Christ alone. Not Christ plus works. Not Christ plus the sacramental system. Not Christ plus human merit.
   After: The Reformers fought and died over the principle of solus Christus, Christ alone. Salvation is through Christ alone: not Christ plus works, not Christ plus the sacramental system, not Christ plus human merit.
3. Before: Not by openly arguing that character does not matter, almost no one would say that in plain language. But by creating a system of moral reasoning in which character becomes subordinate to outcomes. In which the question "Is this person honest, kind, just, and self-controlled?
   After: It does so not by openly arguing that character does not matter (almost no one would say that in plain language) but by creating a system of moral reasoning in which character becomes subordinate to outcomes, in which the question "Is this person honest, kind, just, and self-controlled?
4. Before: That is the corrective. Not merely that Christ is important, everyone in the church will affirm that. But that Christ is preeminent. First. Central. Supreme. Not one voice among many. Not one source of security among several. Not one factor in the equation alongside political power, cultural influence, and legislative strategy.
   After: That is the corrective: not merely that Christ is important (everyone in the church will affirm that), but that Christ is preeminent, first, central, supreme; not one voice among many, not one source of security among several, not one factor in the equation alongside political power, cultural influence, and legislative strategy.
5. Before: Prayer. Scripture. Sabbath. Fasting. Silence. Confession. Communion. These are the practices that anchor the church's identity in something deeper than the news cycle.
   After: Prayer, Scripture, Sabbath, fasting, silence, confession, communion: these are the practices that anchor the church's identity in something deeper than the news cycle.

Left alone, and why. This chapter is the most developed prose in the book and took the fewest edits. "Christian nationalism quietly rewrites this." keeps its own line in each of the four sections; "It feels like faithfulness.", "It is a political caucus that opens with a prayer.", "I do not doubt their sincerity. I question the formation." and "Christ alone." are verdicts. The double standard is stated both ways and stays word for word ("When our leader lies, it is strategy. When their leader lies, it is corruption. ..."), and so does the pair "Not Scripture as filtered through the priorities of Fox News or MSNBC." and the test set to both sides ("A church that reserves prophetic speech only for the other side has become a propaganda arm"). The fair statement of the people he is correcting ("They are sincere. They love Jesus. They are afraid.") and the concession after the five slogans ("Policies do matter. Laws do shape cultures.") were not touched. The five slogans were five paragraphs and are one. Allowed: "Supreme" (the fragment "Supreme." is now "supreme" inside a sentence; "Supreme Court" is untouched).


## Chapter 7: Constantine's Bargain (`sec08.xhtml`)

Words 3,975 to 3,964. Em-dashes in his prose 2 to 1 (0.5 to 0.3 per 1,000 words). Tells 106 to 79 (26.7 to 19.9 per 1,000). Mean sentence 13.1 words to 15.8; sentences of eight words or fewer 37.5% to 24.3%; of five or fewer 16.0% to 9.1%. 36 edits; paragraphs 92 to 76. Paragraphs of fifteen words or fewer 16 to 7; runs of three fragments 2 to 0.

By kind (before to after): emdash 2 to 1, not_but 8 to 11, not_just 2 to 2, NotX.Y 9 to 0, isnt_its 2 to 2, triplet 18 to 22, frag3 2 to 0, anaphora 18 to 9, stock 3 to 3, intens 14 to 14, colon_reveal 1 to 0, short_close 10 to 8, one_line_para 16 to 7, forbidden 1 to 0.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 19 quoted strings, 5 Scripture references, 0 years, 13 numbers in digits, 32 number words, proper names by count, and 47 hedge words (after: 47) compared.

Five pairs:

1. Before: He returned confiscated property to the churches. He exempted clergy from certain taxes and civic duties. He funded church construction.
   After: He returned confiscated property to the churches, exempted clergy from certain taxes and civic duties, and funded church construction.
2. Before: And when those two considerations conflict, as they inevitably will, the church that is tied to power will almost always choose survival over truth. Not because the leaders are wicked. Not because they have consciously chosen cowardice. But because the structural incentives of privilege push toward compliance.
   After: And when those two considerations conflict, as they inevitably will, the church that is tied to power will almost always choose survival over truth, not because the leaders are wicked, not because they have consciously chosen cowardice, but because the structural incentives of privilege push toward compliance.
3. Before: That is Constantine's bargain. Protection in exchange for compliance. Privilege in exchange for silence. A seat at the table in exchange for not disrupting the meal.
   After: That is Constantine's bargain: protection in exchange for compliance, privilege in exchange for silence, a seat at the table in exchange for not disrupting the meal.
4. Before: Israel demands a king. Not because they have rejected God intellectually. Not because they have embraced paganism. But because they are afraid. The Philistines are a real threat. Samuel's sons are corrupt. The nation feels vulnerable.
   After: Israel demands a king, not because they have rejected God intellectually, not because they have embraced paganism, but because they are afraid. The Philistines are a real threat, Samuel's sons are corrupt, and the nation feels vulnerable.
5. Before: What it had was the Holy Spirit. What it had was a community of believers whose love for one another was so visible, so radical, and so countercultural that the watching world could not explain it. What it had was a message so powerful that it turned the Roman Empire upside down, not through political maneuvering but through proclamation, service, and the willingness to suffer.
   After: What it had was the Holy Spirit. What it had was a community of believers whose love for one another was so visible, so radical, and so countercultural that the watching world could not explain it. What it had was a message so powerful that it turned the Roman Empire upside down, not through political maneuvering but through proclamation, service, and the willingness to suffer.

Left alone, and why. The chapter is careful to be fair to Constantine ("These were not small things. They were real blessings. And anyone who tells you that Constantine simply "ruined" Christianity in one stroke is offering lazy history and bad theology.") and to Christendom ("The claim that Christendom was simply a dark age of religious tyranny is historically illiterate."); both passages are word for word. "And then, almost overnight, the entire calculus changed.", "It was a posture.", "And then Constantine put the cross on his soldiers' shields.", "And the church panicked." and "It is a clarification." are hinges. The paired contrasts ("Rome said power flows from the top down. The cross said power flows from the bottom up.") stay as pairs. The history of Luther, Calvin and the Church of England took one semicolon. Forbidden list: "the legal and cultural landscape" is now "the legal and cultural order". One dash stays, before the translation of In hoc signo vinces.


## Chapter 8: Germany's Warning (`sec09.xhtml`)

Words 3,680 to 3,678. Em-dashes in his prose 0 to 0 (0.0 to 0.0 per 1,000 words). Tells 91 to 72 (24.7 to 19.6 per 1,000). Mean sentence 14.4 words to 16.3; sentences of eight words or fewer 35.8% to 28.1%; of five or fewer 15.9% to 11.5%. 18 edits; paragraphs 74 to 67. Paragraphs of fifteen words or fewer 8 to 5; runs of three fragments 1 to 0.

By kind (before to after): not_but 8 to 11, not_just 1 to 1, NotX.Y 14 to 4, isnt_its 1 to 1, triplet 17 to 19, frag3 1 to 0, anaphora 24 to 17, stock 4 to 4, intens 5 to 3, q_answered 0 to 1, colon_reveal 3 to 2, short_close 4 to 4, one_line_para 8 to 5, forbidden 1 to 0.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 25 quoted strings, 5 Scripture references, 4 years, 11 numbers in digits, 46 number words, proper names by count, and 47 hedge words (after: 47) compared.

Five pairs:

1. Before: And millions of German Christians accepted the offer. Not because they were uniquely evil. Not because they lacked sincere faith. But because they were afraid.
   After: And millions of German Christians accepted the offer, not because they were uniquely evil, not because they lacked sincere faith, but because they were afraid.
2. Before: The doctrine was quietly, systematically rewritten. Not all at once. Not through a single dramatic act of apostasy. But gradually, under the pressure of national crisis, through the slow accommodation of theology to political necessity, one compromise at a time. That is how it always happens. Not with a bang but with a thousand small concessions, each one feeling reasonable at the time.
   After: The doctrine was quietly, systematically rewritten, not all at once, not through a single dramatic act of apostasy, but gradually, under the pressure of national crisis, through the slow accommodation of theology to political necessity, one compromise at a time. That is how it always happens: not with a bang but with a thousand small concessions, each one feeling reasonable at the time.
3. Before: the church has one Lord. Not two. Not Christ and the Führer. Not the gospel and the national destiny. Not Scripture and the ideology of the state.
   After: the church has one Lord, not two: not Christ and the Führer, not the gospel and the national destiny, not Scripture and the ideology of the state.
4. Before: What is dangerous is when "lesser evil" becomes moral anesthesia, when it stops functioning as a sober acknowledgment of fallenness and starts functioning as a blanket excuse for tolerating whatever your preferred side does. When we stop calling evil "evil" because it is our side's evil. When we begin defending behavior we would condemn in our opponents. When we excuse corruption, cruelty, and dishonesty because the person committing them delivers the policy outcomes we want. When we find ourselves constructing elaborate justifications for conduct that, in any other context, we would recognize as disqualifying. At that point, we are not navigating moral complexity.
   After: What is dangerous is when "lesser evil" becomes moral anesthesia, when it stops functioning as a sober acknowledgment of fallenness and starts functioning as a blanket excuse for tolerating whatever your preferred side does: when we stop calling evil "evil" because it is our side's evil, when we begin defending behavior we would condemn in our opponents, when we excuse corruption, cruelty, and dishonesty because the person committing them delivers the policy outcomes we want, when we find ourselves constructing elaborate justifications for conduct that, in any other context, we would recognize as disqualifying. At that point, we are not working through moral complexity.
5. Before: And it is appearing now. Not in identical form. Not with identical consequences. But with the same underlying dynamic:
   After: And it is appearing now, not in identical form, not with identical consequences, but with the same underlying dynamic:

Left alone, and why. This is the chapter where a careless edit could do most harm, so it took the fewest changes of any chapter and none to a sentence that draws or limits the comparison. "No. I am not calling American Christians Nazis. ... That kind of rhetorical escalation is lazy, manipulative, and morally irresponsible, and it deserves to be rejected whenever it appears, from any direction." is word for word; so are "The lesson of Germany is not "you are Nazis." The lesson of Germany is "you are not immune."" and the caution that "History does not repeat itself in photocopy form." The fair statement of the German Christians' fear ("The fear was real. The threats were not imaginary. Moral decline was not a figment of conservative paranoia.") and of the lesser-of-two-evils case ("That reasoning is not wrong in itself.") stay in their own sentences. "One Lord. One Word. One source of ultimate authority." is Barmen's creed and the chapter's hinge. The five "It appeared in ..." sentences were left as five. Forbidden list: "we are not navigating moral complexity" is now "we are not working through moral complexity". "Precisely" went twice.


## Chapter 9: The Generational Cost (`sec10.xhtml`)

Words 4,364 to 4,342. Em-dashes in his prose 1 to 0 (0.2 to 0.0 per 1,000 words). Tells 118 to 92 (27.0 to 21.2 per 1,000). Mean sentence 14.0 words to 15.4; sentences of eight words or fewer 33.6% to 28.5%; of five or fewer 15.8% to 12.2%. 21 edits; paragraphs 91 to 81. Paragraphs of fifteen words or fewer 15 to 8; runs of three fragments 2 to 1.

By kind (before to after): emdash 1 to 0, not_but 8 to 9, not_just 1 to 1, NotX.Y 12 to 9, isnt_its 1 to 1, triplet 17 to 17, frag3 2 to 1, anaphora 36 to 26, stock 2 to 2, intens 4 to 4, colon_reveal 3 to 3, short_close 15 to 11, one_line_para 15 to 8, forbidden 1 to 0.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 44 quoted strings, 6 Scripture references, 0 years, 5 numbers in digits, 56 number words, proper names by count, and 54 hedge words (after: 54) compared. A sentence he wrote in quotation marks as someone's imagined words, changed only to replace a word on the Forbidden Language list (before, after): "Christians are navigating a complex world"; "Christians are finding their way through a complex world".

Five pairs:

1. Before: And they are drawing conclusions. Not first about politics. Not first about culture. Not first about which party is right or which candidate deserves their vote. About God.
   After: And they are drawing conclusions, not first about politics, not first about culture, not first about which party is right or which candidate deserves their vote, but about God.
2. Before: They described it as hypocritical. They described it as judgmental. They described it as politically entangled. They described it as more interested in power than in love.
   After: They described it as hypocritical, as judgmental, as politically entangled, as more interested in power than in love.
3. Before: Whitewashed tombs. Beautiful on the outside. Dead on the inside. Religious performance masking spiritual rot.
   After: Whitewashed tombs: beautiful on the outside, dead on the inside, religious performance masking spiritual rot.
4. Before: The solution is a church that looks like Jesus. A church that tells the truth even when it is costly. A church that loves its enemies even when it is ridiculed. A church that holds moral standards consistently even when it is inconvenient. A church that cares for the vulnerable even when there is no political reward. A church that repents publicly even when it is humiliating. A church that would rather lose every political battle than lose its integrity. A church that knows the difference between winning an election and winning a soul. That kind of church has always been the most powerful apologetic in the world. Not because it is perfect, no church is. But because it is honest about its imperfection, relentless in its pursuit of faithfulness, and visibly shaped by the Savior it proclaims.
   After: The solution is a church that looks like Jesus: a church that tells the truth even when it is costly, that loves its enemies even when it is ridiculed, that holds moral standards consistently even when it is inconvenient, that cares for the vulnerable even when there is no political reward, that repents publicly even when it is humiliating, a church that would rather lose every political battle than lose its integrity, a church that knows the difference between winning an election and winning a soul. That kind of church has always been the most powerful apologetic in the world, not because it is perfect (no church is), but because it is honest about its imperfection, relentless in its pursuit of faithfulness, and visibly shaped by the Savior it proclaims.
5. Before: That is a different problem. And it requires a different solution. The solution is not more information. The solution is not better programs.
   After: That is a different problem, and it requires a different solution. The solution is not more information or better programs.

Left alone, and why. "There is a generation watching.", "The word that came up again and again in the research was not "false." It was "inauthentic."", "Not revised. Not careful. Abandoned." and "They are looking for a real one." are verdicts. The conservative explanation for why the young leave is stated as its holders would state it, and the concession that follows ("There is partial truth in that explanation. The cultural pressures on young believers are real. ...") is word for word; so is "This is not a progressive critique." The four "When a church preaches ..." paragraphs and the paired "We are not giving people a reason for our hope. We are giving them a reason for our outrage." were left. The call for one standard is already measured both ways ("If dishonesty disqualifies an opponent, it must disqualify an ally. If cruelty is condemned in the other party, it must be condemned in ours."; "When the church's positions line up with the left on some issues and with the right on others") and was not touched. Forbidden list: "navigating" twice, now "finding their way through" (inside a sentence he puts in quotation marks as the watching world's imagined reading) and "working through".


## Chapter 10: Cross and Sword (`sec11.xhtml`)

Words 4,928 to 4,875. Em-dashes in his prose 2 to 0 (0.4 to 0.0 per 1,000 words). Tells 163 to 122 (33.1 to 25.0 per 1,000). Mean sentence 12.8 words to 14.9; sentences of eight words or fewer 44.2% to 33.4%; of five or fewer 28.7% to 18.9%. 41 edits; paragraphs 103 to 90. Paragraphs of fifteen words or fewer 22 to 14; runs of three fragments 11 to 5.

By kind (before to after): emdash 2 to 0, not_but 9 to 13, NotX.Y 16 to 2, triplet 26 to 32, frag3 11 to 5, anaphora 43 to 30, stock 2 to 2, intens 2 to 1, colon_reveal 5 to 5, short_close 22 to 18, one_line_para 22 to 14, forbidden 3 to 0.

Fact diff: **PASS**. Fixed blocks (headings, pull quote, block quotes, and the end matter: Key Takeaways, Reflection Questions, Practices, Sources & Notes) identical; 18 quoted strings, 20 Scripture references, 0 years, 9 numbers in digits, 41 number words, proper names by count, and 45 hedge words (after: 45) compared.

Five pairs:

1. Before: That is how God conquers. Not by exercising superior force. Not by out-coercing the coercers. Not by assembling a more powerful army or winning a more decisive election.
   After: That is how God conquers: not by exercising superior force, not by out-coercing the coercers, not by assembling a more powerful army or winning a more decisive election.
2. Before: Power, in the world's estimation, looks like Rome. It looks like chariots. It looks like a congressional majority. It looks like cultural dominance and the ability to enforce your will on those who resist.
   After: Power, in the world's estimation, looks like Rome, like chariots, like a congressional majority, like cultural dominance and the ability to enforce your will on those who resist.
3. Before: Not one of them is a sword. The blood of the Lamb. The word of their testimony. The willingness to die. The saints in Revelation do not conquer the dragon by organizing a more effective political coalition. They do not conquer by electing a sympathetic emperor. They do not conquer by accumulating enough cultural capital to marginalize their opponents. They conquer by holding fast to their confession—"Jesus is Lord", even when that confession costs them everything. Their political action is worship. Their resistance is faithfulness. Their revolution is the refusal to say "Caesar is Lord" even when the alternative is death.
   After: Not one of them is a sword: the blood of the Lamb, the word of their testimony, the willingness to die. The saints in Revelation do not conquer the dragon by organizing a more effective political coalition, by electing a sympathetic emperor, or by accumulating enough cultural capital to marginalize their opponents. They conquer by holding fast to their confession, "Jesus is Lord", even when that confession costs them everything. Their political action is worship, their resistance is faithfulness, and their revolution is the refusal to say "Caesar is Lord" even when the alternative is death.
4. Before: He meets you in your mess. He heals what is broken. He loves you back to life. That is the God we return to. Not a policy platform. Not a cultural vision. Not a political messiah. The crucified and risen Christ, who has already defeated every power that has ever claimed ultimacy, including the ones you are tempted to trust right now.
   After: He meets you in your mess, heals what is broken, and loves you back to life. That is the God we return to: not a policy platform, not a cultural vision, not a political messiah, but the crucified and risen Christ, who has already defeated every power that has ever claimed ultimacy, including the ones you are tempted to trust right now.
5. Before: They do not fill arenas. They do not trend on social media. They do not produce the rush of adrenaline that comes from political victory. But they raise the dead.
   After: They do not fill arenas or trend on social media. They do not produce the rush of adrenaline that comes from political victory. But they raise the dead.

Left alone, and why. The reading of Romans 13 names two opposite abuses ("On one side, it is flattened into an unconditional command ... On the other side, it is dismissed as situational advice ...") and gives each one sentence; that paragraph was not touched, and neither was his own statement that "The state bears the sword. That is its vocation. And within its proper limits, that vocation is legitimate." The eight state-and-church contrasts ("The state uses the sword. The church uses the word. ...") are the chapter's spine and stay as pairs. "John hears "Lion." He sees "Lamb."", "The Lion is the Lamb.", "They worship.", "Three weapons.", "Repent from trusting. Not from voting.", "So put down the sword. Pick up the cross. And trust the Lamb." and the last line are verdicts. The objection "This sounds like surrender" is stated in the objector's own short sentences and the concession to it ("Real evil exists. Real injustice exists.") is word for word. Truth "with consistency to both left and right" and "to both parties, both movements, both sides" are unchanged. The six "The church's future is preserved by ..." sentences were six paragraphs and are one. Forbidden list in the prose: "political leverage" is now "political influence", "without leveraging that service" is "without using that service", "most transformative" is "most life-changing". One "precisely" went.

## The whole book

Eleven chapter files were edited (the introduction and ten chapters; the book has no part pages or appendices). In his running prose: 45,246 words before, 45,053 after (-0.4%); 985 paragraphs before, 826 after; paragraphs of fifteen words or fewer 174 before, 76 after, none of them now next to another; runs of three fragments 62 before, 11 after; anaphora runs 293 to 174; em-dashes 20 to 1. 344 edits. The fact diff passed on all eleven.

**What the edits were.** Nearly all of them join a stack of fragments into a sentence with his own words ("Not rejection. Relocated trust." to "not rejection but relocated trust") or join a run of one-line paragraphs into one paragraph. The words lost are almost all repeated sentence-openers ("They were not ... They were not ..."). "Precisely" went 8 times of 22. Nineteen stray dashes went, most of them half of a pair whose other half had already been set as a comma ("That Hebrew word—zanah, is not polite."). Joining words added: "and", "but", "or"; and, where a fragment had no verb to hang on, "It was" once, "It does so" once, "There would be" once, and "are" three times.

**Why some counts rise.** The tell counter's "not X but Y" and triplet counts go up in most chapters. That is the stacks turning into sentences: "Not atheism. Not apostasy. But a quiet relocation" was three fragments and is now one "not X, not Y, but Z" sentence. The two-step is how this book argues (zanah is not atheism but supplementation), and it was left wherever it is a definition, a verdict or his position.

**Right and left.** No edit touched one half of a pair without the other. The pairs were left word for word: the double standard ("When your side's leader lies, it is "strategy." When the other side's leader lies, it is "corruption.""), "Fox News or MSNBC", "to both political parties, to both sides of every cultural divide", "with the left on some issues and with the right on others", "consistency to both left and right", "If it only challenges the other side's politics, it is being weaponized", the two abuses of Romans 13, and "from any direction" in the answer about Nazis. The book's concessions to the reader it corrects were also left in their own sentences: the fears that are real, the goods of Constantine and of Christendom, the partial truth in the conservative account of why the young leave, what is right in patriotism.

**The Forbidden Language list.** Ten words in his prose were replaced, each with the plain word the sentence means and nothing else changed: "leverage" three times ("political leverage" to "political influence" twice; "did not leverage it for power" to "did not exploit it for power"), "leveraging" ("without using that service"), "transformative" twice ("the most powerful thing a leader can do"; "most life-changing"), "landscape" ("the legal and cultural order"), and "navigating" three times ("working through" twice; "finding their way through" once). The stock turn "Let that sink in." was taken out once. Four remain, all in end matter that was held fixed: "nuanced" (chapter 7, Sources & Notes), "authentic" (chapter 9, Sources & Notes), "transformative" (chapter 10, Key Takeaways) and "leverage" (chapter 10, Reflection Questions). Whether to change those is his.

**The end matter was not edited.** Every chapter's Key Takeaways, Reflection Questions, Practices and Sources & Notes are identical to the original, by the fact diff.

## For James: things that look wrong, none of them changed

Each of these was left exactly as it stands in the text. They were noticed in reading and were not checked against the sources, so each needs checking before it is corrected.

1. Intro: the block quotation "You have played the whore... you have forgotten Me." is given as Hosea 2:5; 8:9; it joins words from more than one verse and is not a verbatim ESV sentence.
2. Ch 1: "By their fruits you will know them" (Matthew 7:20) is the older wording; the ESV has "you will recognize them by their fruits."
3. Ch 1: "You defend behavior in your preferred leaders that you would condemn in your opponents.*" still carries the stray asterisk the typesetter removes (bookshelf.md section 8, question 2).
4. Ch 2: "When his party lost elections, he [Kuyper] did not treat it as a crisis of faith" has no source in the chapter's notes.
5. Ch 3: Zechariah 9:9 is quoted as "riding on a donkey, on a colt, the foal of a donkey" (the NIV's wording; the ESV has "humble and mounted on a donkey ...").
6. Ch 3: "We are saying what Peter said—"Surely this cannot be the plan"" puts words in quotation marks that Peter does not say (Matthew 16:22: "Far be it from you, Lord! This shall never happen to you.").
7. Ch 3: Psalm 22 as "written centuries before crucifixion was invented" is a common claim worth a source.
8. Ch 4: "Kaiser kyrios" (twice in block quotations and in the prose). The Greek is usually written "Kaisar kyrios"; "Kaiser" is the German spelling.
9. Ch 4: "Within a generation [of 313], Christianity went from a persecuted minority faith to the official religion of the Roman Empire." It became the official religion under Theodosius in 380, sixty-seven years on.
10. Ch 4: "King of kings. Lord of lords. These were not original phrases. They were imperial titles. The Roman emperor styled himself ..." "King of kings" was a Persian and Parthian royal title; Roman emperors did not use it.
11. Ch 5: "The nation that proclaimed "liberty and justice for all"" quotes the Pledge of Allegiance (1892), not a founding document.
12. Ch 5: the line "Answering the Objection: "But Wasn't America Founded on Christian Values?"" is set as an ordinary paragraph in the source, though it is a section heading like the "Answering the Objection" headings in other chapters. It was left as it is; the typesetter sets what the file holds.
13. Ch 6: "a people who, as Paul warned, are "without hope and without God in the world" (Ephesians 2:12)". The wording is the NIV's (the ESV has "having no hope and without God in the world"), and in Ephesians Paul is describing the Gentiles before they came to Christ, not warning believers.
14. Ch 6: James K. A. Smith is quoted for "loving animals" and "thinking animals". His own phrases are closer to "liturgical animals" and "desiring animals"; the quotation marks may claim more than he wrote.
15. Ch 7: "Constantine put the cross on his soldiers' shields." The early accounts (Lactantius, Eusebius) describe the Chi-Rho monogram, not the cross.
16. Ch 7: the line "The Structural Problem: When the Church's Stability Depends on the Empire's Stability" is set as an ordinary paragraph in the source, though it reads as a section heading. Left as it is.
17. Ch 7: the Sources & Notes entry on Peter Leithart's book calls it "A nuanced defense"; "nuanced" is on the Forbidden Language list, but sources and notes were held fixed.
18. Ch 7: "It ... conquered the most powerful empire in history without a single political alliance" is a rhetorical flourish a historian would query.
19. Ch 8: the Barmen Declaration is quoted as rejecting "other events, powers, historic figures, and truths as God's revelation"; the usual English text of the first thesis is "other events and powers, figures and truths, as God's revelation."
20. Ch 8: the block quotation of Romans 3:8 is set as ""Why not do evil that good may come?", their condemnation is just." The punctuation is broken, and the ESV reads "And why not do evil that good may come?—as some people slanderously charge us with saying. Their condemnation is just."
21. Ch 8: what Bonhoeffer "argued" about the church surrendering its own identity is given as a paraphrase with no source in the chapter's notes.
22. Ch 9: "The word that came up again and again in the research was not "false." It was "inauthentic."" is attributed to David Kinnaman's research at Barna (unChristian, You Lost Me). The headline findings of unChristian were "hypocritical", "judgmental", "too political" and the like; whether "inauthentic" is the research's own recurring word should be checked.
23. Ch 9: "He tells younger men to be models of good works." In Titus 2:6–7 the younger men are urged to be self-controlled, and it is Titus who is told to be a model of good works.
24. Ch 9: Matthew 5:45 is quoted as "sends rain on the just and the unjust"; the ESV has "on the just and on the unjust".
25. Ch 9: headings are set unevenly in the source. "Answering the Objection: "They're Leaving Because of Culture, Not the Church"" is an ordinary paragraph; in the list of five things a credibility rebuild needs, two items are set as headings ("Consistency of moral standards regardless of political alignment." and "Visible, sacrificial love that cannot be explained by self-interest.") and three are the opening sentence of a paragraph. Left as they are.
26. Ch 9: the Sources & Notes entry for 1 Corinthians 14:24–25 has "an authentic community"; "authentic" is on the Forbidden Language list, but sources and notes were held fixed.
27. Ch 10: the Key Takeaways have "the church's most transformative moments" and the Reflection Questions have "no legislative leverage"; both words are on the Forbidden Language list, but the end matter was held fixed.
28. Ch 10: "The wars of religion ... killed millions in the name of doctrines that were supposed to bring peace" and the paraphrases of Fleming Rutledge and Richard Bauckham are given without page references; the notes name the books.

## Questions only James can answer

1. Do you want the items above corrected? Most are a word or a reference; three are claims of history ("King of kings" as a Roman title, the official religion "within a generation", the cross on the shields).
2. The four words on your own avoid list that are still in the end matter (nuanced, authentic, transformative, leverage): change them, or does the end matter stay as it is?
3. Four section headings are set as ordinary paragraphs in the source, and in chapter 9 two list items are set as headings. Do you want them set the same way throughout? (That is a change to the source files, not to your words.)
4. The introduction's block quotation "You have played the whore... you have forgotten Me." joins phrases from more than one verse. Keep it as a composite, or quote one verse?


## 2026-11-25: an academic introduction (James: "very academic and intellectual")

James, 2026-11-25: "I don't like a lot of the introductions to a lot of the books. I want them to be very academic and intellectual." This is a different kind of edit from the voice pass above: the introduction (`sec01.xhtml`) gained new prose that places the book in its scholarly conversation. Nothing James wrote about himself or the book's origin was changed, no quotation or Scripture reference was altered, and no chapter after the introduction was touched. Every scholar, book and date added is real and was checked; no one is quoted, every view is paraphrased and attributed. The PDF and EPUB were rebuilt with `node scripts/build-book-files.mjs <id> --verify` (identical: true) and the page count updated in `client/src/data/ebooks.ts`.

Added one section, "The Conversation This Book Joins", before "The Shape of What Follows": Augustine's two cities, Eusebius on Constantine, Bellah's "Civil Religion in America" (1967), Herberg (1955), Whitehead and Perry (2020), Gorski and Perry (2022), love of country as part of piety in Aquinas, the Barmen Declaration (1934) judging right and left alike, and Hauerwas and Willimon's Resident Aliens (1989). Every other word of the introduction is unchanged; 207 pages became 209.

## 2026-12-28: Berean Bible, and errors corrected

Scripture quotations were moved to the Berean Standard Bible from the site's own Bible files, and the copyright line now names it. Quotations from other people that could not be traced were removed or paraphrased, and certain errors of fact were corrected. Sentences saying James came to faith as an atheist were reworded without the claim, and years of ministry now agree with the 16 he gives. Corrected: Kaisar kyrios, Constantine with Licinius, the date Christianity became the official religion (380), Ephesians 2:12.

## 2026-12-28: Hosea and the temple

Five sentences (introduction and chapter 1) said that the Israel Hosea addressed kept "the temple". Hosea spoke to the northern kingdom, which worshiped at its own shrines and altars, not at the temple in Jerusalem. They now say altars, feasts or shrines. Nothing else changed.
