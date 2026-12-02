"""The welcome to LiveWell, second cut (slug livewell-welcome-2). James, 2026-12-01, after watching the 4:34 cut:
"simplify some of it, make it more professional, not so wordy ... really focus on more of the need of to know what you
believe, to understand why, and how to learn to live it well. Really know what you believe is why it's hard in our
modern culture to understand when there's so many voices, churches, different belief systems, where to start, which
books to read, and understanding why, like where did our beliefs come from, what root, creeds, history, denominations,
and then how do we live this. This is a resource that I want for people to be able to answer all these questions and
learn to live it well. That's where this name came from."

Every site claim here was already in the first cut and is sourced in film/livewell-welcome/facts.md. The opening need
and the line about the name are James's own words above. No Scripture is quoted. The first cut (livewell-welcome) is
left as it is."""
import sys; sys.path.insert(0, "film/tools")
from importlib import import_module
write = import_module("write-script").write
NOTE = "Written on 2026-12-01 from the site catalogue, the homepage headline and the site's own data files; every claim is sourced in film/livewell-welcome/facts.md. No Scripture is quoted."
END = "livewellbyjamesbell.co"

write("livewell-welcome-2", "Welcome to LiveWell", "/", [
  {"id": "need", "kicker": "Where do you start?", "level": 0.2, "lines": [
    "So many voices tell you what to believe. So many churches. So many belief systems. So many books.",
    "Where do you start?",
    "LiveWell is a place to start, and it takes three steps.",
    "Know what you believe. Understand why. Learn to live it well."]},
  {"id": "know", "kicker": "Know what you believe", "level": 0.35, "lines": [
    "First, know what you believe.",
    "Begin with the Bible itself. Every chapter has notes beside it. Tap a verse to see what it meant to its first readers.",
    "Don't know which book to open? There's a page for every one, and a plan to read the whole story in a year.",
    "Then what Christians believe, one doctrine at a time, set out from Scripture in plain words."]},
  {"id": "why", "kicker": "Understand why", "level": 0.45, "lines": [
    "Second, understand why.",
    "Where did these beliefs come from? Follow them to their roots: the Scriptures, the creeds, and the church's story, told in fourteen lessons from the apostles to today.",
    "Why are there so many churches? A guide shows each tradition and where it came from.",
    "And the hard questions get honest answers: the objection at its strongest, the evidence, and what remains unresolved."]},
  {"id": "live", "kicker": "Learn to live it well", "level": 0.55, "lines": [
    "Third, learn to live it well.",
    "Belief that never reaches a Tuesday afternoon isn't finished.",
    "So there's help for prayer, rest, worry, work, marriage and parenting, and a devotion for your family every week of the year.",
    "That's where the name comes from. Live well."]},
  {"id": "use", "kicker": "How to use it", "level": 0.45, "lines": [
    "You can read, or you can watch. There are more than a hundred short films, with every word written out.",
    "If you'd like someone to set the order, the Academy does, in sessions of about ten minutes.",
    "When you want to go further, there are essays and books.",
    "Not sure where to begin? Choose Start here, and it will ask where you are.",
    "There's no account to make, and nothing to pay to read."]},
  {"id": "close", "kicker": "", "level": 0.3, "lines": [
    "Know what you believe. Understand why. Learn to live it well.",
    "Start wherever you are."],
   "titleCard": ["Know what you believe. Understand why. Learn to live it well.", END]},
], NOTE)
