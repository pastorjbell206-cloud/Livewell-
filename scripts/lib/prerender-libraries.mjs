/**
 * Crawlable text for the pages that were an empty shell: nation essays,
 * pathways, the hubs that list every child, and five pages whose components
 * wait on data (the theology quiz, the consistency check, and the Study
 * Bible doctrines, guides and story indexes). The words are the JSON, or
 * the quiz bank, the React pages already read. Nothing is added.
 */
import fs from "node:fs";
import path from "node:path";

function listOf(data, key) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data[key])) return data[key];
  const found = Object.values(data).find((v) => Array.isArray(v));
  return found || [];
}

export function installLibraries({ PAGE_BODIES, HUB_LISTINGS, escapeHtml, mdToHtml, article, readJson, root }) {
  const read = (rel) => readJson(rel);

  function nationArticle(data) {
    const parts = [`<h1>${escapeHtml(data.title)}</h1>`];
    if (data.subtitle) parts.push(`<p class="pre-subtitle">${escapeHtml(data.subtitle)}</p>`);
    for (const section of data.sections || []) {
      if (section.title) parts.push(`<h2>${escapeHtml(section.title)}</h2>`);
      if (section.body) parts.push(mdToHtml(section.body));
    }
    return article(parts);
  }

  const nationDir = path.join(root, "client/public/nation");
  if (fs.existsSync(nationDir)) {
    const files = fs.readdirSync(nationDir).filter((f) => f.endsWith(".json"));
    const essays = [];
    for (const file of files) {
      const data = read(`client/public/nation/${file}`);
      if (!data?.slug || !data.title) continue;
      essays.push(data);
      PAGE_BODIES[`/nation/${data.slug}`] = async () => ({ html: nationArticle(data) });
    }
    PAGE_BODIES["/nation"] = async () => ({
      html: article([
        `<h1>The Bible and American Politics</h1>`,
        `<p>Essays on the nation, the church, and the line between them.</p>`,
        `<ul>\n${essays.map((e) => `<li><a href="/nation/${escapeHtml(e.slug)}">${escapeHtml(e.title)}</a><p>${escapeHtml(e.subtitle || "")}</p></li>`).join("\n")}\n</ul>`,
      ]),
    });
  }

  const pathways = listOf(read("client/public/pathways/index.json"), "pathways");
  for (const stub of pathways) {
    if (!stub.slug) continue;
    PAGE_BODIES[`/pathways/${stub.slug}`] = async () => {
      const p = read(`client/public/pathways/${stub.slug}.json`) || stub;
      const movements = (p.movements || []).map((m) => {
        const items = (m.items || []).map((it) => `<li><a href="${escapeHtml(it.href)}">${escapeHtml(it.label)}</a>${it.blurb ? `<p>${escapeHtml(it.blurb)}</p>` : ""}</li>`).join("\n");
        return `<section><h2>${escapeHtml(m.heading || "")}</h2>${m.note ? `<p>${escapeHtml(m.note)}</p>` : ""}${items ? `<ul>\n${items}\n</ul>` : ""}</section>`;
      }).join("\n");
      return {
        html: article([
          `<h1>${escapeHtml(p.title)}</h1>`,
          p.subtitle ? `<p class="pre-subtitle">${escapeHtml(p.subtitle)}</p>` : "",
          p.forWhom ? `<p>${escapeHtml(p.forWhom)}</p>` : "",
          movements,
        ].filter(Boolean)),
      };
    };
  }

  function hub(route, label, items, hrefOf, titleOf, blurbOf) {
    HUB_LISTINGS[route] = {
      label,
      cap: Math.max(items.length, 1),
      load: () => items.map((it) => ({ title: titleOf(it), href: hrefOf(it), blurb: blurbOf(it) || "" })),
    };
  }

  function longPage(route, title, data, blocks) {
    if (!data) return;
    PAGE_BODIES[route] = async () => ({ html: article([`<h1>${escapeHtml(title)}</h1>`, ...blocks(data)].filter(Boolean)) });
  }
  longPage("/justice/timeline", "A timeline of injustice, in the church and outside it", read("client/public/justice/timeline.json"), (data) => [
    data.intro ? `<p>${escapeHtml(data.intro)}</p>` : "",
    ...(data.events || []).map((e) => `<section><h2>${escapeHtml(e.title)}</h2><p>${escapeHtml([e.year, e.era, e.category].filter(Boolean).join(" · "))}</p><p>${escapeHtml(e.summary || "")}</p><p>${escapeHtml(e.theReckoning || "")}</p></section>`),
    data.closing ? `<p>${escapeHtml(data.closing)}</p>` : "",
  ]);
  for (const [route, file, title] of [
    ["/justice/witnesses", "client/public/justice/witnesses.json", "Christians who fought injustice, and what it cost them"],
    ["/disruption/witnesses", "client/public/disruption/witnesses.json", "Christians who told the church the truth"],
  ]) {
    longPage(route, title, read(file), (data) => [
      data.intro ? `<p>${escapeHtml(data.intro)}</p>` : "",
      ...(data.witnesses || []).map((w) => `<section><h2>${escapeHtml(w.name)}</h2><p>${escapeHtml([w.dates, w.place, w.role].filter(Boolean).join(" · "))}</p><p>${escapeHtml(w.summary || "")}</p><p>${escapeHtml(w.whatTheyDid || "")}</p>${w.honestNote ? `<p>${escapeHtml(w.honestNote)}</p>` : ""}</section>`),
    ]);
  }

  const howtos = listOf(read("client/public/howtos/index.json"), "articles");
  hub("/how-tos", "How-to guides", howtos, (a) => `/how-tos/${a.slug}`, (a) => a.title, (a) => a.excerpt);
  const plans = listOf(read("client/public/plans/plans-index.json"), "plans");
  hub("/plans", "Plans", plans, (a) => `/plans/${a.slug}`, (a) => a.title, (a) => a.blurb);
  const life = listOf(read("client/public/life/domains-index.json"), "domains");
  hub("/life", "Life", life, (a) => `/life/${a.slug}`, (a) => a.title, (a) => a.blurb);
  const help = listOf(read("client/public/needs/index.json"), "needs");
  hub("/help", "Find Help", help, (a) => `/help/${a.slug}`, (a) => a.title, (a) => a.summary);
  const topics = listOf(read("client/public/wisdom/topics.json"), "topics");
  hub("/wisdom", "Wisdom", topics, (a) => `/wisdom/${a.id}`, (a) => a.label, (a) => a.framing);
  const questions = listOf(read("client/public/theology/index.json"), "entries");
  if (questions.length) hub("/theology/questions", "Questions", questions, (a) => a.href || `/theology/doctrine/${a.slug}`, (a) => a.title || a.name, (a) => a.blurb || a.summary || "");

  for (const route of ["/how-tos", "/plans", "/life", "/wisdom"]) {
    const cfg = HUB_LISTINGS[route];
    if (!cfg) continue;
    PAGE_BODIES[route] = async () => {
      const list = cfg.load();
      const rows = list.map((it) => `<li><a href="${escapeHtml(it.href)}">${escapeHtml(it.title)}</a>${it.blurb ? `<p>${escapeHtml(String(it.blurb).slice(0, 280))}</p>` : ""}</li>`).join("\n");
      return { html: article([`<h1>${escapeHtml(cfg.label)}</h1>`, `<ul>\n${rows}\n</ul>`]) };
    };
  }

  // The five hubs whose React pages fetch before they paint. A server render
  // stops on that wait (data-lw-loading, or no heading), so the text is read
  // here from the same files the pages read. Headings and lines are the
  // components' own.
  const paras = (s) => String(s ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const firstSentence = (s) => String(s ?? "").match(/^.*?[.?](?=\s|$)/)?.[0] ?? String(s ?? "");

  const doctrines = read("client/public/bible/doctrines.json");
  const doctrineCounts = read("client/public/bible/notes-index.json")?.doctrineVerses ?? {};
  if (doctrines?.doctrines?.length && doctrines?.loci?.length) {
    const groups = doctrines.loci.map((l) => {
      const list = doctrines.doctrines.filter((d) => d.locus === l.id);
      if (!list.length) return "";
      const items = list.map((d) => {
        const n = doctrineCounts[d.id] ?? 0;
        const count = n > 0 ? `<p>${Number(n).toLocaleString("en-US")} verse note${n === 1 ? "" : "s"}</p>` : "";
        return `<li><a href="/study/bible/doctrines/${escapeHtml(d.id)}">${escapeHtml(d.name)}</a><p>${escapeHtml(firstSentence(d.summary))}</p>${count}</li>`;
      }).join("\n");
      return `<section><h2>${escapeHtml(l.name)}</h2>\n<ul>\n${items}\n</ul></section>`;
    }).join("\n");
    PAGE_BODIES["/study/bible/doctrines"] = async () => ({
      html: article([
        `<p class="pre-eyebrow"><a href="/study/bible">The Study Bible</a></p>`,
        `<h1>The Doctrines of the Bible</h1>`,
        `<p>A doctrine is what the whole Bible teaches on one subject, gathered from every place it speaks. Each one below opens to a study of how it unfolds from the Old Testament to the New, how the church has confessed it, and where Christians differ, followed by every verse whose notes show it being taught.</p>`,
        groups,
      ]),
    });
  }

  const guides = read("client/public/bible/guides/index.json");
  if (guides?.groups?.length) {
    const groups = guides.groups.map((g) => {
      const items = (g.guides || []).map((x) => `<li><a href="/study/bible/guides/${escapeHtml(x.id)}">${escapeHtml(x.title)}</a><p>${escapeHtml(x.summary)}</p></li>`).join("\n");
      return `<section><h2>${escapeHtml(g.name)}</h2>${g.intro ? `\n<p>${escapeHtml(g.intro)}</p>` : ""}\n<ul>\n${items}\n</ul></section>`;
    }).join("\n");
    PAGE_BODIES["/study/bible/guides"] = async () => ({
      html: article([
        `<p class="pre-eyebrow"><a href="/study/bible">The Study Bible</a></p>`,
        `<h1>Guides to Reading the Bible</h1>`,
        `<p>The Bible is a library of sixty-six books written over a thousand years in three languages. These guides give you what a first-year seminary course would: where the books came from, how the text reached us, how to read each kind of writing, and the facts of the ancient world the writers took for granted.</p>`,
        `<p>A plan for the new year: <a href="/study/bible/guides/whole-story-2027">Read the Bible in a year (2027)</a>, every chapter of the Bible in the order the story happened.</p>`,
        groups,
      ]),
    });
  }

  const story = read("client/public/bible/story.json");
  const storyline = read("client/public/theology/biblical-theology-storyline.json");
  if (story?.acts?.length && storyline?.acts?.length) {
    const byId = new Map(storyline.acts.map((a) => [a.id, a]));
    const [first, ...rest] = paras(story.intro);
    const chapterCount = (act) => (act.path || []).reduce((n, r) => n + r.to - r.from + 1, 0);
    const start = story.acts[0]?.path?.[0];
    const acts = story.acts.map((act) => {
      const line = byId.get(act.id) ?? {};
      const n = chapterCount(act);
      const meta = [line.range, n ? `${n} chapter${n === 1 ? "" : "s"}` : ""].filter(Boolean).join(" · ");
      return `<li><p>${escapeHtml([line.act, act.dates].filter(Boolean).join(" · "))}</p><p><a href="/study/bible/story/${escapeHtml(act.id)}">${escapeHtml(line.title ?? act.id)}</a></p>${line.turning ? `<p>${escapeHtml(line.turning)}</p>` : ""}${meta ? `<p>${escapeHtml(meta)}</p>` : ""}</li>`;
    }).join("\n");
    PAGE_BODIES["/study/bible/story"] = async () => ({
      html: article([
        `<p class="pre-eyebrow"><a href="/study/bible">The Study Bible</a></p>`,
        `<h1>The Story of the Bible</h1>`,
        first ? `<p>${escapeHtml(first)}</p>` : "",
        start ? `<p><a href="/study/bible/${escapeHtml(start.book)}/${start.from}">Start at the beginning</a></p>` : "",
        `<p>Or read it a day at a time: <a href="/study/bible/guides/whole-story-2027">the whole story in 2027</a>, every chapter in a year.</p>`,
        ...rest.map((p) => `<p>${escapeHtml(p)}</p>`),
        `<section><h2>Eleven acts, one story</h2>\n<ol>\n${acts}\n</ol></section>`,
      ]),
    });
  }

  const check = read("client/public/disruption/consistency-check.json");
  if (check?.intro && check?.tests?.length && check?.closing) {
    const tests = check.tests.map((t, i) => `<li>${escapeHtml(`${i + 1}. ${t.prompt}`)}</li>`).join("\n");
    PAGE_BODIES["/disruption/consistency"] = async () => ({
      html: article([
        `<p class="pre-eyebrow"><a href="/tools">Tools</a> · <a href="/tools#hard-questions">Tools for hard questions</a></p>`,
        `<h1>Do you hold your own side to the same standard?</h1>`,
        `<p class="pre-subtitle">One standard, or two?</p>`,
        ...paras(check.intro).map((p) => `<p>${escapeHtml(p)}</p>`),
        check.note ? `<p>${escapeHtml(check.note)}</p>` : "",
        `<p>Mark the ones that land. Your marks stay on this device, so you can leave and come back.</p>`,
        `<ol>\n${tests}\n</ol>`,
        ...paras(check.closing).map((p) => `<p>${escapeHtml(p)}</p>`),
        `<p><a href="/writing?section=faith-and-power">Read the essays on faith and power</a></p>`,
        `<p>Next step <a href="/tools/which-lens">What Shapes the Way You Read the Bible? A Self-Check</a> Thirteen choices that show what is bending the way you read the Bible.</p>`,
      ]),
    });
  }

  // The quiz bank is the module the page's query returns (server/quiz/questions.ts
  // and api/index.ts). Only the question and its options are on the page.
  const quizSrc = fs.readFileSync(path.join(root, "server/quiz/questions.ts"), "utf8");
  const quiz = [];
  for (const m of quizSrc.matchAll(/question:\s*"((?:\\.|[^"\\])*)",\s*options:\s*\[([\s\S]*?)\]/g)) {
    const options = [...m[2].matchAll(/"((?:\\.|[^"\\])*)"/g)].map((x) => x[1].replace(/\\"/g, '"'));
    if (options.length) quiz.push({ question: m[1].replace(/\\"/g, '"'), options });
  }
  if (quiz.length === 10) {
    const items = quiz.map((q, i) => `<li><p>${escapeHtml(`${i + 1}. ${q.question}`)}</p><ul>\n${q.options.map((o) => `<li>${escapeHtml(o)}</li>`).join("\n")}\n</ul></li>`).join("\n");
    PAGE_BODIES["/tools/theology-quiz"] = async () => ({
      html: article([
        `<p class="pre-eyebrow"><a href="/tools">Tools</a> · <a href="/tools#check-yourself">Check yourself</a></p>`,
        `<h1>Where Do You Stand Theologically?</h1>`,
        `<p class="pre-subtitle">Answer plainly. At the end: the essays that meet you where your answers say you are.</p>`,
        `<p>Ten questions. About four minutes. No grade.</p>`,
        `<ol>\n${items}\n</ol>`,
      ]),
    });
  }
}
