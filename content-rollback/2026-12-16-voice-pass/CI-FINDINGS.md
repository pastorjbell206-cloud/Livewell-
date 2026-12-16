# CI findings for the voice pass

Gates on `cursor/voice-pass-9414` (`123a18115`). No copy was changed. The pull request was not merged.

CI stopped at `validate-theology`. `validate-essays` fails as well (124 findings). The question library passed.

## Totals

| Rule | Findings | Mechanical |
|---|---:|---:|
| forbidden word | 35 | 0 |
| verdict/indictment | 38 | 0 |
| em dash | 14 | 9 |
| Scripture ref format | 26 | 19 |
| steelman balance | 1 | 0 |
| unbalanced quotation | 5 | 0 |
| rulebook (both-sidesism) | 2 | 0 |
| rulebook (self-implication) | 1 | 0 |
| other (H1) | 1 | 0 |
| other (excerpt repeat) | 2 | 0 |
| **all** | **125** | **28** |

Mechanical findings can be fixed without changing any words. They are attribution em dashes (`*"Quote."* — Book 1:2`) rewritten as `*"Quote."* (Book 1:2)`, and Closing Texts lines put in that same parenthetical form. Prose em dashes, forbidden words, verdict and indictment, and a reference the book does not have (Acts 29) are not mechanical.

## Last-things steelman

https://www.livewellbyjamesbell.co/theology/doctrine/last-things

`pages/theology-doctrine-last-things.md` · `client/public/theology/last-things.json`

| Position | bestCase words |
|---|---:|
| Amillennialism | 155 |
| Postmillennialism | 116 |
| Historic Premillennialism | 293 |
| Dispensational Premillennialism | 117 |

(293 − 116) / 293 = 60 percent. The gate allows at most 45 percent. Not mechanical.

## Findings

1. **verdict/indictment** · not mechanical · line 17
   https://www.livewellbyjamesbell.co/writing/blind-spots
   `pages/books-blind-spots.md` · `client/public/essays/blind-spots.json`
   In a religious institution, especially one that ties salvation to right standing within the community, marginalization can feel like something much more dire, a judgment on one’s relationship with God, a verdict on one’s very soul.

2. **Scripture ref format** · mechanical · line 137
   https://www.livewellbyjamesbell.co/writing/blind-spots
   `pages/books-blind-spots.md` · `client/public/essays/blind-spots.json`
   *“When Cephas came to Antioch, I opposed him to his face, because he stood condemned.”*

3. **Scripture ref format** · mechanical · line 140
   https://www.livewellbyjamesbell.co/writing/blind-spots
   `pages/books-blind-spots.md` · `client/public/essays/blind-spots.json`
   *“They received the word with all eagerness, examining the Scriptures daily to see if these things were so.”*

4. **Scripture ref format** · mechanical · line 143
   https://www.livewellbyjamesbell.co/writing/blind-spots
   `pages/books-blind-spots.md` · `client/public/essays/blind-spots.json`
   *“To the angel of the church in Laodicea write: ...You say, ‘I am rich, I have prospered, and I need nothing,’ not realizing that you are wretched, pitiable, poor, blind, and naked.”*

5. **verdict/indictment** · not mechanical · line 80
   https://www.livewellbyjamesbell.co/writing/every-generation-was-sure-it-was
   `pages/writing-every-generation-was-sure-it-was.md` · `client/public/essays/every-generation-was-sure-it-was.json`
   We have read the verdict of history and signed our names beneath it, relieved to be on the right side.

6. **verdict/indictment** · not mechanical · line 92
   https://www.livewellbyjamesbell.co/writing/every-generation-was-sure-it-was
   `pages/writing-every-generation-was-sure-it-was.md` · `client/public/essays/every-generation-was-sure-it-was.json`
   It is not a verdict on the political or theological debates of our moment.

7. **forbidden word** · not mechanical · line 65
   https://www.livewellbyjamesbell.co/writing/how-american-individualism-distorts
   `pages/writing-how-american-individualism-distorts.md` · `client/public/essays/how-american-individualism-distorts.json`
   None of the New Testament’s teaching about suffering makes sense if the self is the basic unit, because the suffering of one member is the suffering of all, and the redemption of that suffering happens inside the body, not inside the individual’s private spiritual journey.

8. **rulebook (self-implication)** · not mechanical · line 93
   https://www.livewellbyjamesbell.co/writing/how-american-individualism-distorts
   `pages/writing-how-american-individualism-distorts.md` · `client/public/essays/how-american-individualism-distorts.json`
   I say this with grief and with self-implication: I pastor a church that I love, and I have built more of it around the individual than I should have.

9. **forbidden word** · not mechanical · line 665
   https://www.livewellbyjamesbell.co/writing/how-christian-america-was-built-and-why-it-is-ending
   `pages/writing-how-christian-america-was-built-and-why-it-is-ending.md` · `client/public/essays/how-christian-america-was-built-and-why-it-is-ending.json`
   Pew launched the Religious Landscape Study in 2007.

10. **verdict/indictment** · not mechanical · line 399
   https://www.livewellbyjamesbell.co/writing/how-christian-america-was-built-and-why-it-is-ending
   `pages/writing-how-christian-america-was-built-and-why-it-is-ending.md` · `client/public/essays/how-christian-america-was-built-and-why-it-is-ending.json`
   How could two earnest readings of the same Scripture produce such opposite verdicts?

11. **verdict/indictment** · not mechanical · line 471
   https://www.livewellbyjamesbell.co/writing/how-christian-america-was-built-and-why-it-is-ending
   `pages/writing-how-christian-america-was-built-and-why-it-is-ending.md` · `client/public/essays/how-christian-america-was-built-and-why-it-is-ending.json`
   The verdict was later overturned on appeal on a technicality.

12. **verdict/indictment** · not mechanical · line 475
   https://www.livewellbyjamesbell.co/writing/how-christian-america-was-built-and-why-it-is-ending
   `pages/writing-how-christian-america-was-built-and-why-it-is-ending.md` · `client/public/essays/how-christian-america-was-built-and-why-it-is-ending.json`
   Bryan died in his sleep in Dayton five days after the verdict.

13. **forbidden word** · not mechanical · line 107
   https://www.livewellbyjamesbell.co/writing/how-christian-nationalism-rewrites
   `pages/writing-how-christian-nationalism-rewrites.md` · `client/public/essays/how-christian-nationalism-rewrites.json`
   Paul stated this with striking directness in Romans 3:8 when he confronted the idea that we might “do evil that good may come.” His response was not a nuanced “well, it depends on the circumstances.” It was condemnation: “Their condemnation is just.”

14. **verdict/indictment** · not mechanical · line 127
   https://www.livewellbyjamesbell.co/writing/how-christian-nationalism-rewrites
   `pages/writing-how-christian-nationalism-rewrites.md` · `client/public/essays/how-christian-nationalism-rewrites.json`
   And every single time, history has delivered the same verdict: the church that trades its moral integrity for political protection does not preserve itself.

15. **forbidden word** · not mechanical · line 37
   https://www.livewellbyjamesbell.co/writing/how-the-bible-gets-translated-by
   `pages/writing-how-the-bible-gets-translated-by.md` · `client/public/essays/how-the-bible-gets-translated-by.json`
   It happens in progressive churches where the social-justice implications of the prophets arrive pre-highlighted and the passages about sexual ethics arrive pre-nuanced.

16. **Scripture ref format** · mechanical · line 137
   https://www.livewellbyjamesbell.co/writing/how-the-bible-gets-translated-by
   `pages/writing-how-the-bible-gets-translated-by.md` · `client/public/essays/how-the-bible-gets-translated-by.json`
   *“All Scripture is breathed out by God and profitable for teaching, for reproof, for correction, and for training in righteousness.”*

17. **Scripture ref format** · mechanical · line 140
   https://www.livewellbyjamesbell.co/writing/how-the-bible-gets-translated-by
   `pages/writing-how-the-bible-gets-translated-by.md` · `client/public/essays/how-the-bible-gets-translated-by.json`
   *“Now these Jews were more noble than those in Thessalonica; they received the word with all eagerness, examining the Scriptures daily to see if these things were so.”*

18. **Scripture ref format** · mechanical · line 143
   https://www.livewellbyjamesbell.co/writing/how-the-bible-gets-translated-by
   `pages/writing-how-the-bible-gets-translated-by.md` · `client/public/essays/how-the-bible-gets-translated-by.json`
   *“The word of God is living and active, sharper than any two-edged sword... discerning the thoughts and intentions of the heart.”*

19. **forbidden word** · not mechanical · line 1
   https://www.livewellbyjamesbell.co/writing/how-to-be-christian-when-america-is-not
   `pages/writing-how-to-be-christian-when-america-is-not.md` · `client/public/essays/how-to-be-christian-when-america-is-not.json`
   According to the most recent national Religious Landscape Study from Pew Research Center, 62 percent of American adults still identify as Christian, while 29 percent identify with no religion.

20. **forbidden word** · not mechanical · line 117
   https://www.livewellbyjamesbell.co/writing/how-to-be-christian-when-america-is-not
   `pages/writing-how-to-be-christian-when-america-is-not.md` · `client/public/essays/how-to-be-christian-when-america-is-not.json`
   That means material support, friendship, childcare, housing, adoption and foster-care involvement, patient discipleship, and public policies that make it more possible for mothers and children to flourish.

21. **forbidden word** · not mechanical · line 69
   https://www.livewellbyjamesbell.co/writing/jesus-is-lord
   `pages/writing-jesus-is-lord.md` · `client/public/essays/jesus-is-lord.json`
   Jesus, who possessed divine equality, did not grasp at it, did not use it as a tool of domination, did not leverage it for power.

22. **verdict/indictment** · not mechanical · line 45
   https://www.livewellbyjamesbell.co/writing/strongman-theology
   `pages/writing-strongman-theology.md` · `client/public/essays/strongman-theology.json`
   And here is the verdict I cannot soften, because the story does not soften it.

23. **verdict/indictment** · not mechanical · line 13
   https://www.livewellbyjamesbell.co/writing/strongman-theology
   `pages/writing-strongman-theology.md` · `client/public/essays/strongman-theology.json`
   They hear the entire indictment (the conscription, the confiscation, the slavery) and they say: No, but there shall be a king over us, that we also may be like all the nations, and that our king may go out before us and fight our battles (1 Samuel 8:19–20).

24. **other (excerpt repeat)** · not mechanical · line 1
   https://www.livewellbyjamesbell.co/writing/strongman-theology
   `pages/writing-strongman-theology.md` · `client/public/essays/strongman-theology.json`
   A frightened church always asks for a king. Israel did it first, "give us a king like the other nations," and a prophet told them exactly what fear would cost them. We are praying the same prayer.

25. **forbidden word** · not mechanical · line 159
   https://www.livewellbyjamesbell.co/writing/the-bible-after-christian-america
   `pages/writing-the-bible-after-christian-america.md` · `client/public/essays/the-bible-after-christian-america.json`
   Do not unpack your grief.

26. **verdict/indictment** · not mechanical · line 379
   https://www.livewellbyjamesbell.co/writing/the-bible-after-christian-america
   `pages/writing-the-bible-after-christian-america.md` · `client/public/essays/the-bible-after-christian-america.json`
   That sentence reverses every worldly verdict.

27. **em dash** · not mechanical · line 55
   https://www.livewellbyjamesbell.co/writing/the-bible-after-christian-america
   `pages/writing-the-bible-after-christian-america.md` · `client/public/essays/the-bible-after-christian-america.json`
   While we spoke about exile in Scripture—preaching on it, quoting Jeremiah 29, and teaching Daniel’s story—we also worked to make sure our world still felt like home, even if we said otherwise.

28. **em dash** · not mechanical · line 55
   https://www.livewellbyjamesbell.co/writing/the-bible-after-christian-america
   `pages/writing-the-bible-after-christian-america.md` · `client/public/essays/the-bible-after-christian-america.json`
   While we spoke about exile in Scripture—preaching on it, quoting Jeremiah 29, and teaching Daniel’s story—we also worked to make sure our world still felt like home, even if we said otherwise.

29. **em dash** · not mechanical · line 325
   https://www.livewellbyjamesbell.co/writing/the-bible-after-christian-america
   `pages/writing-the-bible-after-christian-america.md` · `client/public/essays/the-bible-after-christian-america.json`
   Its teachings can be lived out in any context—under hostile regimes or in secular societies—by communities committed to truth, forgiveness, integrity, and love.

30. **em dash** · not mechanical · line 325
   https://www.livewellbyjamesbell.co/writing/the-bible-after-christian-america
   `pages/writing-the-bible-after-christian-america.md` · `client/public/essays/the-bible-after-christian-america.json`
   Its teachings can be lived out in any context—under hostile regimes or in secular societies—by communities committed to truth, forgiveness, integrity, and love.

31. **forbidden word** · not mechanical · line 93
   https://www.livewellbyjamesbell.co/writing/the-collapse-of-christian-america-isnt-the-end-of-the-church
   `pages/writing-the-collapse-of-christian-america-isnt-the-end-of-the-church.md` · `client/public/essays/the-collapse-of-christian-america-isnt-the-end-of-the-church.json`
   In a landscape of widespread decline, these massive campuses seem to be the exception.

32. **forbidden word** · not mechanical · line 291
   https://www.livewellbyjamesbell.co/writing/the-collapse-of-christian-america-isnt-the-end-of-the-church
   `pages/writing-the-collapse-of-christian-america-isnt-the-end-of-the-church.md` · `client/public/essays/the-collapse-of-christian-america-isnt-the-end-of-the-church.json`
   These younger leaders are stepping into a landscape of ruins, and they are entirely unbothered by it.

33. **em dash** · mechanical · line 98
   https://www.livewellbyjamesbell.co/writing/the-conservative-blind-spot
   `pages/writing-the-conservative-blind-spot.md` · `client/public/essays/the-conservative-blind-spot.json`
   *“You have a fine way of rejecting the commandment of God in order to establish your tradition.”* — Mark 7:9

34. **em dash** · mechanical · line 101
   https://www.livewellbyjamesbell.co/writing/the-conservative-blind-spot
   `pages/writing-the-conservative-blind-spot.md` · `client/public/essays/the-conservative-blind-spot.json`
   *“The Bereans received the word with all eagerness, examining the Scriptures daily to see if these things were so.”* — Acts 17:11

35. **em dash** · mechanical · line 104
   https://www.livewellbyjamesbell.co/writing/the-conservative-blind-spot
   `pages/writing-the-conservative-blind-spot.md` · `client/public/essays/the-conservative-blind-spot.json`
   *“Render to Caesar the things that are Caesar’s, and to God the things that are God’s.”* — Matthew 22:21

36. **Scripture ref format** · mechanical · line 97
   https://www.livewellbyjamesbell.co/writing/the-conservative-blind-spot
   `pages/writing-the-conservative-blind-spot.md` · `client/public/essays/the-conservative-blind-spot.json`
   *“You have a fine way of rejecting the commandment of God in order to establish your tradition.”*

37. **Scripture ref format** · mechanical · line 100
   https://www.livewellbyjamesbell.co/writing/the-conservative-blind-spot
   `pages/writing-the-conservative-blind-spot.md` · `client/public/essays/the-conservative-blind-spot.json`
   *“The Bereans received the word with all eagerness, examining the Scriptures daily to see if these things were so.”*

38. **Scripture ref format** · mechanical · line 103
   https://www.livewellbyjamesbell.co/writing/the-conservative-blind-spot
   `pages/writing-the-conservative-blind-spot.md` · `client/public/essays/the-conservative-blind-spot.json`
   *“Render to Caesar the things that are Caesar’s, and to God the things that are God’s.”*

39. **other (H1)** · not mechanical · line 1
   https://www.livewellbyjamesbell.co/writing/the-early-church-under-rome
   `pages/writing-the-early-church-under-rome.md` · `client/public/essays/the-early-church-under-rome.json`
   # When the Church Had Nothing to Lose

40. **other (excerpt repeat)** · not mechanical · line 3
   https://www.livewellbyjamesbell.co/writing/the-early-church-under-rome
   `pages/writing-the-early-church-under-rome.md` · `client/public/essays/the-early-church-under-rome.json`
   For almost three centuries the church lived under an empire that could kill it whenever it chose, and how it lived and grew there is history a post-Christian America needs to learn.

41. **forbidden word** · not mechanical · line 5
   https://www.livewellbyjamesbell.co/writing/the-empire-is-dying-the-kingdom-isnt
   `pages/writing-the-empire-is-dying-the-kingdom-isnt.md` · `client/public/essays/the-empire-is-dying-the-kingdom-isnt.json`
   These worries are a big part of the American story, but the church’s journey is much bigger than that.

42. **forbidden word** · not mechanical · line 33
   https://www.livewellbyjamesbell.co/writing/the-empire-is-dying-the-kingdom-isnt
   `pages/writing-the-empire-is-dying-the-kingdom-isnt.md` · `client/public/essays/the-empire-is-dying-the-kingdom-isnt.json`
   All they had was the message of Jesus, crucified and risen, the daily faithfulness of regular people, and the power of God showing up when they had nothing else to lean on.

43. **forbidden word** · not mechanical · line 145
   https://www.livewellbyjamesbell.co/writing/the-empire-is-dying-the-kingdom-isnt
   `pages/writing-the-empire-is-dying-the-kingdom-isnt.md` · `client/public/essays/the-empire-is-dying-the-kingdom-isnt.json`
   What seemed diminished became the vessel for the future, while the former glory had fostered corruption.

44. **forbidden word** · not mechanical · line 255
   https://www.livewellbyjamesbell.co/writing/the-empire-is-dying-the-kingdom-isnt
   `pages/writing-the-empire-is-dying-the-kingdom-isnt.md` · `client/public/essays/the-empire-is-dying-the-kingdom-isnt.json`
   The wilderness is where the church remembers who we really are: people on a journey, not at home in this world, but belonging to God’s kingdom.

45. **forbidden word** · not mechanical · line 129
   https://www.livewellbyjamesbell.co/writing/the-end-of-christian-america-the-political-failure-of-american-christianity
   `pages/writing-the-end-of-christian-america-the-political-failure-of-american-christianity.md` · `client/public/essays/the-end-of-christian-america-the-political-failure-of-american-christianity.json`
   The political left has been telling us the dissolution is the inevitable arrival of a more just future, that the right legislative project will renew the Christian witness, that the right alignment with progressive cultural change will produce a more authentic Christianity on the other side.

46. **forbidden word** · not mechanical · line 139
   https://www.livewellbyjamesbell.co/writing/the-end-of-christian-america-the-political-failure-of-american-christianity
   `pages/writing-the-end-of-christian-america-the-political-failure-of-american-christianity.md` · `client/public/essays/the-end-of-christian-america-the-political-failure-of-american-christianity.json`
   Deuteronomy 6:6–9 was directed at the Israelite household and assumed that the household would do the work: the words of God on the doorposts, the words taught to the children when you sit in your house and when you walk by the way and when you lie down and when you rise.

47. **verdict/indictment** · not mechanical · line 74
   https://www.livewellbyjamesbell.co/writing/the-end-of-christian-america-the-political-failure-of-american-christianity
   `pages/writing-the-end-of-christian-america-the-political-failure-of-american-christianity.md` · `client/public/essays/the-end-of-christian-america-the-political-failure-of-american-christianity.json`
   The Old Testament’s economic provisions for the poor (the gleaning laws, the Jubilee, the prophetic indictments of economic exploitation) are recoverable from the text without difficulty.

48. **em dash** · not mechanical · line 277
   https://www.livewellbyjamesbell.co/writing/the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of
   `pages/writing-the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of.md` · `client/public/essays/the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of.json`
   *Part 3 publishes next week: The Political Failure of American Christianity, Left and Right — And What Comes Next.This is Part 2 of 3 in **The End of Christian America** series.

49. **Scripture ref format** · not mechanical · line 159
   https://www.livewellbyjamesbell.co/writing/the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of
   `pages/writing-the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of.md` · `client/public/essays/the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of.json`
   Driscoll co-founded Acts 29 in 2000, which by 2015 had planted more than 600 churches worldwide.

50. **Scripture ref format** · not mechanical · line 175
   https://www.livewellbyjamesbell.co/writing/the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of
   `pages/writing-the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of.md` · `client/public/essays/the-end-of-christian-america-the-strategy-of-the-american-church-and-why-none-of.json`
   The Acts 29 network struggled in the years after Driscoll’s removal to define what it was without him.

51. **Scripture ref format** · not mechanical · whole body
   https://www.livewellbyjamesbell.co/writing/the-end-of-christian-america-why-your-faith-doesnt-feel-the-way-it-used-to
   `pages/writing-the-end-of-christian-america-why-your-faith-doesnt-feel-the-way-it-used-to.md` · `client/public/essays/the-end-of-christian-america-why-your-faith-doesnt-feel-the-way-it-used-to.json`
   The essay cites no Scripture by Book chapter:verse.

52. **forbidden word** · not mechanical · line 65
   https://www.livewellbyjamesbell.co/writing/the-kingdom-that-refuses-to-pick-a-side
   `pages/writing-the-kingdom-that-refuses-to-pick-a-side.md` · `client/public/essays/the-kingdom-that-refuses-to-pick-a-side.json`
   As we navigate the complexities of this age, we must remember that our ultimate loyalty is to a Person, not a platform.

53. **Scripture ref format** · not mechanical · whole body
   https://www.livewellbyjamesbell.co/writing/the-kingdom-that-refuses-to-pick-a-side
   `pages/writing-the-kingdom-that-refuses-to-pick-a-side.md` · `client/public/essays/the-kingdom-that-refuses-to-pick-a-side.json`
   The essay cites no Scripture by Book chapter:verse.

54. **verdict/indictment** · not mechanical · line 27
   https://www.livewellbyjamesbell.co/writing/the-monster-is-never-the-one-in-the
   `pages/writing-the-monster-is-never-the-one-in-the.md` · `client/public/essays/the-monster-is-never-the-one-in-the.json`
   Their system has already processed the evidence and returned a verdict: not guilty.

55. **verdict/indictment** · not mechanical · line 39
   https://www.livewellbyjamesbell.co/writing/the-monster-is-never-the-one-in-the
   `pages/writing-the-monster-is-never-the-one-in-the.md` · `client/public/essays/the-monster-is-never-the-one-in-the.json`
   They are saying something that is very nearly incomprehensible, because the framework has already processed those actions and returned a different verdict entirely.

56. **em dash** · mechanical · line 132
   https://www.livewellbyjamesbell.co/writing/the-monster-is-never-the-one-in-the
   `pages/writing-the-monster-is-never-the-one-in-the.md` · `client/public/essays/the-monster-is-never-the-one-in-the.json`
   *“If we claim to be without sin, we deceive ourselves and the truth is not in us.”* — 1 John 1:8

57. **em dash** · mechanical · line 135
   https://www.livewellbyjamesbell.co/writing/the-monster-is-never-the-one-in-the
   `pages/writing-the-monster-is-never-the-one-in-the.md` · `client/public/essays/the-monster-is-never-the-one-in-the.json`
   *“There is a way that appears to be right, but in the end it leads to death.”* — Proverbs 14:12

58. **em dash** · mechanical · line 138
   https://www.livewellbyjamesbell.co/writing/the-monster-is-never-the-one-in-the
   `pages/writing-the-monster-is-never-the-one-in-the.md` · `client/public/essays/the-monster-is-never-the-one-in-the.json`
   *“They will put you out of the synagogue; in fact, the time is coming when anyone who kills you will think they are offering a service to God.”* — John 16:2

59. **Scripture ref format** · mechanical · line 131
   https://www.livewellbyjamesbell.co/writing/the-monster-is-never-the-one-in-the
   `pages/writing-the-monster-is-never-the-one-in-the.md` · `client/public/essays/the-monster-is-never-the-one-in-the.json`
   *“If we claim to be without sin, we deceive ourselves and the truth is not in us.”*

60. **Scripture ref format** · mechanical · line 134
   https://www.livewellbyjamesbell.co/writing/the-monster-is-never-the-one-in-the
   `pages/writing-the-monster-is-never-the-one-in-the.md` · `client/public/essays/the-monster-is-never-the-one-in-the.json`
   *“There is a way that appears to be right, but in the end it leads to death.”*

61. **Scripture ref format** · mechanical · line 137
   https://www.livewellbyjamesbell.co/writing/the-monster-is-never-the-one-in-the
   `pages/writing-the-monster-is-never-the-one-in-the.md` · `client/public/essays/the-monster-is-never-the-one-in-the.json`
   *“They will put you out of the synagogue; in fact, the time is coming when anyone who kills you will think they are offering a service to God.”*

62. **verdict/indictment** · not mechanical · line 93
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   History’s verdicts are real.

63. **verdict/indictment** · not mechanical · line 93
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   History’s verdicts are real.

64. **verdict/indictment** · not mechanical · line 93
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   History’s verdicts are real.

65. **verdict/indictment** · not mechanical · line 93
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   History’s verdicts are real.

66. **verdict/indictment** · not mechanical · line 93
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   History’s verdicts are real.

67. **verdict/indictment** · not mechanical · line 95
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   But history’s verdicts about the past do not constitute advance verdicts about the present.

68. **verdict/indictment** · not mechanical · line 95
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   But history’s verdicts about the past do not constitute advance verdicts about the present.

69. **verdict/indictment** · not mechanical · line 95
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   But history’s verdicts about the past do not constitute advance verdicts about the present.

70. **rulebook (both-sidesism)** · not mechanical · line 11
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   This is not both-sidesism.

71. **rulebook (both-sidesism)** · not mechanical · line 85
   https://www.livewellbyjamesbell.co/writing/the-progressive-blind-spot
   `pages/writing-the-progressive-blind-spot.md` · `client/public/essays/the-progressive-blind-spot.json`
   This is not both-sidesism.

72. **verdict/indictment** · not mechanical · line 93
   https://www.livewellbyjamesbell.co/writing/what-actually-killed-american-christianity
   `pages/writing-what-actually-killed-american-christianity.md` · `client/public/essays/what-actually-killed-american-christianity.json`
   So far this has read like two indictments.

73. **forbidden word** · not mechanical · line 23
   https://www.livewellbyjamesbell.co/writing/what-comes-next-for-the-church-after-cultural-power-is-gone
   `pages/writing-what-comes-next-for-the-church-after-cultural-power-is-gone.md` · `client/public/essays/what-comes-next-for-the-church-after-cultural-power-is-gone.json`
   In 2007, when the Pew Research Center launched its first Religious Landscape Study, the unaffiliated were sixteen percent of the country.

74. **forbidden word** · not mechanical · line 25
   https://www.livewellbyjamesbell.co/writing/what-comes-next-for-the-church-after-cultural-power-is-gone
   `pages/writing-what-comes-next-for-the-church-after-cultural-power-is-gone.md` · `client/public/essays/what-comes-next-for-the-church-after-cultural-power-is-gone.json`
   By 2014, when Pew ran its second Religious Landscape Study, the *Nones* were twenty-three percent.

75. **verdict/indictment** · not mechanical · line 51
   https://www.livewellbyjamesbell.co/writing/what-comes-next-for-the-church-after-cultural-power-is-gone
   `pages/writing-what-comes-next-for-the-church-after-cultural-power-is-gone.md` · `client/public/essays/what-comes-next-for-the-church-after-cultural-power-is-gone.json`
   The temptation for evangelicals over the last fifty years has been to read the mainline collapse as a story about doctrine, to treat the loss of membership as a divine verdict on liberal theology.

76. **Scripture ref format** · not mechanical · whole body
   https://www.livewellbyjamesbell.co/writing/what-comes-next-for-the-church-after-cultural-power-is-gone
   `pages/writing-what-comes-next-for-the-church-after-cultural-power-is-gone.md` · `client/public/essays/what-comes-next-for-the-church-after-cultural-power-is-gone.json`
   The essay cites no Scripture by Book chapter:verse.

77. **verdict/indictment** · not mechanical · line 32
   https://www.livewellbyjamesbell.co/writing/what-does-the-bible-actually-say-about-immigration
   `pages/writing-what-does-the-bible-actually-say-about-immigration.md` · `client/public/essays/what-does-the-bible-actually-say-about-immigration.json`
   Malachi 3:5 puts those who thrust the sojourner aside in the same indictment as sorcerers, adulterers and men who cheat their workers.

78. **verdict/indictment** · not mechanical · line 1
   https://www.livewellbyjamesbell.co/writing/what-is-actually-causing-the-decline
   `pages/writing-what-is-actually-causing-the-decline.md` · `client/public/essays/what-is-actually-causing-the-decline.json`
   The same numbers, the same rise in people checking *None* on the religion survey, the same evangelical losses, the same churches closing, produce opposite verdicts depending on who is doing the reading.

79. **verdict/indictment** · not mechanical · line 145
   https://www.livewellbyjamesbell.co/writing/what-is-actually-causing-the-decline
   `pages/writing-what-is-actually-causing-the-decline.md` · `client/public/essays/what-is-actually-causing-the-decline.json`
   This chapter is not a verdict handed down from somewhere outside the weather.

80. **verdict/indictment** · not mechanical · line 61
   https://www.livewellbyjamesbell.co/writing/what-is-actually-causing-the-decline
   `pages/writing-what-is-actually-causing-the-decline.md` · `client/public/essays/what-is-actually-causing-the-decline.json`
   It is a description of where the indictment came from.

81. **Scripture ref format** · not mechanical · whole body
   https://www.livewellbyjamesbell.co/writing/what-is-actually-causing-the-decline
   `pages/writing-what-is-actually-causing-the-decline.md` · `client/public/essays/what-is-actually-causing-the-decline.json`
   The essay cites no Scripture by Book chapter:verse.

82. **unbalanced quotation** · not mechanical · line 257
   https://www.livewellbyjamesbell.co/writing/whats-rising-from-the-ashes-of-american-christianity
   `pages/writing-whats-rising-from-the-ashes-of-american-christianity.md` · `client/public/essays/whats-rising-from-the-ashes-of-american-christianity.json`
   “Your generation built something.

83. **unbalanced quotation** · not mechanical · line 265
   https://www.livewellbyjamesbell.co/writing/whats-rising-from-the-ashes-of-american-christianity
   `pages/writing-whats-rising-from-the-ashes-of-american-christianity.md` · `client/public/essays/whats-rising-from-the-ashes-of-american-christianity.json`
   “

84. **forbidden word** · not mechanical · line 15
   https://www.livewellbyjamesbell.co/writing/whats-rising-from-the-ashes-of-american-christianity
   `pages/writing-whats-rising-from-the-ashes-of-american-christianity.md` · `client/public/essays/whats-rising-from-the-ashes-of-american-christianity.json`
   And he kept showing up, week after week, decade after decade, because he actually believed what he was preaching.

85. **forbidden word** · not mechanical · line 279
   https://www.livewellbyjamesbell.co/writing/whats-rising-from-the-ashes-of-american-christianity
   `pages/writing-whats-rising-from-the-ashes-of-american-christianity.md` · `client/public/essays/whats-rising-from-the-ashes-of-american-christianity.json`
   The ones about God showing up in impossible situations.

86. **Scripture ref format** · mechanical · line 35
   https://www.livewellbyjamesbell.co/writing/whats-rising-from-the-ashes-of-american-christianity
   `pages/writing-whats-rising-from-the-ashes-of-american-christianity.md` · `client/public/essays/whats-rising-from-the-ashes-of-american-christianity.json`
   *“We got seduced.”*

87. **forbidden word** · not mechanical · line 19
   https://www.livewellbyjamesbell.co/writing/when-fear-becomes-theology
   `pages/writing-when-fear-becomes-theology.md` · `client/public/essays/when-fear-becomes-theology.json`
   It processes threat signals before the prefrontal cortex (the seat of deliberate reasoning, nuanced judgment, and the capacity to hold complexity) has had time to weigh in.

88. **Scripture ref format** · mechanical · line 117
   https://www.livewellbyjamesbell.co/writing/when-fear-becomes-theology
   `pages/writing-when-fear-becomes-theology.md` · `client/public/essays/when-fear-becomes-theology.json`
   *“God gave us a spirit not of fear but of power and love and self-control.”*

89. **Scripture ref format** · mechanical · line 120
   https://www.livewellbyjamesbell.co/writing/when-fear-becomes-theology
   `pages/writing-when-fear-becomes-theology.md` · `client/public/essays/when-fear-becomes-theology.json`
   *“There is no fear in love, but perfect love casts out fear.”*

90. **Scripture ref format** · mechanical · line 123
   https://www.livewellbyjamesbell.co/writing/when-fear-becomes-theology
   `pages/writing-when-fear-becomes-theology.md` · `client/public/essays/when-fear-becomes-theology.json`
   *“Do not call conspiracy all that this people calls conspiracy, and do not fear what they fear, nor be in dread. But the LORD of hosts, him you shall honor as holy. Let him be your fear, and let him be your dread.”*

91. **forbidden word** · not mechanical · line 121
   https://www.livewellbyjamesbell.co/writing/when-fear-rewrites-theology
   `pages/writing-when-fear-rewrites-theology.md` · `client/public/essays/when-fear-rewrites-theology.json`
   At that point, we are not navigating moral complexity.

92. **forbidden word** · not mechanical · line 125
   https://www.livewellbyjamesbell.co/writing/when-fear-rewrites-theology
   `pages/writing-when-fear-rewrites-theology.md` · `client/public/essays/when-fear-rewrites-theology.json`
   Paul’s answer to ends-justify-means reasoning is not nuanced.

93. **verdict/indictment** · not mechanical · line 73
   https://www.livewellbyjamesbell.co/writing/when-fear-rewrites-theology
   `pages/writing-when-fear-rewrites-theology.md` · `client/public/essays/when-fear-rewrites-theology.json`
   History has rendered its verdict on who was actually faithful.

94. **verdict/indictment** · not mechanical · line 107
   https://www.livewellbyjamesbell.co/writing/when-fear-rewrites-theology
   `pages/writing-when-fear-rewrites-theology.md` · `client/public/essays/when-fear-rewrites-theology.json`
   And history keeps rendering the same verdict: the church that trades its integrity for protection does not preserve itself.

95. **verdict/indictment** · not mechanical · line 79
   https://www.livewellbyjamesbell.co/writing/when-fear-rewrites-theology
   `pages/writing-when-fear-rewrites-theology.md` · `client/public/essays/when-fear-rewrites-theology.json`
   It was a moral catastrophe of civilization-altering proportions, and the church’s complicity in that catastrophe remains one of the most devastating indictments in Christian history.

96. **forbidden word** · not mechanical · line 497
   https://www.livewellbyjamesbell.co/writing/when-god-bless-america-replaces-thy-kingdom-come
   `pages/writing-when-god-bless-america-replaces-thy-kingdom-come.md` · `client/public/essays/when-god-bless-america-replaces-thy-kingdom-come.json`
   At that point, we’re not navigating complexity.

97. **forbidden word** · not mechanical · line 503
   https://www.livewellbyjamesbell.co/writing/when-god-bless-america-replaces-thy-kingdom-come
   `pages/writing-when-god-bless-america-replaces-thy-kingdom-come.md` · `client/public/essays/when-god-bless-america-replaces-thy-kingdom-come.json`
   His answer is not nuanced.

98. **verdict/indictment** · not mechanical · line 401
   https://www.livewellbyjamesbell.co/writing/when-god-bless-america-replaces-thy-kingdom-come
   `pages/writing-when-god-bless-america-replaces-thy-kingdom-come.md` · `client/public/essays/when-god-bless-america-replaces-thy-kingdom-come.json`
   And history keeps repeating the same verdict: the church that trades its integrity for protection does not preserve itself.

99. **unbalanced quotation** · not mechanical · line 569
   https://www.livewellbyjamesbell.co/writing/when-god-doesnt-make-sense
   `pages/writing-when-god-doesnt-make-sense.md` · `client/public/essays/when-god-doesnt-make-sense.json`
   “I don’t understand why our daughter died.

100. **unbalanced quotation** · not mechanical · line 571
   https://www.livewellbyjamesbell.co/writing/when-god-doesnt-make-sense
   `pages/writing-when-god-doesnt-make-sense.md` · `client/public/essays/when-god-doesnt-make-sense.json`
   “Our daughter believed in Jesus.

101. **forbidden word** · not mechanical · line 31
   https://www.livewellbyjamesbell.co/writing/when-god-doesnt-make-sense
   `pages/writing-when-god-doesnt-make-sense.md` · `client/public/essays/when-god-doesnt-make-sense.json`
   Not with easy answers or spiritual shortcuts, but with the kind of intellectual honesty and emotional authenticity that this question demands.

102. **verdict/indictment** · not mechanical · line 379
   https://www.livewellbyjamesbell.co/writing/when-god-doesnt-make-sense
   `pages/writing-when-god-doesnt-make-sense.md` · `client/public/essays/when-god-doesnt-make-sense.json`
   He was subjected to a sham trial where the verdict was predetermined.

103. **verdict/indictment** · not mechanical · line 99
   https://www.livewellbyjamesbell.co/writing/when-patriotism-becomes-a-gospel
   `pages/writing-when-patriotism-becomes-a-gospel.md` · `client/public/essays/when-patriotism-becomes-a-gospel.json`
   That verdict does not belong to us.

104. **forbidden word** · not mechanical · line 158
   https://www.livewellbyjamesbell.co/writing/when-the-church-married-empire
   `pages/writing-when-the-church-married-empire.md` · `client/public/essays/when-the-church-married-empire.json`
   For as long as American culture broadly aligned with Christian values (as long as the Ten Commandments hung in courtrooms, as long as prayer was expected in public schools, as long as Christian moral assumptions shaped the legal and cultural landscape) the entanglement was invisible.

105. **forbidden word** · not mechanical · line 135
   https://www.livewellbyjamesbell.co/writing/why-good-christian-parents-are-losing-their-children
   `pages/writing-why-good-christian-parents-are-losing-their-children.md` · `client/public/essays/why-good-christian-parents-are-losing-their-children.json`
   Advocates of a neutral or pluralistic approach argue that this method empowers children to make independent choices, fosters tolerance, or respects the diversity of beliefs in modern society.

106. **forbidden word** · not mechanical · line 201
   https://www.livewellbyjamesbell.co/writing/why-good-christian-parents-are-losing-their-children
   `pages/writing-why-good-christian-parents-are-losing-their-children.md` · `client/public/essays/why-good-christian-parents-are-losing-their-children.json`
   The journey is long, and maybe the best picture from the Bible is the story of God’s people living as exiles in Babylon.

107. **forbidden word** · not mechanical · line 229
   https://www.livewellbyjamesbell.co/writing/why-good-christian-parents-are-losing-their-children
   `pages/writing-why-good-christian-parents-are-losing-their-children.md` · `client/public/essays/why-good-christian-parents-are-losing-their-children.json`
   Do the work, live out real faith, connect your children to the church, and help them move toward a faith they can call their own.

108. **forbidden word** · not mechanical · line 245
   https://www.livewellbyjamesbell.co/writing/why-good-christian-parents-are-losing-their-children
   `pages/writing-why-good-christian-parents-are-losing-their-children.md` · `client/public/essays/why-good-christian-parents-are-losing-their-children.json`
   At the same time, I recognize that every family’s journey is different, and personal stories, while powerful, have their limitations.

109. **forbidden word** · not mechanical · line 249
   https://www.livewellbyjamesbell.co/writing/why-good-christian-parents-are-losing-their-children
   `pages/writing-why-good-christian-parents-are-losing-their-children.md` · `client/public/essays/why-good-christian-parents-are-losing-their-children.json`
   The journey is long, and the far country is real.

110. **Scripture ref format** · not mechanical · whole body
   https://www.livewellbyjamesbell.co/writing/why-so-many-christians-are-emotionally-immature-adults
   `pages/writing-why-so-many-christians-are-emotionally-immature-adults.md` · `client/public/essays/why-so-many-christians-are-emotionally-immature-adults.json`
   The essay cites no Scripture by Book chapter:verse.

111. **forbidden word** · not mechanical · line 47
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   There were the Pauline household codes (Ephesians 6:5, Colossians 3:22, the letter to Philemon), in which Paul addresses slaves and masters as though the institution is simply a feature of the social landscape, to be worked within rather than dismantled.

112. **verdict/indictment** · not mechanical · line 5
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   History has rendered its verdict, and the verdict is damning.

113. **verdict/indictment** · not mechanical · line 5
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   History has rendered its verdict, and the verdict is damning.

114. **verdict/indictment** · not mechanical · line 113
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   You have absorbed, along with everyone else in your cultural moment, the verdicts of history, and those particular verdicts are clear enough that you can confidently say: no, not that.

115. **verdict/indictment** · not mechanical · line 113
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   You have absorbed, along with everyone else in your cultural moment, the verdicts of history, and those particular verdicts are clear enough that you can confidently say: no, not that.

116. **em dash** · mechanical · line 172
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   *“Therefore let anyone who thinks he stands take heed lest he fall.”* — 1 Corinthians 10:12

117. **em dash** · mechanical · line 175
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   For you build the tombs of the prophets and decorate the monuments of the righteous, saying, ‘If we had lived in the days of our fathers, we would not have taken part with them in shedding the blood of the prophets.’”* — Matthew 23:29–30

118. **em dash** · mechanical · line 178
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   *“Has this house, which is called by my name, become a den of robbers in your eyes?”* — Jeremiah 7:11

119. **Scripture ref format** · mechanical · line 171
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   *“Therefore let anyone who thinks he stands take heed lest he fall.”*

120. **Scripture ref format** · mechanical · line 174
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   *“Woe to you... For you build the tombs of the prophets and decorate the monuments of the righteous, saying, ‘If we had lived in the days of our fathers, we would not have taken part with them in shedding the blood of the prophets.’”*

121. **Scripture ref format** · mechanical · line 177
   https://www.livewellbyjamesbell.co/writing/you-are-not-the-exception
   `pages/writing-you-are-not-the-exception.md` · `client/public/essays/you-are-not-the-exception.json`
   *“Has this house, which is called by my name, become a den of robbers in your eyes?”*

122. **unbalanced quotation** · not mechanical · line 1
   https://www.livewellbyjamesbell.co/writing/zanah-when-you-keep-the-vows-and-give-away-the-heart
   `pages/writing-zanah-when-you-keep-the-vows-and-give-away-the-heart.md` · `client/public/essays/zanah-when-you-keep-the-vows-and-give-away-the-heart.json`
   “*

123. **forbidden word** · not mechanical · line 148
   https://www.livewellbyjamesbell.co/writing/zanah-when-you-keep-the-vows-and-give-away-the-heart
   `pages/writing-zanah-when-you-keep-the-vows-and-give-away-the-heart.md` · `client/public/essays/zanah-when-you-keep-the-vows-and-give-away-the-heart.json`
   The church was born in a manger, grew under persecution, and conquered the Roman Empire not through political leverage but through the power of a resurrection.

124. **verdict/indictment** · not mechanical · line 168
   https://www.livewellbyjamesbell.co/writing/zanah-when-you-keep-the-vows-and-give-away-the-heart
   `pages/writing-zanah-when-you-keep-the-vows-and-give-away-the-heart.md` · `client/public/essays/zanah-when-you-keep-the-vows-and-give-away-the-heart.json`
   After all the indictments, after the graphic language of betrayal, after the exposure of every alliance and every false lover, after the naming of every idol and every misplaced trust, God does something that no one in the ancient world would have expected a betrayed spouse to do.

125. **steelman balance** · not mechanical
   https://www.livewellbyjamesbell.co/theology/doctrine/last-things
   `pages/theology-doctrine-last-things.md` · `client/public/theology/last-things.json`
   bestCase words: Amillennialism 155, Postmillennialism 116, Historic Premillennialism 293, Dispensational Premillennialism 117.
