import { writeFileSync } from "node:fs";

// Two flagship essays for the thin pillars, written in the LiveWell long-form
// register. Delivered as unpublished posts so James can preview, tune, publish.

const constantinian = [
`The church did not lose its nerve in a single year. But if you wanted a date, you could do worse than 312.`,
`That October, Constantine marched on the Milvian Bridge and won. According to Eusebius — who is not a neutral witness, who is in fact the emperor's admirer and biographer — he won under a sign: a cross laid over the sun, and the words *in this sign conquer*. Within a decade the faith that had been illegal became favored. Within a lifetime it became the religion of the throne. Within a century, under Theodosius, it became mandatory. The Christians who had refused to drop a pinch of incense on Caesar's altar — who had been fed to lions for that refusal — now had great-grandchildren who could not picture a Caesar who was not Christian.`,
`Something was gained. Something was traded. We have spent seventeen hundred years declining to name the trade.`,
`This is not an argument about politics. It is a question about worship.`,
`William Cavanaugh has spent a career on that question, and his answer is uncomfortable: the modern state did not liberate the church so much as domesticate it. It offered protection, position, a seat near the power — and asked in exchange only that the church's final loyalty be quietly transferred to the nation. Stanley Hauerwas put the same point with less patience. The great achievement of Constantinianism, he said, was to make the church invisible — not by persecuting it but by absorbing it, until being Christian and being a good citizen of the empire meant the same thing, and the gospel had nothing left to say that the culture had not already said louder.`,
`Notice what the bargain does to God. The God of the exodus, who hears slaves and drowns chariots, who in Walter Brueggemann's phrase shatters the royal consciousness — this God becomes useful. He becomes the one who blesses the army before it marches, who sanctifies the borders, who can be relied upon to want what the nation already wants. Brueggemann called the alternative prophetic imagination, and he meant it against exactly this: the imagination of empire, which cannot conceive of a future it does not already control, and which therefore needs a god small enough to manage.`,
`America did not invent civil religion. It perfected it.`,
`Robert Bellah named it in 1967 — a working faith, threaded through the speeches and the holidays and the coinage, not quite Christianity and not quite secular but a third thing, a religion of the nation with the nation as its god. The dates are not ancient. "Under God" entered the Pledge of Allegiance in 1954. "In God We Trust" became the national motto in 1956. Eisenhower is said to have insisted that our form of government makes no sense unless it is founded in a deeply felt religious faith — and then to have added, and I don't care what it is. That last clause is the whole confession. A god who can be any god is a god who asks nothing. He is the god of the empire, and he is on the coins because he has already agreed to the terms.`,
`I am not writing this from outside the room. I grew up with no church and no father, came to Christ out of unbelief, and the first version of the faith handed to me was already fused with the flag — God and country spoken in a single breath, as if the and were the gospel. I believed it for years. I led others into it. When I stand in a sanctuary now and feel the pull to make Jesus the chaplain of something larger and more popular than Jesus, I am not describing a temptation I have escaped. I am describing one I have to refuse on a Tuesday.`,
`Lesslie Newbigin, who gave forty years to India and came home to find England a mission field, saw the cost on the far end. A church wedded to its culture, he wrote, has no hold on that culture at all — it can only echo. It cannot call a nation to repentance when its own identity is borrowed from the nation. The moment the church needs the empire's approval to feel real, it has already lost the one thing that made it worth approving.`,
`Here is the part we do not want. The early Christians were not killed for believing in a god. The empire had gods to spare. They were killed for believing in a king — *kyrios Iēsous*, Jesus is Lord, a sentence with a second, unspoken half: and Caesar is not. They were executed not for their theology but for their treason, and their treason was only that they would not say the empire was ultimate. The blood that built the church was spilled over a refusal we have made optional.`,
`We did not lose that refusal to an enemy. We sold it. We sold it for relevance, for a place at the table, for the comfort of a country that would say our own words back to us. And the receipt has come due in public — in a faith that can fill a stadium for the nation and cannot fill a prayer closet for the kingdom, that knows the anthem by heart and has misplaced the Beatitudes, that carries a cross up the steps of a capitol and does not hear the contradiction.`,
`The cross was never a weapon. It was the thing the empire did to the people it wanted to silence.`,
`A church that cannot tell the difference is not too political. It is not political enough. It has a king it has agreed not to mention in mixed company, and a country it will defend to the death, and it holds them in the wrong order, and it calls the disorder faith.`,
`The bargain is still on the table. It always is. The question Constantine answered for us, and that we keep answering after him, is whether we will worship a God who blesses what we already are — or the One who stood in front of Pilate, refused the empire's terms, and let it kill him rather than take them.`,
`Choose the second, and you will not be comfortable. That is how you will know He is real.`,
].join("\n\n");

const dividedLife = [
`We are the first people who can be in two places at once. We have not admitted what it is doing to us.`,
`There is the self that works and the self that prays. The self that answers email at the dinner table and the self that means every word when it sings on Sunday. The self that spends and the self that tithes, and a thin wall between them we have learned to call maturity. Charles Taylor has a name for the person this produces. He calls it the buffered self — the modern individual sealed off from anything that might reach in and lay a total claim, insulated, protected, finally alone. We did not become this way by accident. We built it.`,
`Read about the world before the factory and you find something strange: people did not have a job and a life. They had a life, and work happened inside it. The forge was in the house. The field was the family. Then the machine arrived, and with it the clock — not the sundial that tells you where you stand in the day, but the time-clock that tells you when you are owned and when you are free. The most consequential wall in the modern world is not between nations. It is the one the eighteenth century built between work and home, the one that taught us to leave one self at the door and pick up another, and to call the division grown-up.`,
`Max Weber saw where it ends. The Protestant work ethic, he argued, outlived its Protestantism — the discipline remained after the faith that gave it meaning had drained away, and what was left was the iron cage: relentless labor with nothing at the center of it, productivity as its own and only god. He wrote that in 1905. He would not be surprised by us. We have only made the cage portable. It fits in a pocket now. It glows.`,
`The Sabbath was the wall coming down.`,
`Abraham Joshua Heschel called it a palace in time — not a day off, not a battery recharging so the machine can run again Monday, but a sanctuary you enter, built of hours instead of stones. The fourth commandment is the longest of the ten, and it is the one we treat as negotiable. Six days you shall labor, but the seventh is a Sabbath to the Lord your God. Not to your rest. Not to your hobbies. To the Lord. The day refuses the partition. It insists there is no hour that belongs to your work and no hour that belongs to God, because every hour already belongs to God, and one day in seven you stop pretending otherwise long enough to remember it.`,
`Josef Pieper saw the same thing from the other side. Writing in the rubble of 1948, in a Germany that had worked itself into catastrophe, he insisted that leisure is not idleness and not the wage paid for labor — it is the basis of culture, the open ground on which a human being remembers he is not a tool. A people who cannot rest cannot worship, because worship is the one act that produces nothing. You cannot monetize a doxology. That is the point of it.`,
`James K.A. Smith would press the question onto our loves. We are not, he argues, primarily thinkers who happen to act. We are lovers, formed by what we do again and again — by liturgies, the small repeated rituals that aim the heart whether we notice or not. The phone reached for before the eyes are fully open is a liturgy. The calendar with no white space is a liturgy. We are being discipled all day long by rhythms we did not choose and will not question, and then we wonder why one hour on Sunday cannot undo what the other hundred and sixty-seven have built.`,
`I am not standing outside this. I am a pastor, which means I have a public reputation for a faith I am tempted to practice everywhere except at my own table. I grew up without a father, and I have five sons, and I know precisely how a man can be present in a building full of strangers and absent in a house full of his own children — can preach integration on Sunday and live in pieces by Thursday. The hardest sermon I preach is the one my calendar preaches back to me. It is not subtle. It says my work is ultimate and my family is the leftover, and it says it in the only language a life actually speaks, which is where the hours go.`,
`Wendell Berry has spent fifty years refusing the split the rest of us made our peace with. He will not separate the economy from the household, the work from the place, the man from the membership that holds him. A culture, he writes, is not a heap of individuals who have negotiated terms; it is a fabric of mutual belonging, and we have been tearing it for profit and calling the tear progress. He is describing farms. He is also describing souls.`,
`Here is what the divided life costs, and it is not efficiency. It is presence. A self cut in half is not twice as useful. It is half as real — at the desk and at the table both, never entirely anywhere, buffered, managed, unreachable. We did not get more life by partitioning it. We got less of it, in more places.`,
`The gospel will not bless the wall. It comes for the whole man — the bank account and the calendar and the marriage and the ambition and the Tuesday — and it refuses to be quarantined in the one hour we set aside to feel forgiven. A faith that touches only Sunday is not a small faith. It is a different religion, and its god is the one Eisenhower would not trouble to name, the one who asks nothing because he has agreed to stay in his room.`,
`You cannot follow the living God into a divided life. He keeps walking through the wall.`,
].join("\n\n");

const churchHistory = [
`Every generation is certain it is the one watching the church die.`,
`The conviction is old. In the year 250 the emperor Decius required every soul in the empire to sacrifice to the gods and carry a certificate proving it. Christians who refused were killed; the thousands who did not refuse — the lapsi, the lapsed — burned the pinch of incense, kept the certificate, and walked home alive. When the persecution lifted, the church that remained had to decide what to do with the ones who had folded. Cyprian of Carthage spent the rest of his life on that question, and it nearly tore the church in two.`,
`It was not the last time.`,
`Sixty years later Diocletian tried again, harder — the Great Persecution of 303, churches leveled, Scriptures burned, clergy jailed. And again some handed the sacred books to the fire rather than die. The traditores, the ones who handed over: the word is the root of traitor. When that storm passed, the Donatists declared that a church led by traitors was no church, that a sacrament from a coward's hands was empty water. Augustine answered them. The church is a field of wheat and weeds grown together, he said, and the holiness of the sacrament belongs to Christ, not to the priest. The fight was about purity. It is always about purity.`,
`Then the floor of the world cracked. On the twenty-fourth of August, 410, Alaric's Goths walked into Rome and sacked the eternal city, and an empire that had felt permanent went suddenly mortal. The pagans blamed the Christians — Rome had abandoned the old gods and the old gods had abandoned Rome. The Christians were not much steadier; if a Christian empire could fall, what exactly had they been promised? Augustine, an old man by then, watched the panic and wrote twenty-two books against it. The City of God is not a consolation. It is a demolition. There are two cities, he said, built by two loves — the earthly city by love of self to the contempt of God, the City of God by love of God to the contempt of self — and they have been tangled since Cain and will not be sorted until the end. Rome was never the City of God. It had only looked like it for a while.`,
`That is the sentence the church keeps forgetting. It only looked like it for a while.`,
`I have stood in a sanctuary and felt the floor crack — the pews thinner, the culture turned, the young gone, the name "Christian" become a liability where it had been a credential — and felt the old panic climb my throat, the certainty that this is the end and no one has ever stood where I am standing. It is a lie, and it flatters me. It tells me my moment is the hinge of history. The history tells me my moment is a rerun.`,
`And the history says something worse than that. The church has rarely died from persecution; it grew under Decius and Diocletian, and Tertullian was right that the blood was seed. Where the church has actually died, it has usually died from comfort — from the long centuries when it was the establishment and forgot it had ever been anything else, when it mistook the empire's survival for its own. North Africa, the church of Tertullian and Cyprian and Augustine, the most brilliant Christianity on earth in its hour, is gone. Not martyred. Absorbed, satisfied, and then erased, and it left almost nothing behind but the names of its dead.`,
`So the real question was never whether the church can survive the end of its cultural power. It has survived far worse, and it has been killed by far less. The question is what it loved while it held the power.`,
`We are not the first to think it was ending. We will not be the last. The funerals keep coming early — and the danger keeps being the one nobody preaches at the graveside: that the church most likely to die is the one too comfortable to notice it already has.`,
].join("\n\n");

const vocationMoney = [
`Ask a man who he is and he will tell you what he does. Watch where the answer goes.`,
`He will not lead with husband, or son, or member of a congregation. He will say he is an engineer, a contractor, a pastor — and he will say it the way you state a fact about your own substance, as if the job were not what he does but what he is made of. We did not always talk like this. The change has a history, and like most of the histories that shape us, it began as something good and then curdled.`,
`It was not always a confession of identity. It was once a confession of faith.`,
`Before the Reformation the holy work belonged to the monk — to pray, to copy Scripture, to leave the field and the forge for the cloister. That was vocation, a calling; the farmer and the blacksmith merely had jobs. Luther tore the wall down. The milkmaid at her pail and the cobbler at his bench, he said, do work as holy as the priest at the altar, because vocation is not the labor you perform but the neighbor your labor serves. Beruf — the German word that means both job and calling — carried the whole conviction: that God feeds the world through ordinary hands, that the baker is part of the answer to the prayer give us this day our daily bread. Dorothy Sayers said it again in wartime England: work is not, primarily, a thing one does to live, but the thing one lives to do. She meant it as dignity. She would be appalled at what we made of it.`,
`We kept the intensity and discarded the neighbor. Max Weber watched it happen and named it — the Protestant certainty that diligent work glorified God outlived the God it was meant to glorify, and what remained was the iron cage: labor as proof of worth, with nothing at the center but the labor itself. The calling became a career. The neighbor became a market. And the question vocation existed to answer — who does my work serve — was quietly swapped for the only question a career knows how to ask, which is what does my work make of me.`,
`Money is where the substitution is easiest to see. Jesus spoke of it more than almost anything, and never because it is dirty. He called it dangerous because it is a rival — you cannot serve God and mammon, not because money is wicked but because it offers precisely what God offers, security and identity and a future, and offers them now, on terms you appear to control. Mammon is not the opposite of God. It is the counterfeit. A counterfeit only works because it resembles the real thing.`,
`I am a pastor, which is supposed to be immune to this and is not. I have measured myself by the size of the room, the count in the seats, the reach of the name — which is only the career disease in a clerical collar, the same idol holding a different paycheck. I have told a congregation their worth is not their work, then gone home and quietly priced my own by mine. The sermon I cannot preach is the one I have not finished hearing.`,
`Your work is real. Your work matters. Your work cannot carry the weight you are loading onto it — it was built to serve your neighbor, not to justify your existence, and the moment you ask it to justify you it will take everything you have and still not absolve you.`,
`The grace the gospel offers and the wage the work offers look alike from across the room. They are not alike. One is earned, and it runs out. The other is given, and it cannot. You will spend your life confusing them. The only mercy is that the One who made you never does.`,
].join("\n\n");

const preaching = [
`There is a kind of sermon that does everything right and costs the preacher nothing. It is the most dangerous kind there is.`,
`It is well-built and clear, it lands each point, the room nods along — and the man who preached it steps off the platform exactly as he stepped on, untouched. Nothing in it asked anything of him. Phillips Brooks, lecturing at Yale in 1877, gave the definition no one has improved: preaching is truth through personality. Not truth beside personality. Not truth performed by personality. Through — the word of God passing across a particular human being who has been altered by carrying it. Remove the second half and you do not get weak preaching. You get something else entirely, wearing its clothes.`,
`Not weak preaching. Something else.`,
`What it is wearing is the conference stage. The pulpit has been quietly colonized by the keynote — the polished twenty minutes engineered for retention and applause. Fred Craddock saw the shift coming and named the alternative: preaching as one without authority, not the expert descending to the ignorant with answers but a witness standing inside the same darkness the congregation stands in, working aloud toward a light he does not own. Craddock's preacher is exposed. The keynote speaker is not. The keynote speaker has mastered his material; the preacher is being mastered by his.`,
`Karl Barth said the preacher works with the Bible in one hand and the newspaper in the other, and the line is quoted to death and rarely obeyed. It does not mean decorate the text with current events. It means stand in the collision — the eternal word and the morning's wreckage — and refuse to release the tension early, refuse the tidy application, refuse to send the people home with a task when what the text hands them is a verdict. Walter Brueggemann said that finally comes the poet, that the prophetic word cannot be argued into a room, it has to be spoken in a language the empire has not yet learned to capture. That is the preacher's actual assignment, and the one he is most tempted to skip.`,
`I have skipped it. I have stood with a text that meant to break something in the room and softened it on the way out of my mouth, because I wanted to be liked, or invited back, or simply spared the silence that follows a word that will not resolve. I have preached the sermon that cost me nothing and watched it change no one, and then told myself the absence of fruit was the hardness of the soil. Sometimes the soil is hard. Sometimes the seed was never planted, only displayed.`,
`The test of a sermon is not whether it was good. Plenty of empty sermons are good. The test is whether the man preaching it had anything at stake — whether the word had already done its work on him before he asked it to do its work on them. A preacher who has not been wounded by his text can only ever describe the wound.`,
`The congregation can tell. They always can. They have sat through a thousand performances and they know the difference between a man telling them about the fire and a man who walks in smelling of smoke. The pulpit does not need better speakers; it is drowning in good speakers. It needs the rarer and costlier thing — a witness who went through what he is about to ask them to go through, and came back, and will not pretend the walk was short.`,
].join("\n\n");

const marriageFamily = [
`I was raised without a father. I was given five sons. Everything I understand about covenant lives in the gap between those two sentences.`,
`The culture has a word for what a father is meant to leave behind — inheritance — and it means money. The Bible uses the same word for something far heavier: a name, a blessing, a debt of love or the wound of its absence, handed down whether or not anyone signs for it. I received the absence. A boy who grows up without a father does not grow up with a clean hole where the father should be. He grows up with a set of instructions he never chose, written by a man who was not there, and he will follow them to the letter until the day he decides not to. That decision is the whole of it.`,
`That decision is the whole of it.`,
`We have made marriage small in order to make it safe. Somewhere in the last century the covenant quietly became a contract — a mutual arrangement between two people for their mutual benefit, dissolvable the moment the benefit runs thin. Christopher Lasch watched it happen and called the family a haven in a heartless world that the heartless world had finally broken into, hollowed from the inside until it kept the furniture of intimacy and lost the load-bearing walls. A contract asks what I am getting. A covenant asks what I am bound to. These are not two strengths of the same thing. They are opposites, and a marriage built on the first will not survive the first winter the second was made for.`,
`Wendell Berry has written about marriage more honestly than most theologians: it is not a private happiness but a form — like a field, like a membership — a shape you enter that is older than you and will outlast you, and that holds you to people precisely when feeling alone would let you walk. Stanley Hauerwas put the same truth to the blade: we always marry the wrong person, because the one we vowed to is not the one we wake beside a decade on, and the entire point of the vow is that it was made to someone we did not yet know. Romance promises that love will hold the marriage. The vow knows better. The marriage holds the love.`,
`I have not done this well by being naturally good at it. I had no template; I had a wound where the template goes. I have sat at my own table physically present and ten miles gone, carrying the church home in my chest, and watched one of my sons clock the distance in my eyes — the same distance I once measured in a man who was not even in the room. The thing you swore you would never pass down is the thing your hands already know how to do. You do not escape the inheritance by hating it. You escape it by burying it on purpose, one ordinary Tuesday at a time, and the burial is never quite finished.`,
`This is the work no one applauds. It is done where no congregation can watch, in the unglamorous hours, in the apology a father makes to a child who will not remember the offense but will remember that the man knelt. That is the gospel a family can actually see — not a lecture about grace but a man who will not leave, breaking a chain in the only place a chain is ever broken, which is at home.`,
`I cannot give my sons the father I did not have. That man is gone; that gift was never mine to hand on. I can only do the one thing the absence taught me by its lack — stay. Be in the room. Be in the room again tomorrow. It is a smaller inheritance than the one I wanted to leave and a larger one than the one I got, and on the days I manage it, it is enough, and on the days I fail it, the staying is still the only repair. The covenant is not a feeling I keep having. It is a door I keep not walking out of.`,
].join("\n\n");

const barmen = [
`We like to imagine we would have been in the minority. Almost no one was.`,
`In 1933, when the regime came for the German Protestant church, it did not have to break down the door. The church opened it. A movement called the Deutsche Christen — the German Christians, and they kept the word Christian — swept the church elections that summer, hung the swastika beside the cross in the sanctuaries, and set about purging the faith of everything they judged foreign to the national spirit, beginning with the Old Testament and the Jewish body of Jesus himself. They were not a fringe. They were the majority, and they were sincere, and they sang the old hymns.`,
`They sang the old hymns.`,
`A minority refused. In May of 1934 a few thousand of them met at Barmen and signed a declaration written mostly by Karl Barth, and it said one thing in several ways: Jesus Christ is the one Word of God whom we have to hear and obey, and the church betrays itself the moment it hands that authority to any other power, any other event, any other leader. It reads like a creed. It was a refusal. The men who signed it called themselves the Confessing Church, and confessing meant what it had meant in the year 250 — saying out loud the thing that costs you. Martin Niemöller, one of them, went to a concentration camp for it. He had voted for the regime in the beginning. He said so later, which is more than most.`,
`He had voted for it in the beginning. That is the part we skip.`,
`Dietrich Bonhoeffer was twenty-seven that year, and almost alone among them he saw early what the others saw late — that a church which would not stand for the Jew had already stopped being the church, whatever it still called itself. Only the one who cries out for the Jews, he said, may sing Gregorian chant. He did not get to be safe and right. He chose, and the choosing took him through exile and conspiracy to a wire noose at Flossenbürg in April 1945, two weeks before the camp was liberated. The cost was not a metaphor. It rarely is.`,
`I have read this history the comfortable way, the way it is usually read — as a story about them, the Germans, the ones who failed a test I am certain I would have passed. That reading is the test, and it fails me. The German Christians were not monsters who hated Christ. They were ordinary believers who loved their country and could no longer feel the seam between loving it and worshiping it, who heard a leader name their fears and their grievances and mistook the relief for the voice of God. I know that man. I have been close to that man. On my worst days I have preached to please him.`,
`The Confessing Church was not the strong remnant. It was small, frightened, divided, and mostly too late; by the time Barmen was signed the regime was entrenched and the worst was still coming. Its witness did not save Germany. It saved something smaller and more durable — the possibility that the church could still tell the difference between Christ and Caesar even when nearly everyone around it had forgotten there was one.`,
`We do not get to know in advance which church we would have been. We only get to know which one we are being, now, in the small votes no one records — the sermon softened, the silence kept, the flag we will not allow anyone to question. The test was never whether you would have signed at Barmen. It is whether you can still hear the seam.`,
].join("\n\n");

const mammon = [
`The most successful heresy in American history never denied the gospel. It improved it.`,
`It kept Jesus, kept the Bible, kept the altar call and the worship band and the language of faith — and added one sentence the New Testament never says: that God wants you rich. The prosperity gospel does not arrive as a lie. It arrives as good news, which is exactly what the word gospel means, and that is precisely why it works. Kate Bowler, who studied its history and was then handed a diagnosis no amount of faith would heal, wrote that it offers Americans the thing they most want, which is a formula — a guarantee that the right belief, the right seed, the right confession will bend the universe toward their comfort. It is mammon, and mammon has learned to pray.`,
`Mammon has learned to pray.`,
`Jesus was not cautious about money. He was alarmed by it. He told a rich man to sell everything, watched him walk away, and did not chase him. He said it is easier for a camel to go through the eye of a needle — and the church has spent two thousand years widening the needle and inventing gates and metaphors to get the camel through, because we cannot believe he meant it. He meant it. Mammon, he said, is not a possession but a master, a rival god offering security and standing and a future on terms you appear to control, and you cannot serve it and God at once — not because money is filthy, but because it is jealous.`,
`The older church knew this and built fences against it. The law of Israel canceled debts every seventh year and returned land every fiftieth, so that no family could be permanently ruined and none permanently enthroned — a Jubilee, a hard reset against the gravity of wealth. John Wesley, watching the early Methodists grow prosperous and cold, left the rule we have quietly retired: earn all you can, save all you can, give all you can. Then he warned that the first two commands would strangle the third — that the religion which produces diligence produces riches, and riches produce pride and the love of the world, so that the faith itself destroys the spirit of the faith. He was describing a mechanism, not a risk. He was describing us.`,
`I have stood over the offering and felt the pull to soften it, to make the ask comfortable, to reassure the room that God does not really want anything that would cost them — because a congregation that gives generously is harder to keep than one that is merely entertained, and I have wanted to be kept. The prosperity preacher and the timid one are closer than either will admit. Both have decided the gospel must not threaten the bank account. One blesses the idol. The other simply refuses to name it.`,
`Money is not neutral. Money is not yours. Money is the clearest test you will ever take of who you actually trust — and a church that cannot speak honestly about it has not protected its people from the test. It has only left them to fail it alone.`,
`You will give your life to something that promises to keep you. The only question is whether it can. Mammon promises and cannot; it takes the years and the worry and the soul and returns a number that never feels like enough, and then asks for more, and calls the asking ambition. There is a God who keeps what is entrusted to him. He is not the one on the coins.`,
].join("\n\n");

const thisLand = [
`Frederick Douglass said there were two religions in America going by the same name, and you had to choose which one you meant. He was not being dramatic. He had been owned by men who prayed.`,
`In an appendix to his 1845 narrative — written because he feared readers would take him for an enemy of the faith — Douglass drew the line as sharply as it has ever been drawn: between the Christianity of Christ and the Christianity of this land, which he called not different in degree but opposite, so that to be the friend of the one is necessarily to be the enemy of the other. He had watched a slaveholder get religion and turn crueler, not kinder — now able to whip a woman and quote Scripture for the lash. The cross hung over the auction block. The same hymnal was sung on both sides of it.`,
`The same hymnal, on both sides of it.`,
`This is not an old wound the church has since cleaned. It is a seam the church was built along. In 1845 the largest Protestant body in America split in two over whether a missionary could own slaves; the pro-slavery half organized itself into a new denomination, went on being the largest Protestant body in the country, and did not formally repent of its founding for a hundred and fifty years. The most segregated hour in America, Martin Luther King said, is eleven o'clock on Sunday morning — and it is still nearly true, and we have learned to discuss it as a preference rather than a verdict.`,
`King's hardest words were not for the men with the dogs and the hoses. They were for the church that agreed with him in private and asked him to wait. From the Birmingham jail he wrote that the great stumbling block was not the rabid segregationist but the white moderate, more devoted to order than to justice, who constantly says I agree with your goal but cannot agree with your methods, who paternalistically believes he can set the timetable for another man's freedom. He said he had been gravely disappointed with the white church. He said it as a preacher, about the church, from inside it — which is the only place the indictment counts.`,
`I am a white pastor, and the comfortable move here is to praise Douglass and King as though quoting the prophets were the same as obeying them — to perform the lament and skip the repentance, which is exactly the moderate's move in a newer costume. Willie James Jennings argues that the deepest problem was never only cruelty but imagination: a Christianity that learned to picture the world with race at the center and God off to the side, and that diseased imagination did not stay in 1845. It furnished the rooms I was discipled in. I did not have to be taught to hate. I only had to be taught not to notice, and the church was an excellent teacher.`,
`Reconciliation has become a soft word, and the softness is the evasion. There is no reconciliation without repentance, and no repentance without naming the specific thing — not the abstraction of racism but the auction block the steeple stood over, the split that was never mended, the hour still segregated by a thousand quiet choices. Katallage, the New Testament word, is not a feeling of warmth across a divide. It is the costly work of God making enemies into one body, and it runs through the cross, which means it runs through death.`,
`Douglass left the choice where it belongs. Two religions, one name, and no one gets to claim the first while practicing the second. The church in this country has been practicing the second for four hundred years and singing the songs of the first, and the distance between them is not behind us. It is the seam we are still standing on, and the only way off it is the way the gospel always goes — down through the truth, not around it.`,
].join("\n\n");

const court = [
`The people a leader hurts first are the ones standing closest to him. They are also the ones least able to say so.`,
`A pastor builds a staff, and somewhere in the building a quiet substitution happens: he begins to prefer agreement to truth and to call the preference loyalty. The team becomes a court. The gifted associate who pushes back gets labeled divisive; the one who echoes gets called faithful; and within a few years the leader is surrounded by people who have learned that their security depends on telling him what he already believes. He calls this unity. It is the opposite of unity. It is a man slowly sealing himself off from the one thing that might still save him — contradiction from someone who loves him.`,
`He calls it unity. It is the opposite.`,
`Henri Nouwen named the temptation exactly. The great seduction of leadership, he wrote, is power — the substitution of power for love, because power is easier; it is easier to control people than to be in relationship with them, easier to own a building than to know the people inside it. Edwin Friedman, who spent his life watching congregations and families, said the failure of leadership in anxious systems is almost never a failure of skill. It is a failure of nerve — the leader's inability to stay himself under pressure, to tolerate other people's anxiety without either caving to it or crushing it. The court forms around a leader who cannot bear to be disliked. It is built out of his fear, one appointment at a time.`,
`Bonhoeffer saw the same disease in a different room. In Life Together he warned that the man who loves his dream of community more than the community itself will destroy the community, however sincere his intentions — because he is serving the picture in his head, not the people in front of him, and the people will always disappoint the picture. A staff is not a picture. It is a collection of actual, limited, gifted, wounded people, and the leader's job is not to arrange them into his vision but to lay down his life for them — a sentence we quote about marriage and forget about management.`,
`I have run the court. I have felt the warmth of a room that agrees with me and mistaken it for the favor of God. I have let a staff member carry the weight of my anxiety because I could, and called it delegation. The hardest people for me to pastor have always been the ones who work for me, because with everyone else the gospel is a message I deliver and with them it is a power I hold — and power is the exact place the gospel is hardest to actually believe. It is easy to preach servant leadership. It is the costliest thing I do.`,
`The test of a leader is not the size of the team or the smoothness of the room. It is whether the people closest to him can tell him the truth and survive it — whether dissent is treated as a gift or a threat, whether the gifted associate is developed or merely managed, whether the staff goes home built up or used up. A church can grow for years on a leader's gifts while quietly breaking the people who serve him. The numbers will not show it. The funerals of their callings are private.`,
`Jesus had a team, and on the last night he washed their feet — the master on the floor, in the slave's posture, before the men who would scatter and deny him within hours. He knew exactly who they were. He served them anyway. That is the whole of it, and it has almost nothing to do with leadership as we teach it and everything to do with whether the person nearest your power goes home safer or poorer for being there.`,
].join("\n\n");

const items = [
  {
    slug: "the-constantinian-bargain",
    title: "The Constantinian Bargain",
    pillar: "Prophetic Disruption",
    subPathway: "Church & Empire",
    excerpt: "The church did not lose its nerve in a single year. But the trade it made with the empire has been coming due for seventeen hundred years.",
    readTime: "6 min read",
    body: constantinian,
  },
  {
    slug: "a-life-you-cannot-cut-in-half",
    title: "A Life You Cannot Cut in Half",
    pillar: "Integrated Life",
    subPathway: "Rhythms & Sabbath",
    excerpt: "We are the first people who can be in two places at once. We have not admitted what it is doing to us.",
    readTime: "6 min read",
    body: dividedLife,
  },
  {
    slug: "the-church-has-outlived-its-own-funerals",
    title: "The Church Has Outlived Its Own Funerals",
    pillar: "Theological Depth",
    subPathway: "Church History",
    excerpt: "Every generation believes it is the one watching the church die. The history says otherwise — and it says something worse.",
    readTime: "5 min read",
    body: churchHistory,
  },
  {
    slug: "your-work-was-never-going-to-save-you",
    title: "Your Work Was Never Going to Save You",
    pillar: "Integrated Life",
    subPathway: "Vocation & Money",
    excerpt: "We took the holiest word the Reformation gave us — vocation — and turned it into the thing that owns us.",
    readTime: "5 min read",
    body: vocationMoney,
  },
  {
    slug: "preaching-is-not-public-speaking",
    title: "Preaching Is Not Public Speaking",
    pillar: "Leadership Formation",
    subPathway: "Preaching",
    excerpt: "The pulpit has been colonized by the conference stage. The preacher who notices is the one with something left to lose.",
    readTime: "5 min read",
    body: preaching,
  },
  {
    slug: "the-inheritance-you-choose",
    title: "The Inheritance You Choose",
    pillar: "Integrated Life",
    subPathway: "Marriage & Family",
    excerpt: "The culture has a word for what a father is meant to leave behind, inheritance, and it means money. The Bible uses the same word for something far heavier.",
    readTime: "5 min read",
    body: marriageFamily,
  },
  {
    slug: "the-year-the-church-agreed",
    title: "The Year the Church Agreed",
    pillar: "Theological Depth",
    subPathway: "Church History",
    excerpt: "In 1933 the German church did not resist the regime. It volunteered. We would all like to believe we would have been the exception.",
    readTime: "5 min read",
    body: barmen,
  },
  {
    slug: "mammon-learned-to-pray",
    title: "Mammon Learned to Pray",
    pillar: "Integrated Life",
    subPathway: "Vocation & Money",
    excerpt: "The most successful heresy in American history did not deny the gospel. It improved it — and added one sentence the New Testament never says.",
    readTime: "5 min read",
    body: mammon,
  },
  {
    slug: "the-christianity-of-this-land",
    title: "The Christianity of This Land",
    pillar: "Prophetic Justice",
    subPathway: "Race & Reconciliation",
    excerpt: "Frederick Douglass said there were two religions in America wearing the same name. The seam he named still runs straight through the church.",
    readTime: "6 min read",
    body: thisLand,
  },
  {
    slug: "a-team-is-not-a-court",
    title: "A Team Is Not a Court",
    pillar: "Leadership Formation",
    subPathway: "Staff & Teams",
    excerpt: "Pastors gather agreement and call it loyalty. The people closest to a leader's power are the first ones it can wound.",
    readTime: "5 min read",
    body: court,
  },
];

writeFileSync(
  new URL("../api/_data/draft-essays.json", import.meta.url),
  JSON.stringify(items, null, 2) + "\n"
);
console.log("wrote", items.length, "draft essays:");
for (const it of items) console.log(" -", it.title, "(" + it.body.split(/\s+/).length + " words)");
