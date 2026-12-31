// Test the distributed HTML. Fixture storage belongs to a fresh,
// offline, synthetic origin. No hidden URL or test hook inside the game.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright-core";
import { puzzle, levels, initial, move, target } from "../src/trail.mjs";
import { trailKey, tripKey, oldTrailKey } from "../src/fieldbook.mjs";
const name = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[name].launch({
  executablePath: process.env[name.toUpperCase() + "_PATH"] || undefined,
});
const game = fileURLToPath(new URL("../index.html", import.meta.url));
const url = "https://play.test/BITI/";
const errors = [];
const key = (x) => '[data-lx="' + x + '"]';
const marks = (n, step = 0) => ({ marks: "2".repeat(n), step, helped: false });
async function page(motion = "reduce", lang = "pt", reopen = null) {
  const ctx =
    reopen ||
    (await browser.newContext({
      hasTouch: true,
      locale: lang === "pt" ? "pt-BR" : "en-US",
      reducedMotion: motion,
      viewport: { width: 390, height: 844 },
    }));
  const tab = await ctx.newPage();
  tab.setDefaultTimeout(6000);
  tab.on("pageerror", (e) => errors.push(e.message));
  await tab.route("**/*", (r) => {
    if (r.request().resourceType() === "document" && r.request().url().startsWith(url))
      return r.fulfill({ path: game });
    errors.push("unexpected network request");
    return r.abort();
  });
  await tab.goto(url + "?lang=" + lang + "#case-1");
  await tab.waitForSelector(reopen ? "#platform" : ".q-seat");
  return tab;
}
const click = (p, id) => p.locator(key(id)).tap();
const has = (p, sel) => p.locator(sel).count();
const at = (p, id, part = 0, state = "") =>
  p.waitForSelector(
    '#platform[data-level="' +
      id +
      '"][data-part="' +
      part +
      '"]' +
      (state ? '[data-state="' + state + '"]' : ""),
  );
async function seed(tab, book, previous = null, temporary = null) {
  await tab.evaluate(
    ([k, s, old, book, previous, temporary]) => {
      sessionStorage.removeItem(s);
      sessionStorage.removeItem(k);
      localStorage.removeItem(old);
      if (book) localStorage.setItem(k, JSON.stringify(book));
      else localStorage.removeItem(k);
      if (previous) localStorage.setItem(old, JSON.stringify(previous));
      if (temporary) sessionStorage.setItem(k, JSON.stringify(temporary));
    },
    [trailKey, tripKey, oldTrailKey, book, previous, temporary],
  );
  await tab.reload();
  await tab.waitForSelector("#platform");
}
const book = (tab) => tab.evaluate((k) => JSON.parse(localStorage.getItem(k)), trailKey);
const draft = (tab) => tab.evaluate((k) => sessionStorage.getItem(k), tripKey);
async function choose(p, id, part = 0) {
  await seed(p, marks(id - 1, part));
  if (id > 1 && !part) await click(p, "play");
  await at(p, id, part);
}
async function solve(tab, p) {
  let s = initial(p);
  for (let count = 0; !s.solved && count < 35; count++) {
    const action = s.preview ? "study" : target(p, s);
    await click(tab, action === "study" ? action : "pick-" + action);
    s = move(p, s, action);
  }
  assert.ok(s.solved);
  await at(tab, p.id, p.part, "hit");
}
async function migrate() {
  const tab = await page();
  for (const [n, step] of [
    [9, 0],
    [19, 1],
    [89, 2],
    [119, 3],
    [120, 0],
  ]) {
    const before = { ...marks(n, step), helped: !!step };
    before.marks = "1" + before.marks.slice(1);
    await seed(tab, null, before);
    assert.deepEqual(await book(tab), { ...before, step: 0, helped: false });
    assert.deepEqual(await tab.evaluate((k) => JSON.parse(localStorage.getItem(k)), oldTrailKey), before);
    if (n < 120) {
      await click(tab, "play");
      await at(tab, n + 1);
    } else await tab.waitForSelector(".lx-ending");
  }
  await seed(tab, null, marks(19, 1), marks(34, 2));
  await at(tab, 35, 2);
  assert.deepEqual(await book(tab), marks(34, 2));
  await tab.close();
  console.log(name, "older saves, temporary recovery and v2.3 ending passed");
}
async function linked() {
  const tab = await page();
  await choose(tab, 8);
  await solve(tab, puzzle(8));
  await click(tab, "next");
  await at(tab, 8, 1);
  assert.equal(await has(tab, ".dt-row.selected"), 1);
  await choose(tab, 33, 1);
  assert.equal(await has(tab, ".dt-row.selected"), 2);
  await choose(tab, 35);
  await solve(tab, puzzle(35));
  await click(tab, "next");
  await at(tab, 35, 1);
  await tab.reload();
  await at(tab, 35, 1);
  await solve(tab, puzzle(35, 1));
  await click(tab, "next");
  await at(tab, 35, 2);
  const order = () =>
    tab.evaluate(() =>
      [...document.querySelectorAll(".dt-task .dt-seal,.dt-order .dt-seal")].map((el) =>
        el.getAttribute("aria-label"),
      ),
    );
  assert.deepEqual(await order(), ["banana", "sorvete"]);
  assert.equal(await has(tab, ".dt-row.selected"), 0);
  await click(tab, "language");
  assert.deepEqual(await order(), ["banana", "ice cream"]);
  await tab.reload();
  await at(tab, 35, 2);
  const p = puzzle(35, 2);
  const read = () => tab.locator(".lx-comment").textContent();
  const reasons = new Set();
  for (const n of [p.link.one, p.link.all, p.link.bulk]) {
    await click(tab, "pick-" + p.options.indexOf(n));
    reasons.add(await read());
    assert.equal(await has(tab, ".dt-row.selected"), 2);
  }
  assert.equal(reasons.size, 3);
  await solve(tab, p);
  assert.equal(await has(tab, ".dt-order>.dt-seal"), 0);
  assert.equal(await tab.locator("#lx-sub").textContent(), "2 + 1 = 3 bananas.");
  assert.equal((await book(tab)).marks.at(-1), "1");
  await tab.close();
  console.log(
    name,
    "stamp lesson, two-stamp order, reload, language change and three different wrong answers passed",
  );
}
async function replay() {
  const tab = await page();
  await seed(tab, marks(9));
  await click(tab, "album");
  assert.equal(await has(tab, key("bonus")), 0);
  const n = 66;
  const b = marks(n - 1);
  b.marks = "1" + b.marks.slice(1);
  await seed(tab, b);
  await click(tab, "play");
  const visible = puzzle(n);
  await click(tab, "study");
  await click(tab, "pick-" + visible.answers[0]);
  const original = await draft(tab);
  assert.deepEqual(JSON.parse(original).log, ["study", visible.answers[0]]);
  await click(tab, "map");
  await click(tab, "album");
  await click(tab, "bonus");
  await at(tab, 1);
  const answer = await tab.evaluate(() =>
    [...document.querySelectorAll(".q-seat")].findIndex(
      (el) =>
        el.querySelector(".q-bubble .q-item").dataset.pin !== el.querySelector(".q-bag .q-item").dataset.pin,
    ),
  );
  await click(tab, "pick-" + answer);
  assert.equal((await book(tab)).marks, "2".repeat(65));
  assert.equal(await draft(tab), original);
  await click(tab, "next");
  assert.ok(+(await tab.locator("#platform").getAttribute("data-level")) <= 65);
  await click(tab, "map");
  await click(tab, "play");
  await at(tab, n);
  assert.equal(await draft(tab), original);
  await tab.reload();
  await at(tab, n);
  assert.equal(await has(tab, ".lx-echo .heard"), 1);
  for (const k of visible.answers.slice(1)) await click(tab, "pick-" + k);
  assert.deepEqual(await book(tab), marks(66));
  await tab.close();
  console.log(name, "early challenge, recovered star, paused memory and return to campaign passed");
}

async function handOff() {
  for (const mode of ["no-preference", "reduce"]) {
    const tab = await page(mode);
    await tab.addInitScript(() => {
      window.recorded = [];
      const original = Element.prototype.animate;
      Element.prototype.animate = function (frames, options) {
        if (options?.id === "biti-file")
          window.recorded.push(
            this.closest(".dt-held,.dt-order,.dt-product,.lx-search")?.className.split(" ").at(-1),
          );
        return original.apply(this, arguments);
      };
    });
    const record = async () => tab.evaluate(() => window.recorded.splice(0));
    for (const n of [35, 114]) {
      await choose(tab, n);
      await solve(tab, puzzle(n, 0));
      assert.equal(await tab.locator(key("next")).textContent(), "Guardar");
      await click(tab, "next");
      await at(tab, n, 1);
      assert.equal(await has(tab, ".dt-held .dt-seal"), 1);
      assert.deepEqual(await record(), mode === "reduce" ? [] : ["dt-held"]);
      await solve(tab, puzzle(n, 1));
      assert.equal(await tab.locator(key("next")).textContent(), "Juntar");
      assert.equal(await has(tab, ".dt-pair .dt-seal"), 2);
      await click(tab, "next");
      await at(tab, n, 2);
      const dest = n === 35 ? ["dt-order", "dt-product"] : ["lx-search", "lx-search"];
      assert.deepEqual(await record(), mode === "reduce" ? [] : dest);
      await solve(tab, puzzle(n, 2));
      await click(tab, "map");
    }
    await tab.close();
  }
  console.log(name, "persistent badge, matching destinations and reduced-motion alternatives passed");
}
async function twoLiars() {
  const tab = await page();
  await choose(tab, 116);
  const count = async (k) => has(tab, key("pick-" + k) + " .recovered");
  for (let k = 0; k < 4; k++) assert.equal(await count(k), 0);
  await click(tab, "pick-2");
  assert.equal(await count(2), 4);
  assert.equal(await count(3), 0);
  await tab.reload();
  await at(tab, 116);
  assert.equal(await count(2), 4);
  await click(tab, "pick-3");
  assert.equal(await count(2), 4);
  assert.equal(await count(3), 2);
  await at(tab, 116, 0, "hit");
  await tab.close();
  console.log(name, "order swaps, interruption and substitution feedback passed");
}
async function lastClue() {
  const tab = await page();
  const ctx = tab.context();
  await choose(tab, 120, 9);
  await solve(tab, puzzle(120, 9));
  // Close BEFORE pressing the next button. Only completed evidence is
  // expected to survive a closed tab, including the two previous stamps.
  assert.deepEqual(await book(tab), marks(119, 10));
  await tab.close();
  const last = await page("reduce", "pt", ctx);
  await at(last, 120, 10);
  assert.equal(await last.locator(".dt-order>.dt-seal").getAttribute("aria-label"), "estrela");
  await solve(last, puzzle(120, 10));
  await click(last, "next");
  await at(last, 120, 11);
  await solve(last, puzzle(120, 11));
  await click(last, "next");
  await last.waitForSelector(".lx-celebrate");
  assert.deepEqual(await book(last), marks(120));
  await ctx.close();
  console.log(name, "closed tab and resumed the last act with the right stamp");
}
async function light() {
  const tab = await page("reduce", "en");
  for (let w = 0; w < 12; w++) {
    const id = 10 * (w + 1),
      part = levels[id - 1].length - 1;
    await seed(tab, marks(id - 1, part));
    await at(tab, id, part);
    const lamp = tab.locator(".lx-stage, .q-console").first();
    assert.equal(await lamp.getAttribute("data-lamp"), "off");
    if (w === 1)
      assert.equal(
        await tab.locator(".lx-beacon .dt-payoff").evaluate((el) => getComputedStyle(el).opacity),
        "0",
      );
    await solve(tab, puzzle(id, part));
    assert.equal(await lamp.getAttribute("data-lamp"), "lit");
    if (w === 1)
      assert.equal(
        await tab.locator(".lx-beacon .dt-payoff").evaluate((el) => getComputedStyle(el).opacity),
        "1",
      );
    await click(tab, "map");
    if (id === 120) {
      await tab.waitForSelector(".lx-ending");
      break;
    }
    await click(tab, "previous");
    assert.equal(await tab.locator(".lx-map").getAttribute("data-lamp"), "lit");
    assert.equal(await has(tab, ".lx-stop.gold"), 10);
    assert.equal(
      await tab.evaluate(() => document.getAnimations().filter((a) => a.id?.startsWith("biti-look")).length),
      0,
    );
  }
  await tab.close();
  console.log(name, "12 district rewards, completed maps and reduced motion passed");
}
async function shortWindow() {
  const tab = await page("reduce", "en");
  for (const [width, height, id, part] of [
    [480, 320, 10, 0],
    [480, 320, 35, 2],
    [480, 320, 116, 0],
    [480, 615, 115, 3],
    [506, 620, 115, 3],
  ]) {
    await tab.setViewportSize({ width, height });
    await choose(tab, id, part);
    const visible = await tab.evaluate(async () => {
      await document.fonts.ready;
      return [
        ...document.querySelectorAll("#platform button,.dt-row,.dt-print,.dt-ledger,.lx-comment"),
      ].every((node) => {
        const b = node.getBoundingClientRect();
        if (!b.width) return true;
        if (b.top < -0.5 || b.left < -0.5 || b.bottom > innerHeight + 0.5 || b.right > innerWidth + 0.5)
          return false;
        return node.tagName !== "BUTTON" || (b.width >= 43.95 && b.height >= 43.95);
      });
    });
    assert.ok(visible, "Clue or control outside " + width + "x" + height + " in " + id);
    await solve(tab, puzzle(id, part, 0));
  }
  await tab.close();
  console.log(name, "narrow train, stamps, double bag and six-step routes passed");
}
try {
  await shortWindow();
  await migrate();
  await linked();
  await replay();
  await handOff();
  await twoLiars();
  await lastClue();
  await light();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
