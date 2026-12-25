/**
 * Proverbs in 31 Days (/tools/proverbs-31) — a chapter of Proverbs a day,
 * matched to the date, the way the wisdom tradition has read it for centuries.
 * Each day carries a theme, a couple of verses worth knowing by heart, and a
 * reflection prompt that runs the chapter into a real decision. Defaults to
 * today's date. Static content. Pairs with /life/wisdom-for-all-of-life.
 */
import Layout from "@/components/Layout";
import { SEOMeta } from "@/components/SEOMeta";
import InnerHead from "@/components/art/InnerHead";
import { useState } from "react";
import { Link } from "wouter";
import { ChevronLeft, ChevronRight } from "lucide-react";
import ScriptureNote from "@/components/ScriptureNote";
import { RemindMe } from "@/components/RemindMe";

const wrap = { maxWidth: "var(--w-default)", margin: "0 auto" } as const;

interface Day {
  day: number;
  theme: string;
  verses: { ref: string; text: string }[];
  prompt: string;
}

const DAYS: Day[] = [
  { day: 1, theme: "The beginning of wisdom", verses: [{ ref: "Proverbs 1:7", text: "The fear of the LORD is the beginning of knowledge, but fools despise wisdom and discipline." }, { ref: "Proverbs 1:33", text: "“But whoever listens to me will dwell in safety, secure from the fear of evil.”" }], prompt: "Where am I leaning on cleverness instead of the fear of the Lord." },
  { day: 2, theme: "The search for wisdom", verses: [{ ref: "Proverbs 2:4-5", text: "if you seek it like silver and search it out like hidden treasure, then you will discern the fear of the LORD and discover the knowledge of God." }, { ref: "Proverbs 2:6", text: "For the LORD gives wisdom; from His mouth come knowledge and understanding." }], prompt: "Am I seeking wisdom like treasure, or waiting for it to fall in my lap." },
  { day: 3, theme: "Trust the Lord, not yourself", verses: [{ ref: "Proverbs 3:5-6", text: "Trust in the LORD with all your heart, and lean not on your own understanding; in all your ways acknowledge Him, and He will make your paths straight." }, { ref: "Proverbs 3:9", text: "Honor the LORD with your wealth and with the firstfruits of all your harvest." }], prompt: "What decision am I leaning on my own understanding for right now." },
  { day: 4, theme: "Guard your heart", verses: [{ ref: "Proverbs 4:23", text: "Guard your heart with all diligence, for from it flow springs of life." }, { ref: "Proverbs 4:7", text: "Wisdom is supreme; so acquire wisdom. And whatever you may acquire, gain understanding." }], prompt: "What am I letting into my heart that is shaping me without my noticing." },
  { day: 5, theme: "Faithfulness at home", verses: [{ ref: "Proverbs 5:18-19", text: "May your fountain be blessed, and may you rejoice in the wife of your youth: A loving doe, a graceful fawn—may her breasts satisfy you always; may you be captivated by her love forever." }, { ref: "Proverbs 5:21", text: "For a man’s ways are before the eyes of the LORD, and the LORD examines all his paths." }], prompt: "Where do I need to tend faithfulness rather than wander toward what glitters." },
  { day: 6, theme: "The sluggard and the ant", verses: [{ ref: "Proverbs 6:6", text: "Walk in the manner of the ant, O slacker; observe its ways and become wise." }, { ref: "Proverbs 6:10-11", text: "A little sleep, a little slumber, a little folding of the hands to rest, and poverty will come upon you like a robber, and need like a bandit." }], prompt: "Where am I telling myself a little more delay will not cost me." },
  { day: 7, theme: "The trap of desire", verses: [{ ref: "Proverbs 7:2-3", text: "Keep my commandments and live; guard my teachings as the apple of your eye. Tie them to your fingers; write them on the tablet of your heart." }, { ref: "Proverbs 7:25", text: "Do not let your heart turn aside to her ways; do not stray into her paths." }], prompt: "What path am I tempted to wander down that I know ends badly." },
  { day: 8, theme: "Wisdom calls aloud", verses: [{ ref: "Proverbs 8:11", text: "For wisdom is more precious than rubies, and nothing you desire compares with her." }, { ref: "Proverbs 8:35", text: "For whoever finds me finds life and obtains the favor of the LORD." }], prompt: "Do I treat wisdom as more valuable than the things I actually chase." },
  { day: 9, theme: "Two invitations", verses: [{ ref: "Proverbs 9:10", text: "The fear of the LORD is the beginning of wisdom, and knowledge of the Holy One is understanding." }, { ref: "Proverbs 9:6", text: "“Leave your folly behind, and you will live; walk in the way of understanding.”" }], prompt: "Which voice am I answering today, wisdom's or folly's." },
  { day: 10, theme: "The restrained mouth", verses: [{ ref: "Proverbs 10:19", text: "When words are many, sin is unavoidable, but he who restrains his lips is wise." }, { ref: "Proverbs 10:12", text: "Hatred stirs up dissension, but love covers all transgressions." }], prompt: "Where do I need fewer words and more love today." },
  { day: 11, theme: "Generosity enriches", verses: [{ ref: "Proverbs 11:24-25", text: "One gives freely, yet gains even more; another withholds what is right, only to become poor. A generous soul will prosper, and he who refreshes others will himself be refreshed." }, { ref: "Proverbs 11:2", text: "When pride comes, disgrace follows, but with humility comes wisdom." }], prompt: "Where is my hand closed that God is asking me to open." },
  { day: 12, theme: "Words that heal", verses: [{ ref: "Proverbs 12:18", text: "Speaking rashly is like a piercing sword, but the tongue of the wise brings healing." }, { ref: "Proverbs 12:25", text: "Anxiety weighs down the heart of a man, but a good word cheers it up." }], prompt: "Whose heart could a good word from me lift today." },
  { day: 13, theme: "Slow and steady", verses: [{ ref: "Proverbs 13:11", text: "Dishonest wealth will dwindle, but what is earned through hard work will be multiplied." }, { ref: "Proverbs 13:20", text: "He who walks with the wise will become wise, but the companion of fools will be destroyed." }], prompt: "Who am I walking with, and is it making me wiser or not." },
  { day: 14, theme: "The way that seems right", verses: [{ ref: "Proverbs 14:12", text: "There is a way that seems right to a man, but its end is the way of death." }, { ref: "Proverbs 14:29", text: "A patient man has great understanding, but a quick-tempered man promotes folly." }], prompt: "Where does my gut feel right but might be leading me wrong." },
  { day: 15, theme: "A gentle answer", verses: [{ ref: "Proverbs 15:1", text: "A gentle answer turns away wrath, but a harsh word stirs up anger." }, { ref: "Proverbs 15:13", text: "A joyful heart makes a cheerful countenance, but sorrow of the heart crushes the spirit." }], prompt: "In which conversation can I test the gentle answer this week." },
  { day: 16, theme: "The Lord directs the steps", verses: [{ ref: "Proverbs 16:9", text: "A man’s heart plans his course, but the LORD determines his steps." }, { ref: "Proverbs 16:32", text: "He who is slow to anger is better than a warrior, and he who controls his temper is greater than one who captures a city." }], prompt: "What plan do I need to hold with an open hand before the Lord." },
  { day: 17, theme: "A friend loves at all times", verses: [{ ref: "Proverbs 17:17", text: "A friend loves at all times, and a brother is born for adversity." }, { ref: "Proverbs 17:22", text: "A joyful heart is good medicine, but a broken spirit dries up the bones." }], prompt: "Which friend do I need to show up for in their hard season." },
  { day: 18, theme: "The power of the tongue", verses: [{ ref: "Proverbs 18:21", text: "Life and death are in the power of the tongue, and those who love it will eat its fruit." }, { ref: "Proverbs 18:24", text: "A man of many companions may come to ruin, but there is a friend who stays closer than a brother." }], prompt: "Are my words this week dealing out more life or more death." },
  { day: 19, theme: "Patience and the poor", verses: [{ ref: "Proverbs 19:11", text: "A man’s insight gives him patience, and his virtue is to overlook an offense." }, { ref: "Proverbs 19:17", text: "Kindness to the poor is a loan to the LORD, and He will repay the lender." }], prompt: "What offense could I choose to overlook rather than nurse." },
  { day: 20, theme: "Honesty and self-control", verses: [{ ref: "Proverbs 20:1", text: "Wine is a mocker, strong drink is a brawler, and whoever is led astray by them is not wise." }, { ref: "Proverbs 20:3", text: "It is honorable for a man to resolve a dispute, but any fool will quarrel." }], prompt: "Which appetite or quarrel do I need to keep aloof from." },
  { day: 21, theme: "The Lord weighs the heart", verses: [{ ref: "Proverbs 21:2", text: "All a man’s ways seem right to him, but the LORD weighs the heart." }, { ref: "Proverbs 21:3", text: "To do righteousness and justice is more desirable to the LORD than sacrifice." }], prompt: "Where am I justifying myself when the Lord is weighing my heart." },
  { day: 22, theme: "A good name", verses: [{ ref: "Proverbs 22:1", text: "A good name is more desirable than great riches; favor is better than silver and gold." }, { ref: "Proverbs 22:6", text: "Train up a child in the way he should go, and when he is old he will not depart from it." }], prompt: "Am I building a good name or just chasing what money can buy." },
  { day: 23, theme: "Do not wear yourself out for wealth", verses: [{ ref: "Proverbs 23:4-5", text: "Do not wear yourself out to get rich; be wise enough to restrain yourself. When you glance at wealth, it disappears, for it makes wings for itself and flies like an eagle to the sky." }, { ref: "Proverbs 23:17", text: "Do not let your heart envy sinners, but always continue in the fear of the LORD." }], prompt: "What am I wearing myself out for that will sprout wings and fly away." },
  { day: 24, theme: "Wisdom builds a house", verses: [{ ref: "Proverbs 24:3-4", text: "By wisdom a house is built and by understanding it is established; through knowledge its rooms are filled with every precious and beautiful treasure." }, { ref: "Proverbs 24:16", text: "For though a righteous man may fall seven times, he still gets up; but the wicked stumble in bad times." }], prompt: "Where do I need to get back up rather than stay down after a fall." },
  { day: 25, theme: "Restraint and the right word", verses: [{ ref: "Proverbs 25:11", text: "A word fitly spoken is like apples of gold in settings of silver." }, { ref: "Proverbs 25:28", text: "Like a city whose walls are broken down is a man who does not control his temper." }], prompt: "Where are my walls down, and what self-control needs rebuilding." },
  { day: 26, theme: "The fool and the gossip", verses: [{ ref: "Proverbs 26:11", text: "As a dog returns to its vomit, so a fool repeats his folly." }, { ref: "Proverbs 26:20", text: "Without wood, a fire goes out; without gossip, a conflict ceases." }], prompt: "What folly do I keep returning to, and what gossip can I starve of fuel." },
  { day: 27, theme: "Faithful wounds of a friend", verses: [{ ref: "Proverbs 27:6", text: "The wounds of a friend are faithful, but the kisses of an enemy are deceitful." }, { ref: "Proverbs 27:17", text: "As iron sharpens iron, so one man sharpens another." }], prompt: "Whose honest correction have I been avoiding because it stings." },
  { day: 28, theme: "The bold and the honest", verses: [{ ref: "Proverbs 28:13", text: "He who conceals his sins will not prosper, but whoever confesses and renounces them will find mercy." }, { ref: "Proverbs 28:1", text: "The wicked flee when no one pursues, but the righteous are as bold as a lion." }], prompt: "What am I concealing that I need to confess and forsake." },
  { day: 29, theme: "The fear of man", verses: [{ ref: "Proverbs 29:25", text: "The fear of man is a snare, but whoever trusts in the LORD is set securely on high." }, { ref: "Proverbs 29:11", text: "A fool vents all his anger, but a wise man holds it back." }], prompt: "Whose approval am I afraid of losing more than I fear the Lord." },
  { day: 30, theme: "Agur's prayer for enough", verses: [{ ref: "Proverbs 30:8-9", text: "Keep falsehood and deceitful words far from me. Give me neither poverty nor riches; feed me with the bread that is my portion. Otherwise, I may have too much and deny You, saying, ‘Who is the LORD?’ Or I may become poor and steal, profaning the name of my God." }, { ref: "Proverbs 30:5", text: "Every word of God is flawless; He is a shield to those who take refuge in Him." }], prompt: "What is enough for me, and have I ever actually named it." },
  { day: 31, theme: "Wisdom embodied", verses: [{ ref: "Proverbs 31:30", text: "Charm is deceptive and beauty is fleeting, but a woman who fears the LORD is to be praised." }, { ref: "Proverbs 31:26", text: "She opens her mouth with wisdom, and faithful instruction is on her tongue." }], prompt: "What would it look like for the fear of the Lord to be embodied in my ordinary work this week." },
];

function todayDay(): number {
  const d = new Date().getDate();
  return Math.min(31, Math.max(1, d));
}

export default function Proverbs31() {
  const [day, setDay] = useState<number>(todayDay());
  const entry = DAYS[day - 1];

  return (
    <Layout>
      <SEOMeta
        title="Proverbs in 31 Days: A Chapter a Day"
        description="A chapter of Proverbs a day, matched to the date. A theme, a verse worth knowing, and a reflection that runs the chapter into a real decision."
        url="https://readlivewell.com/tools/proverbs-31"
      />

      <InnerHead path="/tools/proverbs-31" title="Proverbs in 31 days" line="Proverbs has thirty-one chapters and most months have thirty-one days, which makes it simple to read one a day, matched to the date. Do not study it. Live in it, and let one line follow you into the day's decisions." plate="sundial">
        <RemindMe
          title="Proverbs in 31 days"
          details="Today's chapter of Proverbs, matched to the date, with one line to carry into the day."
          href="/tools/proverbs-31"
          freq="DAILY"
          count={31}
          schedule="every day for thirty-one days"
          defaultTime="morning"
        />
      </InnerHead>

      <section style={{ background: "var(--bone)", padding: "var(--s-5) var(--s-4) var(--s-6)" }}>
        <div style={{ ...wrap, maxWidth: "720px" }}>
          {/* Day navigator */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "var(--s-4)" }}>
            <button
              onClick={() => setDay((d) => (d > 1 ? d - 1 : 31))}
              aria-label="Previous day"
              style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "44px", padding: "10px 14px", background: "var(--card)", border: "1px solid rgba(20,17,12,0.12)", fontFamily: "var(--U)", fontWeight: 600, fontSize: "14px", color: "var(--ink)" }}
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontFamily: "var(--U)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.1em", color: "var(--mustard-text)", textTransform: "uppercase" }}>Day {entry.day} of 31</div>
              {day === todayDay() && <div style={{ fontFamily: "var(--U)", fontSize: "11px", color: "var(--ink-muted)" }}>today</div>}
            </div>
            <button
              onClick={() => setDay((d) => (d < 31 ? d + 1 : 1))}
              aria-label="Next day"
              style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "6px", minHeight: "44px", padding: "10px 14px", background: "var(--card)", border: "1px solid rgba(20,17,12,0.12)", fontFamily: "var(--U)", fontWeight: 600, fontSize: "14px", color: "var(--ink)" }}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>

          {/* The day */}
          <div style={{ borderTop: "2px solid var(--mustard)", paddingTop: "var(--s-4)" }}>
            <div style={{ fontFamily: "var(--U)", fontSize: "12px", fontWeight: 600, letterSpacing: "0.08em", color: "var(--mustard-text)", textTransform: "uppercase", marginBottom: "6px" }}>Proverbs {entry.day}</div>
            <h2 style={{ fontFamily: "var(--F)", fontSize: "clamp(26px, 4vw, 38px)", fontWeight: 400, lineHeight: 1.1, letterSpacing: "-0.02em", color: "var(--ink)", marginBottom: "var(--s-4)" }}>{entry.theme}</h2>

            <ScriptureNote rendering="bsb" />
            <div style={{ display: "grid", gap: "10px", marginBottom: "var(--s-4)" }}>
              {entry.verses.map((v) => (
                <div key={v.ref} style={{ background: "var(--card)", borderLeft: "3px solid var(--mustard)", padding: "var(--s-3)" }}>
                  <Link href={`/theology/passage?ref=${encodeURIComponent(v.ref)}`} style={{ display: "inline-block", fontFamily: "var(--U)", fontSize: "12.5px", fontWeight: 600, letterSpacing: "0.06em", color: "var(--mustard-text)", marginBottom: "6px", textDecoration: "none", borderBottom: "1px solid var(--mustard)" }}>{v.ref} →</Link>
                  <div style={{ fontFamily: "var(--B)", fontSize: "17px", lineHeight: 1.65, color: "var(--ink)" }}>{v.text}</div>
                </div>
              ))}
            </div>

            <div style={{ background: "var(--charcoal)", padding: "var(--s-4)", color: "var(--charcoal-fg)" }}>
              <div className="eyebrow" style={{ color: "var(--mustard)", marginBottom: "8px" }}>Carry it into the day</div>
              <p style={{ fontFamily: "var(--F)", fontSize: "20px", lineHeight: 1.45, maxWidth: "52ch" }}>{entry.prompt}</p>
            </div>

            <p style={{ fontFamily: "var(--B)", fontSize: "14px", color: "var(--ink-muted)", marginTop: "var(--s-3)" }}>
              Open your Bible to Proverbs {entry.day} and read the whole chapter slowly. These are only the door.
            </p>
          </div>

          <div style={{ marginTop: "var(--s-5)", borderTop: "1px solid rgba(20,17,12,0.1)", paddingTop: "var(--s-3)", display: "flex", gap: "var(--s-4)", flexWrap: "wrap" }}>
            <Link href="/life/wisdom-for-all-of-life" style={{ fontFamily: "var(--U)", fontWeight: 600, color: "var(--mustard-text)" }}>Read: Wisdom for All of Life</Link>
            <Link href="/tools/bible-on" style={{ fontFamily: "var(--U)", fontWeight: 600, color: "var(--mustard-text)" }}>What the Bible says about</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
