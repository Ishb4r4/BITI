// Test the optional round through touch and keyboard, independent of
// its generator. All storage belongs to a synthetic offline browser.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright-core";
import { puzzle } from "../src/trail.mjs";
import { trailKey, tripKey } from "../src/fieldbook.mjs";

const name = process.env.BROWSER_ENGINE || "chromium";
const bytes = await readFile(new URL("../index.html", import.meta.url));
const driver = await { chromium, firefox, webkit }[name].launch({
  executablePath: process.env[name.toUpperCase() + "_PATH"] || undefined,
});
const errors = [];
async function journey(motion, lang) {
  const tab = await driver.newPage({
    hasTouch: true,
    viewport: { width: 360, height: 640 },
    reducedMotion: motion,
  });
  const base = "https://play.test/BITI/";
  tab.on("pageerror", (e) => errors.push(e.message));
  tab.setDefaultTimeout(5000);
  await tab.route("**/*", (r) => {
    if (r.request().resourceType() === "document" && r.request().url().startsWith(base))
      return r.fulfill({ contentType: "text/html", body: bytes });
    errors.push("Unexpected network request");
    return r.abort();
  });
  await tab.addInitScript(() => {
    const animate = Element.prototype.animate;
    window.inspectedEffects = [];
    if (animate)
      Element.prototype.animate = function (frames, options) {
        if (options?.id?.startsWith("biti-")) window.inspectedEffects.push(options.id);
        return animate.call(this, frames, options);
      };
  });
  const button = (key) => tab.locator(`[data-lx="${key}"]`);
  const tap = (key) => button(key).tap();
  const saved = () =>
    tab.evaluate(
      ([book, trip]) => [
        localStorage.getItem(book),
        sessionStorage.getItem(book),
        sessionStorage.getItem(trip),
      ],
      [trailKey, tripKey],
    );
  const ready = (key) => tab.waitForSelector(`#platform[data-screen="${key}"]`);
  const stage = (id) => tab.waitForSelector(`#platform[data-screen="puzzle"][data-level="${id}"]`);
  const seed = async (id, part = 0) => {
    await tab.evaluate(
      ([book, trip, marks, step]) => {
        sessionStorage.removeItem(book);
        sessionStorage.removeItem(trip);
        localStorage.setItem(book, JSON.stringify({ marks, step, ceiling: 3 }));
      },
      [trailKey, tripKey, "3".repeat(id - 1), part],
    );
    await tab.goto(base + "?lang=" + lang + "&seed=" + id + "#case-1");
    await tab.evaluate(() => document.fonts.ready);
    if (!part) await tap("play");
    await stage(id);
  };
  const artwork = () =>
    tab.evaluate(() =>
      Array.from(document.querySelectorAll(".pc-card"), (card) =>
        Array.from(card.querySelectorAll(".pc-pin use"), (use) => use.getAttribute("href")),
      ),
    );
  const layout = () =>
    tab.evaluate(() => {
      const trouble = [];
      const d = document.documentElement;
      if (d.scrollWidth > innerWidth || d.scrollHeight > innerHeight + 1)
        trouble.push(["page", d.scrollWidth, d.scrollHeight]);
      for (const el of document.querySelectorAll(".pc-scene button")) {
        const { width, height, left, top } = el.getBoundingClientRect();
        if (!el.getAttribute("aria-label") && !el.textContent.trim()) trouble.push("unnamed");
        if (
          width < 43.98 ||
          height < 43.98 ||
          (!el.disabled && !el.contains(document.elementFromPoint(left + width / 2, top + height / 2)))
        )
          trouble.push([el.dataset.lx, width, height]);
      }
      return trouble;
    });
  const effects = async (...keys) => {
    const seen = await tab.evaluate(() => window.inspectedEffects);
    for (const key of keys)
      assert.equal(seen.includes("biti-" + key), motion !== "reduce", key + " in " + seen);
  };
  await tab.goto(base + "?lang=" + lang + "#map");
  await ready("map");
  assert.equal(await button("postcards").count(), 0);
  await tap("album");
  await ready("album");
  assert.equal(await button("postcards").count(), 0);
  await seed(5);
  await tap("pick-" + puzzle(5).answers[0]);
  await tap("postcards");
  await ready("postcards");
  const before = await saved();
  assert.equal(JSON.parse(before[0]).marks, "33333");
  const rounds = new Set();
  for (let round = 0; round < 3; round++) {
    const rows = await artwork();
    assert.equal(rows.length, 3);
    assert.ok(rows.every((row) => row.length === 3 + round));
    const [answer, ...other] = rows[0].filter((x) => rows.every((row) => row.includes(x)));
    assert.ok(answer && !other.length);
    rounds.add(answer);
    const wrong = rows.flat().findIndex((x) => x !== answer);
    await tap("card-" + wrong);
    assert.ok(await tab.locator(".pc-card.missing").count());
    assert.ok(await button("card-" + wrong).isDisabled());
    await tap("language");
    assert.deepEqual(await artwork(), rows);
    await tap("language");
    if (!round) await tap("sound");
    const width = round === 0 ? 320 : round === 1 ? 844 : 390;
    const height = round === 0 ? 568 : round === 1 ? 390 : 844;
    await tab.setViewportSize({ width, height });
    assert.deepEqual(await layout(), []);
    if (round === 1) await tab.keyboard.press(String(rows[0].indexOf(answer) + 1));
    else await tap("card-" + rows.flat().lastIndexOf(answer));
    await button("post-next").waitFor({ state: "visible" });
    assert.equal(await tab.locator(".pc-pin.ok").count(), 3);
    assert.deepEqual(await saved(), before);
    assert.deepEqual(await layout(), []);
    await tap("post-next");
  }
  assert.equal(rounds.size, 3);
  await effects("postcards", "recheck", "punch");
  assert.equal((await artwork())[0].length, 3);
  await tab.keyboard.press("Escape");
  await ready("map");
  assert.deepEqual(await saved(), before);
  await tap("postcards");
  await tap("post-back");
  await tap("play");
  await stage(6);
  const ongoing = await saved();
  await tap("map");
  await tap("album");
  await tap("postcards");
  await tap("post-back");
  await ready("album");
  await tap("unfold");
  await tap("resume");
  await stage(6);
  assert.deepEqual(await saved(), ongoing);
  await tab.reload();
  await stage(6);
  console.log(name, lang, motion, "bonus, retry, map, album, keys and safe resume");
  for (const [id, part, extra] of [
    [4, 0, "land"],
    [10, 1, "land"],
    [16, 0, "lighthouse"],
    [20, 2, "lighthouse"],
    [21, 0, "ripple"],
  ]) {
    await seed(id, part);
    for (const key of puzzle(id, part).answers) await button("pick-" + key).evaluate((b) => b.click());
    assert.ok(await button("next").isVisible());
    await effects("proof", extra);
    if (motion === "reduce") assert.equal(await tab.locator(".lx-flight,.lx-flare").count(), 0);
    await tap("next");
    await tab.waitForFunction(() => !document.querySelector(".lx-flight,.lx-flare"));
  }
  console.log(name, lang, motion, "traces, beacon, ripple and immediate navigation");
  await tab.context().close();
}
try {
  await journey("no-preference", "pt");
  await journey("reduce", "en");
  assert.deepEqual(errors, []);
} finally {
  await driver.close();
}
