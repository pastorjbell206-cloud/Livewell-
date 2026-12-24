import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import InnerHead from "@/components/art/InnerHead";
import { useState, useMemo } from "react";
import { BookOpen, Copy, Check, Heart, Search, Share2, Sun } from "lucide-react";
import { useFavorites } from "@/hooks/useFavorites";
import { copyToClipboard } from "@/lib/clipboard";
import ScriptureNote from "@/components/ScriptureNote";
import { Link } from "wouter";

import FoldedNote from "@/components/FoldedNote";
const VERSES: Record<string, { ref: string; text: string }[]> = {
  Anxiety: [
    { ref: "Philippians 4:6-7", text: "Be anxious for nothing, but in everything, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which surpasses all understanding, will guard your hearts and your minds in Christ Jesus." },
    { ref: "1 Peter 5:7", text: "Cast all your anxiety on Him, because He cares for you." },
    { ref: "Matthew 6:34", text: "Therefore do not worry about tomorrow, for tomorrow will worry about itself. Today has enough trouble of its own." },
    { ref: "Isaiah 41:10", text: "Do not fear, for I am with you; do not be afraid, for I am your God. I will strengthen you; I will surely help you; I will uphold you with My right hand of righteousness." },
    { ref: "Psalm 94:19", text: "When anxiety overwhelms me, Your consolation delights my soul." },
  ],
  Hope: [
    { ref: "Romans 15:13", text: "Now may the God of hope fill you with all joy and peace as you believe in Him, so that you may overflow with hope by the power of the Holy Spirit." },
    { ref: "Jeremiah 29:11", text: "For I know the plans I have for you, declares the LORD, plans to prosper you and not to harm you, to give you a future and a hope." },
    { ref: "Romans 8:28", text: "And we know that God works all things together for the good of those who love Him, who are called according to His purpose." },
    { ref: "Hebrews 11:1", text: "Now faith is the assurance of what we hope for and the certainty of what we do not see." },
    { ref: "Lamentations 3:22-23", text: "Because of the loving devotion of the LORD we are not consumed, for His mercies never fail. They are new every morning; great is Your faithfulness!" },
  ],
  Grief: [
    { ref: "Psalm 34:18", text: "The LORD is near to the brokenhearted; He saves the contrite in spirit." },
    { ref: "Revelation 21:4", text: "“‘He will wipe away every tear from their eyes,’ and there will be no more death or mourning or crying or pain, for the former things have passed away.”" },
    { ref: "Matthew 5:4", text: "Blessed are those who mourn, for they will be comforted." },
    { ref: "Psalm 147:3", text: "He heals the brokenhearted and binds up their wounds." },
    { ref: "2 Corinthians 1:3-4", text: "Blessed be the God and Father of our Lord Jesus Christ, the Father of compassion and the God of all comfort, who comforts us in all our troubles, so that we can comfort those in any trouble with the comfort we ourselves have received from God." },
  ],
  Courage: [
    { ref: "Joshua 1:9", text: "“Have I not commanded you to be strong and courageous? Do not be afraid; do not be discouraged, for the LORD your God is with you wherever you go.”" },
    { ref: "Deuteronomy 31:6", text: "“Be strong and courageous; do not be afraid or terrified of them, for it is the LORD your God who goes with you; He will never leave you nor forsake you.”" },
    { ref: "2 Timothy 1:7", text: "For God has not given us a spirit of fear, but of power, love, and self-control." },
    { ref: "Psalm 27:1", text: "The LORD is my light and my salvation—whom shall I fear? The LORD is the stronghold of my life—whom shall I dread?" },
    { ref: "Isaiah 43:2", text: "When you pass through the waters, I will be with you; and when you go through the rivers, they will not overwhelm you. When you walk through the fire, you will not be scorched; the flames will not set you ablaze." },
  ],
  Forgiveness: [
    { ref: "Ephesians 4:32", text: "Be kind and tenderhearted to one another, forgiving each other just as in Christ God forgave you." },
    { ref: "Colossians 3:13", text: "Bear with one another and forgive any complaint you may have against someone else. Forgive as the Lord forgave you." },
    { ref: "1 John 1:9", text: "If we confess our sins, He is faithful and just to forgive us our sins and to cleanse us from all unrighteousness." },
    { ref: "Matthew 6:14-15", text: "For if you forgive men their trespasses, your heavenly Father will also forgive you. But if you do not forgive men their trespasses, neither will your Father forgive yours." },
    { ref: "Psalm 103:12", text: "As far as the east is from the west, so far has He removed our transgressions from us." },
  ],
  Strength: [
    { ref: "Philippians 4:13", text: "I can do all things through Christ who gives me strength." },
    { ref: "Isaiah 40:31", text: "But those who wait upon the LORD will renew their strength; they will mount up with wings like eagles; they will run and not grow weary, they will walk and not faint." },
    { ref: "Psalm 46:1", text: "God is our refuge and strength, an ever-present help in times of trouble." },
    { ref: "2 Corinthians 12:9", text: "But He said to me, “My grace is sufficient for you, for My power is perfected in weakness.” Therefore I will boast all the more gladly in my weaknesses, so that the power of Christ may rest on me." },
    { ref: "Nehemiah 8:10", text: "Then Nehemiah told them, “Go and eat what is rich, drink what is sweet, and send out portions to those who have nothing prepared, since today is holy to our Lord. Do not grieve, for the joy of the LORD is your strength.”" },
  ],
  Peace: [
    { ref: "John 14:27", text: "Peace I leave with you; My peace I give to you. I do not give to you as the world gives. Do not let your hearts be troubled; do not be afraid." },
    { ref: "Isaiah 26:3", text: "You will keep in perfect peace the steadfast of mind, because he trusts in You." },
    { ref: "Psalm 29:11", text: "The LORD gives His people strength; the LORD blesses His people with peace." },
    { ref: "Romans 8:6", text: "The mind of the flesh is death, but the mind of the Spirit is life and peace." },
    { ref: "Colossians 3:15", text: "Let the peace of Christ rule in your hearts, for to this you were called as members of one body. And be thankful." },
  ],
  Wisdom: [
    { ref: "James 1:5", text: "Now if any of you lacks wisdom, he should ask God, who gives generously to all without finding fault, and it will be given to him." },
    { ref: "Proverbs 3:5-6", text: "Trust in the LORD with all your heart, and lean not on your own understanding; in all your ways acknowledge Him, and He will make your paths straight." },
    { ref: "Proverbs 9:10", text: "The fear of the LORD is the beginning of wisdom, and knowledge of the Holy One is understanding." },
    { ref: "Colossians 2:2-3", text: "that they may be encouraged in heart, knit together in love, and filled with the full riches of complete understanding, so that they may know the mystery of God, namely Christ, in whom are hidden all the treasures of wisdom and knowledge." },
    { ref: "Psalm 119:105", text: "Your word is a lamp to my feet and a light to my path." },
  ],
  Marriage: [
    { ref: "Ephesians 5:25", text: "Husbands, love your wives, just as Christ loved the church and gave Himself up for her" },
    { ref: "1 Corinthians 13:4-7", text: "Love is patient, love is kind. It does not envy, it does not boast, it is not proud. It is not rude, it is not self-seeking, it is not easily angered, it keeps no account of wrongs. Love takes no pleasure in evil, but rejoices in the truth. It bears all things, believes all things, hopes all things, endures all things." },
    { ref: "Ecclesiastes 4:9-10", text: "Two are better than one, because they have a good return for their labor. For if one falls down, his companion can lift him up; but pity the one who falls without another to help him up!" },
    { ref: "Genesis 2:24", text: "For this reason a man will leave his father and mother and be united to his wife, and they will become one flesh." },
    { ref: "Colossians 3:14", text: "And over all these virtues put on love, which is the bond of perfect unity." },
  ],
  Guidance: [
    { ref: "Proverbs 16:9", text: "A man’s heart plans his course, but the LORD determines his steps." },
    { ref: "Psalm 32:8", text: "I will instruct you and teach you the way you should go; I will give you counsel and watch over you." },
    { ref: "Isaiah 30:21", text: "And whether you turn to the right or to the left, your ears will hear this command behind you: “This is the way. Walk in it.”" },
    { ref: "Psalm 37:5", text: "Commit your way to the LORD; trust in Him, and He will do it." },
    { ref: "Romans 12:2", text: "Do not be conformed to this world, but be transformed by the renewing of your mind. Then you will be able to test and approve what is the good, pleasing, and perfect will of God." },
  ],
  Loneliness: [
    { ref: "Psalm 68:6", text: "God settles the lonely in families; He leads the prisoners out to prosperity, but the rebellious dwell in a sun-scorched land." },
    { ref: "Deuteronomy 31:8", text: "“The LORD Himself goes before you; He will be with you. He will never leave you nor forsake you. Do not be afraid or discouraged.”" },
    { ref: "Psalm 25:16-17", text: "Turn to me and be gracious, for I am lonely and afflicted. The troubles of my heart increase; free me from my distress." },
    { ref: "Matthew 28:20", text: "“and teaching them to obey all that I have commanded you. And surely I am with you always, even to the end of the age.”" },
    { ref: "Psalm 139:7-10", text: "Where can I go to escape Your Spirit? Where can I flee from Your presence? If I ascend to the heavens, You are there; if I make my bed in Sheol, You are there. If I rise on the wings of the dawn, if I settle by the farthest sea, even there Your hand will guide me; Your right hand will hold me fast." },
  ],
  Temptation: [
    { ref: "1 Corinthians 10:13", text: "No temptation has seized you except what is common to man. And God is faithful; He will not let you be tempted beyond what you can bear. But when you are tempted, He will also provide an escape, so that you can stand up under it." },
    { ref: "James 1:12", text: "Blessed is the man who perseveres under trial, because when he has stood the test, he will receive the crown of life that God has promised to those who love Him." },
    { ref: "Hebrews 4:15-16", text: "For we do not have a high priest who is unable to sympathize with our weaknesses, but we have one who was tempted in every way that we are, yet was without sin. Let us then approach the throne of grace with confidence, so that we may receive mercy and find grace to help us in our time of need." },
    { ref: "Matthew 26:41", text: "“Watch and pray so that you will not enter into temptation. For the spirit is willing, but the body is weak.”" },
    { ref: "James 4:7", text: "Submit yourselves, then, to God. Resist the devil, and he will flee from you." },
  ],
  Identity: [
    { ref: "2 Corinthians 5:17", text: "Therefore if anyone is in Christ, he is a new creation. The old has passed away. Behold, the new has come!" },
    { ref: "Ephesians 2:10", text: "For we are God’s workmanship, created in Christ Jesus to do good works, which God prepared in advance as our way of life." },
    { ref: "1 Peter 2:9", text: "But you are a chosen people, a royal priesthood, a holy nation, a people for God’s own possession, to proclaim the virtues of Him who called you out of darkness into His marvelous light." },
    { ref: "Galatians 2:20", text: "I have been crucified with Christ, and I no longer live, but Christ lives in me. The life I live in the body, I live by faith in the Son of God, who loved me and gave Himself up for me." },
    { ref: "Psalm 139:14", text: "I praise You, for I am fearfully and wonderfully made. Marvelous are Your works, and I know this very well." },
  ],
  Purpose: [
    { ref: "Jeremiah 1:5", text: "“Before I formed you in the womb I knew you, and before you were born I set you apart and appointed you as a prophet to the nations.”" },
    { ref: "Ephesians 1:11", text: "In Him we were also chosen as God’s own, having been predestined according to the plan of Him who works out everything by the counsel of His will." },
    { ref: "Philippians 1:6", text: "being confident of this, that He who began a good work in you will carry it on to completion until the day of Christ Jesus." },
    { ref: "Proverbs 19:21", text: "Many plans are in a man’s heart, but the purpose of the LORD will prevail." },
    { ref: "Romans 8:28", text: "And we know that God works all things together for the good of those who love Him, who are called according to His purpose." },
  ],
  Anger: [
    { ref: "James 1:19-20", text: "My beloved brothers, understand this: Everyone should be quick to listen, slow to speak, and slow to anger, for man’s anger does not bring about the righteousness that God desires." },
    { ref: "Proverbs 15:1", text: "A gentle answer turns away wrath, but a harsh word stirs up anger." },
    { ref: "Ephesians 4:26-27", text: "“Be angry, yet do not sin.” Do not let the sun set upon your anger, and do not give the devil a foothold." },
    { ref: "Proverbs 14:29", text: "A patient man has great understanding, but a quick-tempered man promotes folly." },
    { ref: "Psalm 37:8", text: "Refrain from anger and abandon wrath; do not fret—it can only bring harm." },
  ],
  Jealousy: [
    { ref: "Proverbs 14:30", text: "A tranquil heart is life to the body, but envy rots the bones." },
    { ref: "Galatians 5:26", text: "Let us not become conceited, provoking and envying one another." },
    { ref: "James 3:16", text: "For where jealousy and selfish ambition exist, there will be disorder and every evil practice." },
    { ref: "1 Corinthians 13:4", text: "Love is patient, love is kind. It does not envy, it does not boast, it is not proud." },
    { ref: "Psalm 37:1-4", text: "Do not fret over those who do evil; do not envy those who do wrong. For they wither quickly like grass and wilt like tender plants. Trust in the LORD and do good; dwell in the land and cultivate faithfulness. Delight yourself in the LORD, and He will give you the desires of your heart." },
  ],
  Depression: [
    { ref: "Psalm 42:11", text: "Why are you downcast, O my soul? Why the unease within me? Put your hope in God, for I will yet praise Him, my Savior and my God." },
    { ref: "Psalm 40:1-2", text: "I waited patiently for the LORD; He inclined to me and heard my cry. He lifted me up from the pit of despair, out of the miry clay; He set my feet upon a rock, and made my footsteps firm." },
    { ref: "Isaiah 61:3", text: "So they will be called oaks of righteousness, the planting of the LORD, that He may be glorified." },
    { ref: "Psalm 34:17-18", text: "The righteous cry out, and the LORD hears; He delivers them from all their troubles. The LORD is near to the brokenhearted; He saves the contrite in spirit." },
    { ref: "Romans 8:38-39", text: "For I am convinced that neither death nor life, neither angels nor principalities, neither the present nor the future, nor any powers, neither height nor depth, nor anything else in all creation, will be able to separate us from the love of God that is in Christ Jesus our Lord." },
  ],
  Parenting: [
    { ref: "Proverbs 22:6", text: "Train up a child in the way he should go, and when he is old he will not depart from it." },
    { ref: "Deuteronomy 6:6-7", text: "These words I am commanding you today are to be upon your hearts. And you shall teach them diligently to your children and speak of them when you sit at home and when you walk along the road, when you lie down and when you get up." },
    { ref: "Psalm 127:3", text: "Children are indeed a heritage from the LORD, and the fruit of the womb is His reward." },
    { ref: "Ephesians 6:4", text: "Fathers, do not provoke your children to wrath; instead, bring them up in the discipline and instruction of the Lord." },
    { ref: "3 John 1:4", text: "I have no greater joy than to hear that my children are walking in the truth." },
  ],
  "Work & Vocation": [
    { ref: "Colossians 3:23-24", text: "Whatever you do, work at it with your whole being, for the Lord and not for men, because you know that you will receive an inheritance from the Lord as your reward. It is the Lord Christ you are serving." },
    { ref: "Proverbs 16:3", text: "Commit your works to the LORD and your plans will be achieved." },
    { ref: "Genesis 2:15", text: "Then the LORD God took the man and placed him in the Garden of Eden to cultivate and keep it." },
    { ref: "Ecclesiastes 9:10", text: "Whatever you find to do with your hands, do it with all your might, for in Sheol, where you are going, there is no work or planning or knowledge or wisdom." },
    { ref: "1 Corinthians 10:31", text: "So whether you eat or drink or whatever you do, do it all to the glory of God." },
  ],
  "End Times": [
    { ref: "Revelation 21:1-2", text: "Then I saw a new heaven and a new earth, for the first heaven and earth had passed away, and the sea was no more. I saw the holy city, the new Jerusalem, coming down out of heaven from God, prepared as a bride adorned for her husband." },
    { ref: "1 Thessalonians 4:16-17", text: "For the Lord Himself will descend from heaven with a loud command, with the voice of an archangel, and with the trumpet of God, and the dead in Christ will be the first to rise. After that, we who are alive and remain will be caught up together with them in the clouds to meet the Lord in the air. And so we will always be with the Lord." },
    { ref: "Matthew 24:42", text: "Therefore keep watch, because you do not know the day on which your Lord will come." },
    { ref: "2 Peter 3:13", text: "But in keeping with God’s promise, we are looking forward to a new heaven and a new earth, where righteousness dwells." },
    { ref: "Revelation 22:12", text: "“Behold, I am coming soon, and My reward is with Me, to give to each one according to what he has done.”" },
  ],
};

const TOPICS = Object.keys(VERSES);

export default function VerseFinder() {
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [shared, setShared] = useState<string | null>(null);
  const [copyFailed, setCopyFailed] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState("");
  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites("livewell-saved-verses");

  // Daily Verse — cycles through all verses by day of year. Read the clock once
  // in a lazy initializer (not during render) so it stays a pure component.
  const [dailyVerse] = useState(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const allVerses = Object.values(VERSES).flat();
    return allVerses[dayOfYear % allVerses.length];
  });

  // Filter topics by search input
  const filteredTopics = useMemo(() => {
    if (!searchFilter.trim()) return TOPICS;
    return TOPICS.filter((t) => t.toLowerCase().includes(searchFilter.toLowerCase()));
  }, [searchFilter]);

  const handleToggleSave = (ref: string, text: string) => {
    const id = `verse-${ref}`;
    if (isFavorite(id)) {
      removeFavorite(id);
    } else {
      addFavorite({ id, type: "verse", content: { ref, text } });
    }
  };

  const handleCopy = async (ref: string, text: string) => {
    const ok = await copyToClipboard(`${ref} — ${text}`);
    if (!ok) {
      setCopyFailed(ref);
      return;
    }
    setCopyFailed(null);
    setCopied(ref);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleShare = async (ref: string, text: string) => {
    const shareText = `${ref} — ${text} — via LiveWell (readlivewell.com/tools/verse-finder)`;
    const ok = await copyToClipboard(shareText);
    if (!ok) {
      setCopyFailed(ref);
      return;
    }
    setCopyFailed(null);
    setShared(ref);
    setTimeout(() => setShared(null), 2000);
  };

  return (
    <Layout>
      <SEOMeta
        title="Bible Verse Finder: Verses by Topic"
        description="Find Bible verses by topic. Search for Scripture on anxiety, hope, grief, courage, forgiveness, marriage, wisdom, and more."
        keywords="Bible verse finder, scripture by topic, Bible verses for anxiety, Bible verses for hope, topical Bible search"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Bible Verse Finder",
          description: "Find curated Bible verses organized by life topic and emotion.",
          url: "https://readlivewell.com/tools/verse-finder",
          applicationCategory: "ReligiousApp",
          offers: { "@type": "Offer", price: "0" },
        }}
      />
      <FoldedNote id="verse-finder" />

      <InnerHead path="/tools/verse-finder" title="Bible Verse Finder" line={<>Select a topic and find Scripture for the season you are in. The line shown is the part that bears on the topic. Tap any reference to read the whole passage in context. For the fuller treatment, the world a verse was written in and how the church has read it, see <Link href="/tools/wisdom-finder" >Wisdom for All of Life</Link>.</>} plate="book">
        {favorites.length > 0 && (
          <p className="pg-head__lede">
            <Link href="/tools/saved" className="btn--text">
              Saved Verses ({favorites.length})
            </Link>
          </p>
        )}
      </InnerHead>

      {/* Daily Verse */}
      <section style={{ padding: "var(--s-4) var(--gutter) 0", background: "var(--paper)" }}>
        <div className="wrap" style={{ maxWidth: "900px" }}>
          <div style={{
            padding: "var(--s-3)",
            background: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: "10px",
            borderLeft: "4px solid var(--gold)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px" }}>
              <Sun size={16} style={{ color: "var(--mustard-text)" }} />
              <span style={{ fontSize: "13px", fontWeight: 700, letterSpacing: "0.18em", color: "var(--mustard-text)", fontFamily: "var(--U)", textTransform: "uppercase" }}>
                Verse of the Day
              </span>
            </div>
            <Link href={`/theology/passage?ref=${encodeURIComponent(dailyVerse.ref)}`} style={{ fontSize: "14px", fontWeight: 700, color: "var(--mustard-text)", fontFamily: "var(--U)", display: "block", marginBottom: "8px", textDecoration: "none" }}>
              {dailyVerse.ref} →
            </Link>
            <p style={{ fontSize: "16px", lineHeight: 1.8, color: "var(--ink)", fontFamily: "var(--B)", fontStyle: "italic", margin: "0 0 12px" }}>
              {dailyVerse.text}
            </p>
            <ScriptureNote rendering="bsb" />
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "16px" }}>
              <button
                onClick={() => handleCopy(dailyVerse.ref, dailyVerse.text)}
                aria-live="polite"
                style={{ display: "flex", alignItems: "center", gap: "4px", padding: "6px 14px", minHeight: "44px", background: "var(--cream)", border: "1px solid var(--border)", borderRadius: "4px", fontSize: "14px", fontFamily: "var(--U)", fontWeight: 600, color: "var(--ink3)", cursor: "pointer" }}
              >
                {copied === dailyVerse.ref ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
              </button>
              <button
                onClick={() => handleShare(dailyVerse.ref, dailyVerse.text)}
                aria-live="polite"
                style={{ display: "flex", alignItems: "center", gap: "4px", padding: "6px 14px", minHeight: "44px", background: "var(--cream)", border: "1px solid var(--border)", borderRadius: "4px", fontSize: "14px", fontFamily: "var(--U)", fontWeight: 600, color: "var(--ink3)", cursor: "pointer" }}
              >
                {shared === dailyVerse.ref ? <><Check size={12} /> Copied</> : <><Share2 size={12} /> Share</>}
              </button>
            </div>
            {copyFailed === dailyVerse.ref && (
              <p role="status" style={{ fontFamily: "var(--U)", fontSize: "14px", color: "var(--ink3)", margin: "10px 0 0" }}>
                Copy failed — select and copy manually.
              </p>
            )}
          </div>
        </div>
      </section>

      <section style={{ padding: "var(--s-5) var(--gutter)", background: "var(--paper)" }}>
        <div className="wrap" style={{ maxWidth: "900px" }}>
          {/* Search / Filter */}
          <div style={{ position: "relative", marginBottom: "20px" }}>
            <Search size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--ink3)", pointerEvents: "none" }} />
            <input
              type="text"
              aria-label="Filter topics"
              placeholder="Filter topics…"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 16px 12px 40px",
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "6px",
                fontSize: "14px",
                fontFamily: "var(--B)",
                color: "var(--ink)",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 140px), 1fr))", gap: "12px", marginBottom: "40px" }}>
            {filteredTopics.map((topic) => (
              <button
                key={topic}
                onClick={() => setSelected(topic)}
                aria-pressed={selected === topic}
                style={{
                  padding: "14px 16px",
                  background: selected === topic ? "var(--gold)" : "var(--card)",
                  color: selected === topic ? "var(--ink)" : "var(--ink2)",
                  border: `1px solid ${selected === topic ? "var(--gold)" : "var(--border)"}`,
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: 600,
                  fontFamily: "var(--U)",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                {topic}
              </button>
            ))}
          </div>

          {selected && VERSES[selected] && (
            <div>
              <h2 style={{ fontSize: "24px", fontWeight: 600, fontFamily: "var(--F)", color: "var(--ink)", marginBottom: "24px" }}>
                <BookOpen size={20} style={{ display: "inline", marginRight: "8px", color: "var(--mustard-text)" }} />
                Verses on {selected}
              </h2>
              <ScriptureNote rendering="bsb" />
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {VERSES[selected].map((v) => (
                  <div key={v.ref} style={{ padding: "24px", background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", borderLeft: "4px solid var(--gold)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "12px" }}>
                      <Link href={`/theology/passage?ref=${encodeURIComponent(v.ref)}`} style={{ fontSize: "14px", fontWeight: 700, color: "var(--mustard-text)", fontFamily: "var(--U)", textDecoration: "none" }}>{v.ref} →</Link>
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                        <button
                          onClick={() => handleCopy(v.ref, v.text)}
                          aria-live="polite"
                          style={{ display: "flex", alignItems: "center", gap: "4px", padding: "6px 10px", minHeight: "44px", background: "var(--cream)", border: "1px solid var(--border)", borderRadius: "4px", fontSize: "14px", fontFamily: "var(--U)", fontWeight: 600, color: "var(--ink3)", cursor: "pointer" }}
                        >
                          {copied === v.ref ? <><Check size={12} /> Copied</> : <><Copy size={12} /> Copy</>}
                        </button>
                        <button
                          onClick={() => handleShare(v.ref, v.text)}
                          aria-live="polite"
                          style={{ display: "flex", alignItems: "center", gap: "4px", padding: "6px 10px", minHeight: "44px", background: "var(--cream)", border: "1px solid var(--border)", borderRadius: "4px", fontSize: "14px", fontFamily: "var(--U)", fontWeight: 600, color: "var(--ink3)", cursor: "pointer" }}
                        >
                          {shared === v.ref ? <><Check size={12} /> Copied</> : <><Share2 size={12} /> Share</>}
                        </button>
                        <button
                          onClick={() => handleToggleSave(v.ref, v.text)}
                          aria-pressed={isFavorite(`verse-${v.ref}`)}
                          style={{
                            display: "flex", alignItems: "center", gap: "4px",
                            padding: "6px 10px", minHeight: "44px", background: isFavorite(`verse-${v.ref}`) ? "var(--gold)" : "var(--cream)",
                            border: `1px solid ${isFavorite(`verse-${v.ref}`) ? "var(--gold)" : "var(--border)"}`,
                            borderRadius: "4px", fontSize: "14px", fontFamily: "var(--U)",
                            fontWeight: 600,
                            color: isFavorite(`verse-${v.ref}`) ? "var(--charcoal)" : "var(--ink3)",
                            cursor: "pointer", transition: "all 0.2s",
                          }}
                          title={isFavorite(`verse-${v.ref}`) ? "Remove from saved" : "Save verse"}
                        >
                          <Heart size={12} fill={isFavorite(`verse-${v.ref}`) ? "var(--charcoal)" : "none"} />
                          {isFavorite(`verse-${v.ref}`) ? "Saved" : "Save"}
                        </button>
                      </div>
                    </div>
                    {copyFailed === v.ref && (
                      <p role="status" style={{ fontFamily: "var(--U)", fontSize: "14px", color: "var(--ink3)", margin: "0 0 10px" }}>
                        Copy failed — select and copy manually.
                      </p>
                    )}
                    <p style={{ fontSize: "16px", lineHeight: 1.8, color: "var(--ink)", fontFamily: "var(--B)", fontStyle: "italic" }}>
                      {v.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!selected && filteredTopics.length === 0 && (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--ink3)" }}>
              <Search size={48} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
              <p style={{ fontFamily: "var(--B)", fontSize: "16px" }}>No topics match "{searchFilter}"</p>
            </div>
          )}

          {!selected && filteredTopics.length > 0 && (
            <div style={{ textAlign: "center", padding: "40px", color: "var(--ink3)" }}>
              <BookOpen size={48} style={{ margin: "0 auto 16px", opacity: 0.3 }} />
              <p style={{ fontFamily: "var(--B)", fontSize: "16px" }}>Select a topic above to find verses</p>
            </div>
          )}
        </div>
      </section>
    </Layout>
  );
}
