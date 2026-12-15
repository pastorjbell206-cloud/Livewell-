/**
 * The words of a page whose text is written in its own component (About,
 * the three books, Contact, the tools...), read by rendering the app once in
 * Node at that address (scripts/ssr/render-app.tsx), so the prerendered text
 * is the page's own and cannot drift from it. The rendered <main> is reduced
 * to plain headings, paragraphs, lists, quotes and links: no buttons, forms,
 * pictures or styles. A page still waiting on data (data-lw-loading, or no
 * heading) gives nothing, and the caller writes no text for it.
 */
import fs from "node:fs";
import path from "node:path";
import { buildSync } from "esbuild";
import { JSDOM } from "jsdom";

let bundled = null;

function bundle(root) {
  if (bundled) return bundled;
  // Inside the repo, so the bundle's packages resolve from node_modules.
  const dir = path.join(root, "node_modules/.cache/lw-ssr");
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, "render-app.mjs");
  buildSync({
    entryPoints: [path.join(root, "scripts/ssr/render-app.tsx")],
    outfile: out,
    bundle: true,
    platform: "node",
    format: "esm",
    jsx: "automatic",
    splitting: false,
    packages: "external",
    alias: { "@": path.join(root, "client/src"), "@shared": path.join(root, "shared"), "@assets": path.join(root, "attached_assets") },
    loader: { ".css": "empty", ".png": "empty", ".jpg": "empty", ".jpeg": "empty", ".webp": "empty", ".svg": "text", ".md": "text", ".woff2": "empty", ".mp4": "empty" },
    define: { "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"', "import.meta.env.SSR": "true" },
    logLevel: "silent",
    absWorkingDir: root,
  });
  bundled = out;
  return out;
}

const BLOCKS = new Set(["H1", "H2", "H3", "H4", "P", "UL", "OL", "LI", "BLOCKQUOTE", "DL", "DT", "DD"]);
const INLINE = new Set(["A", "STRONG", "EM", "CITE", "B", "I", "BR"]);
const DROP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "SVG", "BUTTON", "FORM", "INPUT", "SELECT", "TEXTAREA", "LABEL", "IMG", "PICTURE", "VIDEO", "AUDIO", "IFRAME", "TEMPLATE", "DIALOG", "CANVAS", "NAV"]);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s) => esc(s).replace(/"/g, "&quot;");
const tidy = (s) => s.replace(/\s+/g, " ").replace(/ ([.,;:!?)])/g, "$1").replace(/\s*<br>\s*/g, "<br>").replace(/^(<br>)+|(<br>)+$/g, "").trim();
/** Children joined; two elements side by side (two links, two labels) keep a space between them. */
const joined = (nodes, f) => nodes.map((n, i) => (i && n.nodeType === 1 && nodes[i - 1].nodeType === 1 ? " " : "") + f(n)).join("");

function dropped(node) {
  const cls = node.getAttribute("class") || "";
  return (
    DROP.has(node.tagName) ||
    node.getAttribute("aria-hidden") === "true" ||
    node.hasAttribute("hidden") ||
    node.getAttribute("role") === "dialog" ||
    // A part that waits on an answer from the server (the giving switch's words beside a download).
    node.getAttribute("data-prerender") === "skip" ||
    /\b(sr-only|visually-hidden)\b/.test(cls)
  );
}

/** Inline content: text, links and emphasis, as one run. */
function inline(node) {
  if (node.nodeType === 3) return esc(node.textContent);
  if (node.nodeType !== 1 || dropped(node)) return "";
  // A line break the page sets (a list of roles) stays one.
  if (node.tagName === "BR") return "<br>";
  const inner = joined(Array.from(node.childNodes), inline);
  if (node.tagName === "A") {
    const href = node.getAttribute("href") || "";
    return /^(\/|#|https?:|mailto:|tel:|sms:)/.test(href) && inner.trim() ? `<a href="${escAttr(href)}">${tidy(inner)}</a>` : inner;
  }
  if (node.tagName === "STRONG" || node.tagName === "B") return inner.trim() ? `<strong>${inner}</strong>` : "";
  if (node.tagName === "EM" || node.tagName === "I" || node.tagName === "CITE") return inner.trim() ? `<em>${inner}</em>` : "";
  // A block inside a run (a div in a link) still parts the words.
  return INLINE.has(node.tagName) || node.tagName === "SPAN" ? inner : ` ${inner} `;
}

/** True when an element holds a block of its own below it (so it is not one run of words). */
const hasBlock = (node) => Array.from(node.querySelectorAll("*")).some((x) => BLOCKS.has(x.tagName) || (x.tagName === "DIV" && !dropped(x)));

/** A rendered element reduced to plain headings, paragraphs, lists and links. */
function plain(node) {
  if (node.nodeType === 3) return tidy(node.textContent) ? `<p>${esc(tidy(node.textContent))}</p>\n` : "";
  if (node.nodeType !== 1 || dropped(node)) return "";
  const tag = node.tagName;
  if (/^H[1-4]$/.test(tag) || tag === "DT" || tag === "DD") {
    const t = tidy(joined(Array.from(node.childNodes), inline));
    return t ? `<${tag.toLowerCase()}>${t}</${tag.toLowerCase()}>\n` : "";
  }
  if (tag === "UL" || tag === "OL" || tag === "DL") {
    const items = Array.from(node.children).map(plain).join("");
    return items.trim() ? `<${tag.toLowerCase()}>\n${items}</${tag.toLowerCase()}>\n` : "";
  }
  if (tag === "LI" || tag === "BLOCKQUOTE") {
    const t = hasBlock(node) ? blocks(node) : tidy(joined(Array.from(node.childNodes), inline));
    return t.trim() ? `<${tag.toLowerCase()}>${t.trim()}</${tag.toLowerCase()}>\n` : "";
  }
  if (tag === "P" || !hasBlock(node)) {
    const t = tidy(joined(Array.from(node.childNodes), inline));
    return t ? `<p>${t}</p>\n` : "";
  }
  return blocks(node);
}

/** A container's children: each run of loose words becomes a paragraph, each block keeps its own shape. */
function blocks(node) {
  let out = "";
  let run = "";
  const flush = () => {
    const t = tidy(run);
    if (t) out += `<p>${t}</p>\n`;
    run = "";
  };
  for (const child of Array.from(node.childNodes)) {
    const isInline = child.nodeType === 3 || (child.nodeType === 1 && (INLINE.has(child.tagName) || child.tagName === "SPAN") && !hasBlock(child));
    if (isInline) run += (run && child.nodeType === 1 ? " " : "") + inline(child);
    else {
      flush();
      out += plain(child);
    }
  }
  flush();
  return out;
}

/**
 * Render the app at each path and return { path: html } for the pages that
 * came out whole: one H1 inside <main>, nothing still loading.
 */
export async function renderedBodies(root, paths, origin, onWelcomeArt) {
  const file = bundle(root);
  const dom = new JSDOM("<!doctype html><html><body></body></html>", { url: `${origin}/`, pretendToBeVisual: true });
  const g = globalThis;
  const w = dom.window;
  const keys = ["window", "document", "navigator", "location", "history", "localStorage", "sessionStorage", "HTMLElement", "Element", "Node", "getComputedStyle", "matchMedia", "requestAnimationFrame", "cancelAnimationFrame", "CustomEvent", "Event", "MutationObserver", "DOMParser"];
  const saved = Object.fromEntries(keys.map((k) => [k, Object.getOwnPropertyDescriptor(g, k)]));
  w.matchMedia = w.matchMedia || ((q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }));
  for (const k of keys) {
    try { Object.defineProperty(g, k, { value: w[k], configurable: true, writable: true }); } catch { /* read-only in this Node */ }
  }
  const quiet = { error: console.error, warn: console.warn, log: console.log };
  const out = {};
  try {
    console.error = console.warn = () => {};
    const { renderApp, renderWelcomeArt } = await import(`${file}?t=${Date.now()}`);
    onWelcomeArt?.(renderWelcomeArt());
    for (const p of paths) {
      try {
        dom.reconfigure({ url: `${origin}${p}` });
        const html = await renderApp();
        const doc = new JSDOM(html).window.document;
        const main = doc.querySelector("main");
        if (!main || main.querySelector("[data-lw-loading]") || main.querySelectorAll("h1").length !== 1) continue;
        const body = blocks(main).replace(/\n{2,}/g, "\n").trim();
        if (body) out[p] = body;
      } catch (e) {
        /* a page that cannot render here keeps no text */
        if (process.env.LW_SSR_DEBUG) quiet.log(`[ssr] ${p}: ${e?.message ?? e}`);
      }
    }
  } finally {
    Object.assign(console, quiet);
    dom.window.close();
    for (const k of keys) {
      if (saved[k]) Object.defineProperty(g, k, saved[k]);
      else delete g[k];
    }
  }
  return out;
}
