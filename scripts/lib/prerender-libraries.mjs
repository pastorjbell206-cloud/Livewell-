/**
 * Crawlable text for the pages that were an empty shell: nation essays,
 * pathways, and the hubs that list every child. The words are the JSON
 * the React pages already read. Nothing is added.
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
}
