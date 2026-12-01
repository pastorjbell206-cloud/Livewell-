// A poster for each remade essay or sermon film: one frame of its own video.
// The videos are outside the repo (scripts/lib/shorts-source.mjs); the posters
// go to film/out/remakes/<slug>-poster.jpg, which scripts/publish-shorts.mjs
// uploads beside the video. Nothing is written to the videos' folder.
// Run from the repo root:  node film/tools/remake-posters.mjs [second] [slug,slug]
// The frame is taken at <second> (default 2.1: the opening title card, fully drawn and not yet wiped).
// Chrome reads each video from a server on this machine that lasts as long as the run.
import { chromium } from "playwright-core";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { probeMp4, readRemakes } from "../../scripts/lib/shorts-source.mjs";

const at = Number(process.argv[2] ?? 2.1);
const only = process.argv[3]?.split(",");
const out = path.resolve("film/out/remakes");
fs.mkdirSync(out, { recursive: true });
const remakes = readRemakes().filter((x) => !only || only.includes(x.slug));

const PAGE = `<!doctype html><body style="margin:0;background:#000"><video muted preload="auto" style="display:block;width:100vw;height:100vh;object-fit:cover"></video>`;
const server = http.createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "Content-Type": "text/html" }).end(PAGE);
  const r = remakes.find((x) => req.url === `/${x.slug}.mp4`);
  if (!r) return res.writeHead(404).end();
  const size = fs.statSync(r.video).size;
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.range ?? "");
  const start = m ? Number(m[1]) : 0;
  const end = m && m[2] ? Number(m[2]) : size - 1;
  res.writeHead(m ? 206 : 200, { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Length": end - start + 1, ...(m ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}) });
  fs.createReadStream(r.video, { start, end }).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const r of remakes) {
    const v = probeMp4(r.video);
    const tall = v.height > v.width;
    const page = await browser.newPage({ viewport: tall ? { width: 720, height: 1280 } : { width: 1280, height: 720 } });
    await page.goto(`${base}/`);
    await page.evaluate(
      ([src, t]) =>
        new Promise((done, fail) => {
          const el = document.querySelector("video");
          el.onerror = () => fail(new Error("the video would not load"));
          el.onseeked = () => requestAnimationFrame(() => requestAnimationFrame(done));
          el.onloadedmetadata = () => (el.currentTime = t);
          el.src = src;
        }),
      [`${base}/${r.slug}.mp4`, Math.min(at, v.seconds - 1)],
    );
    const file = path.join(out, `${r.slug}-poster.jpg`);
    await page.screenshot({ path: file, type: "jpeg", quality: 88 });
    await page.close();
    console.log("poster", file);
  }
} finally {
  await browser.close();
  server.close();
}
