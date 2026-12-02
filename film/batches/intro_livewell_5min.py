"""The five-minute welcome to LiveWell (slug livewell-welcome). James, 2026-12-01: "take the Live Well video that's on
the front page ... incorporate almost everything on the site ... a 5-minute intro to how to use the website, what's on
the website, the vision of the website, the why, helping people know what they believe, why they believe it, and how to
live it well ... I don't want you to make it about James Bell ... you can just mention the books, the essays ... a
resource to help people to understand what they believe, why they believe it, and how to live it."

Every page named is live on origin/main and listed in client/src/lib/siteCatalog.ts. The three-part vision is the
homepage headline (HOME_HEADLINE in client/src/lib/positioning.ts) and its three steps. Sources for each claim are in
film/livewell-welcome/facts.md. No Scripture is quoted. The one-minute film (livewell-intro) stays as it is."""
import sys; sys.path.insert(0, "film/tools")
from importlib import import_module
write = import_module("write-script").write
NOTE = "Written on 2026-12-01 from the site catalogue, the homepage headline and the site's own data files; every claim is sourced in film/livewell-welcome/facts.md. No Scripture is quoted."
END = "livewellbyjamesbell.co"

write("livewell-welcome", "Welcome to LiveWell", "/", [
  {"id": "why", "kicker": "Why this site exists", "level": 0.2, "lines": [
    "Most of us were handed a faith in pieces. A verse here. A sermon there. A hard question nobody wanted to hear.",
    "LiveWell exists to put the pieces together, and it does that in three steps.",
    "Know what you believe. Understand why. Learn to live it well."]},
  {"id": "who", "kicker": "Who it's for", "level": 0.25, "lines": [
    "It's for you if you've believed for years and want to go deeper. It's for you if you're new, or coming back.",
    "And it's for you if you aren't sure any of this is true. You'll find your questions here in their strongest form, and no one will rush you."]},
  {"id": "bible", "kicker": "Know what you believe: the Bible", "level": 0.35, "lines": [
    "Start with the Bible itself. Open any chapter in the Study Bible and the notes sit beside the text.",
    "Tap a verse to see what it meant to its first readers, the Hebrew or Greek word behind it, and other verses that speak to it.",
    "Not sure where to begin? There's a page for every book, a timeline, an atlas, and a guide to the key chapters. You can search the whole Bible for a word or a phrase.",
    "New to studying? A short guide teaches one method, and a guided walk takes you through any chapter in seven steps.",
    "There's a plan to read the whole story in a year, and a tool that helps you memorize Scripture a verse at a time."]},
  {"id": "doctrine", "kicker": "Know what you believe: the faith", "level": 0.4, "lines": [
    "Then, what Christians believe. Each doctrine is set out from Scripture, with its history and the creeds.",
    "Where faithful Christians differ, the page names the views fairly and doesn't pretend they agree.",
    "A glossary puts theology's words in plain terms. And if you've wondered why there are so many churches, there's a guide to the traditions and where each came from."]},
  {"id": "history", "kicker": "The long story", "level": 0.45, "lines": [
    "You aren't the first to believe this. A course in fourteen lessons walks through the church's story, from the apostles to today: the councils, the wrong turns, and the people who paid a price for telling the truth."]},
  {"id": "reasons", "kicker": "Understand why", "level": 0.5, "lines": [
    "Step two. Understand why.",
    "Does God exist? Did Jesus rise? Can the Bible be trusted? Why is there so much suffering?",
    "Each answer gives the objection at its strongest, what is true in it, the evidence, and what remains unresolved. The sources are named, so you can check them.",
    "Many questions also come with one-minute answers you can watch, and tools that let you argue the case from both sides.",
    "If you're skeptical, there's a room made for you. Nobody there will ask you to pretend."]},
  {"id": "live", "kicker": "Learn to live it well", "level": 0.55, "lines": [
    "Step three. Learn to live it well.",
    "Belief that never reaches a Tuesday afternoon isn't finished. So there's help for prayer, rest, worry, work, marriage and parenting, with study guides and eight-week plans for hard seasons.",
    "You can look up what the Bible says by subject, and take short, honest self-checks. None of them grades you.",
    "For families, there's a devotion for every week of the year, with one ready tonight. Read, talk, do, pray. There's a catechism for children, and an illustrated Bible map for ages seven to sixteen."]},
  {"id": "academy", "kicker": "A path to follow: the Academy", "level": 0.6, "lines": [
    "If you'd like someone to set the order, the Academy does. Its programs are made of short sessions, about ten minutes each.",
    "There are paths for exploring Christianity, for new believers, for the Old and New Testaments, for theology, for teenagers, and for faith at home.",
    "Your place is kept on your own device. Finish a program and you can print a certificate. It's unaccredited: a record of your own study."]},
  {"id": "films", "kicker": "Watch", "level": 0.6, "lines": [
    "Prefer to watch? The film library holds more than a hundred short films: the Bible's story, every kind of book in it, what Christians believe, hard questions, and church history.",
    "Every word is written under each film, with captions if you want them. Nothing plays until you press it."]},
  {"id": "reading", "kicker": "Essays and books", "level": 0.5, "lines": [
    "When you want to go further, there are essays and books on faith, culture, family, and the church in our time."]},
  {"id": "use", "kicker": "How to use it", "level": 0.45, "lines": [
    "Here's how to use the site. On the home page there's one box. Type a verse, like John three sixteen, or a question in your own words.",
    "Or open the menu and choose a door. If you're not sure, choose Start here and it will ask where you are.",
    "And if you're in a hard place right now, Find Help is at the top of every page."]},
  {"id": "promise", "kicker": "What you won't find", "level": 0.4, "lines": [
    "There's no account to make and nothing to pay to read. No pop-ups. What you study stays on your own device."]},
  {"id": "close", "kicker": "", "level": 0.3, "lines": [
    "Know what you believe. Understand why. Learn to live it well.",
    "Start wherever you are."],
   "titleCard": ["Know what you believe. Understand why. Learn to live it well.", END]},
], NOTE)
