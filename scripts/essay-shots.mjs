// Re-takes the X images for "The Second Wave" from the current text.
//
// Run after an ESSAY_PREVIEW=1 build: it serves out/, opens /second-wave/cards
// and saves each [data-card] as public/second-wave/x/<card>.png at 2x
// (1260 px wide). The deploy runs it when the essay changes, so an edit saved
// in /admin/essay gets matching images without anyone re-rendering them.
//
//   ESSAY_PREVIEW=1 npm run build && node scripts/essay-shots.mjs

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { chromium } from "playwright";

const OUT = "out";
const DEST = "public/second-wave/x";
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
};

// The export writes /second-wave/cards as cards.html, as GitHub Pages expects.
function fileFor(url) {
  const path = normalize(decodeURIComponent(new URL(url, "http://x").pathname));
  const base = join(OUT, path);
  for (const candidate of [base, `${base}.html`, join(base, "index.html")]) {
    if (existsSync(candidate) && extname(candidate)) return candidate;
  }
  return null;
}

const server = createServer(async (req, res) => {
  const file = fileFor(req.url);
  if (!file) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
  res.end(await readFile(file));
});
await new Promise((resolve) => server.listen(0, resolve));
const origin = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 800, height: 1000 }, deviceScaleFactor: 2 });
  const response = await page.goto(`${origin}/second-wave/cards`, { waitUntil: "load" });
  if (!response?.ok()) throw new Error(`/second-wave/cards returned ${response?.status()}; was the build run with ESSAY_PREVIEW=1?`);
  await page.evaluate(() => document.fonts.ready);

  const cards = await page.locator("[data-card]").all();
  if (cards.length === 0) throw new Error("No [data-card] elements on /second-wave/cards");
  mkdirSync(DEST, { recursive: true });
  for (const card of cards) {
    const name = await card.getAttribute("data-card");
    await card.screenshot({ path: join(DEST, `${name}.png`) });
    const box = await card.boundingBox();
    console.log(`${name}.png  ${Math.round(box.width * 2)}x${Math.round(box.height * 2)}`);
  }
} finally {
  await browser.close();
  server.close();
}
