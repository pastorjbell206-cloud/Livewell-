"""LiveWell Bible Films, flagship 1 (master directive of 2026-12-16, section 16): "Why did God become human?"
(why-god-became-human). Six movements: the question; the problem (made in God's image, the distance sin made, two
easy mistakes); the biblical evidence (John 1:1 and 1:14, Philippians 2:6-7, Hebrews 2:14-18, the kinsman-redeemer
background kept apart from Hebrews' own argument); the historical evidence (Ignatius, Irenaeus, Athanasius, Gregory of
Nazianzus, Chalcedon, Anselm); the reasoning (two objections answered); the conclusion (He is a man still; God came
to us). Research dossier: film/why-god-became-human/dossier.md. Every quotation of a church father was checked against
a public-domain translation (dossier section 8). Scripture is the Berean Standard Bible, checked by
film/tools/write-script.py. Spoken quotations that are not in a `scripture` block are checked by tools in the dossier.
Run from the repo root: python3 film/batches/bf01_why_god_became_human.py"""
import sys; sys.path.insert(0, "film/tools")
from importlib import import_module
write = import_module("write-script").write
NOTE = ("LiveWell Bible Films flagship 1, written 2026-12-16 under James's master directive (section 16). Sources, "
        "claim-by-claim checks and the bibliography are in film/why-god-became-human/dossier.md. Scripture is the Berean "
        "Standard Bible, checked by film/tools/write-script.py.")
S = lambda ref, text, spoken=True: {"reference": ref, "text": text, "spoken": spoken}

write("why-god-became-human", "Why did God become human?", "/study/films/bible/why-god-became-human", [
  {"id": "question", "kicker": "The question", "level": 0.2, "lines": [
    "If God is eternal and all-powerful, and needs nothing from the world He made, why would He become a human being?",
    "Christians don't say He visited for a while, or wore a body like a coat.",
    "They say God the Son became a man, and is a man still.",
    "To see why, start where the Bible starts."]},
  {"id": "image", "kicker": "Made to bear His image", "level": 0.25, "lines": [
    "The Creator is not part of the world He makes. He speaks, and it is.",
    "Then He makes one creature unlike the rest. So God created man in His own image; in the image of God He created him; male and female He created them.",
    "To bear God's image meant to show what He is like, to care for His world on His behalf, and to live in His company."],
   "scripture": S("Genesis 1:27", "So God created man in His own image; in the image of God He created him; male and female He created them.")},
  {"id": "distance", "kicker": "The distance", "level": 0.3, "lines": [
    "Then they turn from Him. And the first thing they do is hide.",
    "The rest of the Old Testament tells of a widening distance. Isaiah says it plainly: your iniquities have built barriers between you and your God.",
    "The problem is not that God is too far away to reach. We put the distance there, and we can't close it from our side.",
    "Every ladder we build runs one way, upward. Better rules, more effort, a higher climb.",
    "The Christian claim runs the other way."],
   "scripture": S("Isaiah 59:2", "your iniquities have built barriers between you and your God")},
  {"id": "mistakes", "kicker": "Two easy mistakes", "level": 0.3, "lines": [
    "It's easy to get that claim wrong in two directions.",
    "Some have said God only seemed to be human, like an actor in a costume. The early church called that Docetism, from a Greek word meaning to seem.",
    "Others say Jesus was a good man whom God honored, raised up to something like divinity.",
    "The New Testament says neither. Not God pretending, and not a man promoted. The eternal Son of God became truly human."]},
  {"id": "word", "kicker": "In the beginning", "level": 0.4, "lines": [
    "John begins his Gospel before creation. In the beginning was the Word, and the Word was with God, and the Word was God.",
    "Through Him, John says, all things were made."],
   "scripture": S("John 1:1", "In the beginning was the Word, and the Word was with God, and the Word was God.")},
  {"id": "flesh", "kicker": "The Word became flesh", "level": 0.45, "lines": [
    "Then comes the sentence the whole faith turns on. The Word became flesh and made His dwelling among us. We have seen His glory, the glory of the one and only Son from the Father, full of grace and truth.",
    "Flesh is a blunt word. It means our kind of life: weak, hungry and mortal.",
    "Made His dwelling translates a Greek verb built on the word for a tent. In the Greek Old Testament, that word named the tabernacle, where God's glory filled the tent in the middle of Israel's camp.",
    "John is saying the presence that once filled a tent now lives among us as a man.",
    "No one has ever seen God, he adds. The Son has made Him known."],
   "scripture": S("John 1:14", "The Word became flesh and made His dwelling among us. We have seen His glory, the glory of the one and only Son from the Father, full of grace and truth.")},
  {"id": "emptied", "kicker": "He emptied Himself", "level": 0.5, "lines": [
    "Paul tells the same story from above, in words many scholars think the first Christians already sang.",
    "Who, existing in the form of God, did not consider equality with God something to be grasped, but emptied Himself, taking the form of a servant, being made in human likeness.",
    "Emptied does not mean He stopped being God. Paul says how He emptied Himself: by taking. He took a servant's nature and kept the nature He had.",
    "Christians still discuss what that humbling involved. The historic churches agree it was not a loss of His deity.",
    "And He went all the way down: into obedience, into death, and into death on a cross."],
   "scripture": S("Philippians 2:6-7", "Who, existing in the form of God, did not consider equality with God something to be grasped, but emptied Himself, taking the form of a servant, being made in human likeness.")},
  {"id": "blood", "kicker": "Flesh and blood", "level": 0.55, "lines": [
    "The Letter to the Hebrews gives the clearest reason why.",
    "Now since the children have flesh and blood, He too shared in their humanity, so that by His death He might destroy him who holds the power of death, that is, the devil, and free those who all their lives were held in slavery by their fear of death.",
    "As God alone, the Son could not die. As a man, He could.",
    "So He met death on our side of the line, and broke its hold from the inside."],
   "scripture": S("Hebrews 2:14-15", "Now since the children have flesh and blood, He too shared in their humanity, so that by His death He might destroy him who holds the power of death, that is, the devil, and free those who all their lives were held in slavery by their fear of death.")},
  {"id": "priest", "kicker": "Like His brothers", "level": 0.55, "lines": [
    "Hebrews goes on. For this reason He had to be made like His brothers in every way, so that He might become a merciful and faithful high priest in service to God, in order to make atonement for the sins of the people.",
    "A priest stands between God and the people, so he has to belong to the people. Hebrews says Jesus is not ashamed to call us brothers.",
    "He was tempted, and He suffered. Because of that, Hebrews says, He is able to help those who are being tempted."],
   "scripture": S("Hebrews 2:17", "For this reason He had to be made like His brothers in every way, so that He might become a merciful and faithful high priest in service to God, in order to make atonement for the sins of the people.")},
  {"id": "kin", "kicker": "A redeemer from the family", "level": 0.45, "lines": [
    "There's an older pattern in the background. In Israel's law, if someone lost their land or sold themselves to pay a debt, a close relative could buy them back.",
    "The Bible calls that relative the kinsman-redeemer. Boaz did it for Ruth and Naomi.",
    "Hebrews never uses that word. Its own argument is about shared flesh, family and priesthood.",
    "But the old pattern helps us see the point: the one who redeems you has to be family. So the Son became our kin."]},
  {"id": "fathers", "kicker": "What the early church saw", "level": 0.4, "lines": [
    "The first generations of Christians defended this truth on both sides.",
    "Around the year 110, Ignatius of Antioch wrote against teachers who said Jesus only seemed to suffer. He was truly born, Ignatius said, and truly crucified.",
    "Around 180, Irenaeus wrote that the Son became what we are, that He might bring us to be even what He is Himself.",
    "In the fourth century, Athanasius pictured humanity as a likeness painted on a wooden panel and spoiled by stains. The picture can't repair itself. The one it portrays has to come again, so the likeness can be renewed on the same wood.",
    "Gregory of Nazianzus put the rule in one line: that which He has not assumed He has not healed. A Savior who took only part of our humanity could heal only part of us.",
    "In 451, the Council of Chalcedon confessed one Christ in two natures, never mixed or changed, never divided or separated.",
    "In 1098, Anselm of Canterbury finished a whole book on this question, Why God Became Man. Only God can make the payment, he argued, and only man ought to make it. So it must be made by one who is both."]},
  {"id": "objection", "kicker": "The hardest objection", "level": 0.35, "lines": [
    "Here's the strongest objection. How can the infinite God become a finite man? Wouldn't that turn God into something less?",
    "The church's answer is careful. The Son did not change into a man, the way water turns into ice. He stayed what He was, and took to Himself what He was not.",
    "Athanasius said the Word was in a body without being shut up in it, and while He was in the body He was not absent from anywhere else.",
    "That is a mystery, but it isn't a contradiction. One person, two natures, each kept whole.",
    "A second objection: couldn't God simply forgive from heaven? The Bible's answer is that forgiveness costs, and God chose to pay the cost Himself, in our flesh."]},
  {"id": "still", "kicker": "A man still", "level": 0.45, "lines": [
    "And the incarnation didn't end at Easter.",
    "The risen Jesus said to His frightened friends: Look at My hands and My feet. It is I Myself.",
    "He told them to touch Him, because a spirit does not have flesh and bones. Then He ate fish in front of them.",
    "He rose in a body, and He went into heaven in it. Paul still calls Him the man Christ Jesus, the one mediator between God and men.",
    "So at the Father's right hand there is a human being who knows our weakness from the inside."],
   "scripture": S("Luke 24:39", "Look at My hands and My feet. It is I Myself.")},
  {"id": "answer", "kicker": "The answer", "level": 0.4, "lines": [
    "So why did God become human?",
    "To renew the image we ruined. To share our flesh, so He could die our death and break its power. To be a high priest who is also our brother. To show us the Father. And to bring us home to God, body and soul.",
    "The Christian story is not mainly about humanity finding a way to reach God. It is about God entering the human condition in Jesus Christ, to redeem us and restore our communion with Himself.",
    "The distance we could not close from our side, He closed from His."],
   "titleCard": ["The distance we could not close, He closed.", "LiveWell by James Bell"]},
], NOTE)

# The film library's series (scripts/lib/film-series.mjs reads `series` from script.json first).
import json as _json
_p = "film/why-god-became-human/script.json"
_d = _json.load(open(_p)); _d["series"] = "believe"
open(_p, "w").write(_json.dumps(_d, indent=2, ensure_ascii=False) + "\n")
