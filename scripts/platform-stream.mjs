// Hold the illustrated story back at the server. The first puzzle must be
// solvable in the meantime, and the very same page must still open the story.
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { chromium, firefox, webkit } from "playwright-core";

const html = await readFile(new URL("../index.html", import.meta.url));
const split = html.indexOf('<script id="biti-sheet-0"');
assert.ok(split > 0 && split * 2 < html.length, "The playable game should arrive in less than half the file");
const engine = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[engine].launch({
  executablePath: process.env[engine.toUpperCase() + "_PATH"] || undefined,
});
let response;
const server = createServer((req, res) => {
  if (req.url !== "/" || response) {
    res.writeHead(404).end();
    return;
  }
  response = res;
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Content-Length": html.length });
  res.write(html.subarray(0, split));
});
const issues = [];
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  for (const route of ["#quick", "#case-1"]) {
    response = null;
    const p = await browser.newPage({
      hasTouch: true,
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
      locale: "pt-BR",
    });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => issues.push(e.message));
    await p.goto("http://127.0.0.1:" + server.address().port + "/" + route, { waitUntil: "commit" });
    const fast = route === "#quick";
    const story = p.locator(fast ? '[data-quick="story"]' : '[data-lx="story"]');
    await p.locator('#platform[data-state="ask"]').waitFor();
    assert.equal(await p.evaluate(() => document.readyState), "loading");
    if (!fast) {
      await p.locator('[data-lx="map"]').tap();
      await p.locator(".lx-map").waitFor();
    }
    assert.ok(await story.isDisabled());
    if (!fast) await p.locator('[data-lx="resume"]').tap();
    assert.equal(await p.locator("#biti-sheet-0").count(), 0);
    const buttons = p.locator(".q-seat");
    const at = await buttons.evaluateAll((seats) =>
      seats.findIndex(
        (s) =>
          s.querySelector(".q-bubble use").getAttribute("href") !==
          s.querySelector(".q-bag use").getAttribute("href"),
      ),
    );
    assert.notEqual(at, -1);
    await buttons.nth(at).tap();
    await p.locator('#platform[data-state="hit"]').waitFor();
    assert.equal(await p.evaluate(() => document.readyState), "loading");
    console.log(
      engine,
      "first solve before the last",
      html.length - split,
      "bytes arrived.",
      split,
      "of",
      html.length,
      "bytes received.",
    );
    if (!fast) {
      await p.locator('[data-lx="map"]').tap();
      await p.locator('[data-lx="play"]').waitFor();
      assert.ok(await story.isDisabled());
      assert.equal(await p.locator(".lx-stop.ready").textContent(), "2");
    }
    response.end(html.subarray(split));
    await p.waitForLoadState("domcontentloaded");
    assert.ok(await story.isEnabled());
    if (fast) assert.equal(await p.locator('#platform[data-state="hit"]').count(), 1);
    else assert.equal(await p.locator(".lx-map").count(), 1);
    const art = await p.evaluate(async () =>
      Promise.all(
        Array.from(document.querySelectorAll('script[id^="biti-sheet-"]'), async (el) => {
          const img = new Image();
          img.src = el.textContent;
          await img.decode();
          return [img.naturalWidth, img.naturalHeight];
        }),
      ),
    );
    assert.deepEqual(
      art,
      Array.from({ length: 4 }, () => [1536, 1024]),
    );
    await story.tap();
    await p.locator(".board-now").tap();
    await p.waitForFunction(
      () => document.querySelector(".school[open] img.biti-scene")?.naturalWidth === 1536,
    );
    assert.deepEqual(issues, []);
    console.log(engine, "all 16 scenes decoded and the first story illustration opened without a reload.");
    await p.close();
  }
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
