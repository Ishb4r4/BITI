// Test the distributed HTML. Fixture storage belongs to a fresh,
// offline, synthetic origin. No hidden URL or test hook inside the game.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright-core";
import { puzzle, levels, initial, move, target } from "../src/trail.mjs";
import {
  trailKey,
  tripKey,
  oldTrailKey,
  priorTrailKey,
  previousTrailKey,
  importTrail,
  exportTrail,
} from "../src/fieldbook.mjs";
const name = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[name].launch({
  executablePath: process.env[name.toUpperCase() + "_PATH"] || undefined,
});
const game = fileURLToPath(new URL("../index.html", import.meta.url));
const url = "https://play.test/BITI/";
const errors = [];
const key = (x) => '[data-lx="' + x + '"]';
const marks = (n, step = 0) => ({ marks: "3".repeat(n), step, ceiling: 3 });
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
// Old records are visible and portable but no longer create a head start.
// The old parser is still checked against every original checkpoint.
async function firstJourney(tab, expected) {
  await at(tab, 1, 0, "ask");
  assert.equal((await book(tab))?.marks ?? "", "");
  await click(tab, "map");
  await click(tab, "album");
  assert.match(await tab.locator(".lx-bar>span").textContent(), /^0\/450/);
  assert.match(await tab.locator(".lx-archive summary").textContent(), /Trilha anterior/);
  await tab.locator(".lx-archive summary").click();
  const event = tab.waitForEvent("download");
  await click(tab, "save-history");
  const data = await readFile(await (await event).path(), "utf8");
  assert.deepEqual(importTrail(data), expected);
  assert.equal(importTrail(data, true), null);
  await tab
    .locator("#lx-import")
    .setInputFiles({ name: "old.json", mimeType: "application/json", buffer: Buffer.from(data) });
  await tab.waitForFunction(() =>
    document.querySelector("#lx-feedback")?.textContent.includes("Trilha anterior"),
  );
  assert.equal(await has(tab, key("accept")), 0);
  assert.equal((await book(tab))?.marks ?? "", "");
  await click(tab, "unfold");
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
    const before = { marks: "2".repeat(n), step, helped: !!step };
    before.marks = "1" + before.marks.slice(1);
    await seed(tab, null, before);
    await firstJourney(tab, { ...marks(n), marks: before.marks.replaceAll("2", "3") });
    assert.deepEqual(await tab.evaluate((k) => JSON.parse(localStorage.getItem(k)), oldTrailKey), before);
    await click(tab, "play");
    await at(tab, 1);
  }
  await seed(tab, null, { marks: "2".repeat(19), step: 1, helped: false }, marks(34, 2));
  await at(tab, 35, 2);
  assert.deepEqual(await book(tab), marks(34, 2));
  await tab.close();
  console.log(name, "older saves, temporary recovery and v2.3 ending passed");
}
// Same origin, same link as a 120-level installation. Nothing is written
// back to the old storage, even if the player completes another level.
async function upgradeAndPlay() {
  const tab = await page();
  for (const [n, step, helped] of [
    [34, 2, false],
    [34, 2, true],
    [35, 0, false],
    [119, 11, true],
    [120, 0, false],
  ]) {
    const previous = { marks: "1" + "2".repeat(n - 1), step, helped };
    await tab.evaluate(
      ([key, old, session, contents]) => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(session);
        localStorage.setItem(old, JSON.stringify(contents));
      },
      [trailKey, priorTrailKey, tripKey, previous],
    );
    await tab.reload();
    const expected = { marks: "1" + "3".repeat(n - 1), step, ceiling: helped ? 1 : 3 };
    await firstJourney(tab, expected);
    // Explicitly carry a current-format checkpoint into the same situation
    // to verify every stage end and score constraint from the old suite.
    await seed(tab, expected);
    if (!step) await click(tab, "play");
    await at(tab, n + 1, step);
    if (step === levels[n].length - 1) {
      await solve(tab, puzzle(n + 1, step));
      assert.equal((await book(tab)).marks, expected.marks + (helped ? "1" : "3"));
      assert.equal(await has(tab, ".dt-scoreline .dt-star.earned"), helped ? 1 : 3);
    }
    assert.deepEqual(await tab.evaluate((k) => JSON.parse(localStorage.getItem(k)), priorTrailKey), previous);
  }
  await tab.close();
  console.log(name, "2.4 stays archived, new-format checkpoints on 35, 120 and 121 passed");
}
async function freshLine() {
  const tab = await page();
  const old = { marks: "123".repeat(7), step: 0, ceiling: 3 };
  const full = marks(150);
  const oldRun = JSON.stringify({ id: 22, part: 0, variant: 0, ceiling: 3, bonus: false, log: [] });
  await tab.evaluate(
    ([key, a, b, t]) => {
      localStorage.setItem(key, JSON.stringify(a));
      sessionStorage.setItem(key, JSON.stringify(b));
      sessionStorage.setItem("biti.lights.session.3", t);
    },
    [previousTrailKey, old, full, oldRun],
  );
  await tab.reload();
  await firstJourney(tab, full);
  await click(tab, "play");
  await solve(tab, puzzle(1));
  assert.deepEqual(await book(tab), marks(1));
  await tab.reload();
  await click(tab, "play");
  await at(tab, 2);
  assert.deepEqual(
    await tab.evaluate(
      (key) => [
        localStorage.getItem(key),
        sessionStorage.getItem(key),
        sessionStorage.getItem("biti.lights.session.3"),
      ],
      previousTrailKey,
    ),
    [JSON.stringify(old), JSON.stringify(full), oldRun],
  );
  await solve(tab, puzzle(2));
  await tab.reload();
  assert.deepEqual(await book(tab), marks(2));
  await tab.close();
  console.log(name, "old 2.5 book, session and farthest archive intact; one fresh start, two reloads passed");
}
async function archiveLabels() {
  for (const lang of ["pt", "en"]) {
    const tab = await page("reduce", lang);
    for (const amount of [1, 2]) {
      const old = marks(amount);
      await tab.evaluate(
        ([key, raw]) => localStorage.setItem(key, raw),
        [previousTrailKey, JSON.stringify(old)],
      );
      await tab.reload();
      await at(tab, 1, 0, "ask");
      await click(tab, "map");
      await click(tab, "album");
      const unit = amount === 1 ? (lang === "pt" ? "fase" : "level") : lang === "pt" ? "fases" : "levels";
      const count = amount + " " + unit + ".";
      assert.ok((await tab.locator(".lx-archive p").textContent()).endsWith(count));
      for (const previous of [true, false]) {
        await tab
          .locator("#lx-import")
          .setInputFiles({
            name: "BITI.json",
            mimeType: "application/json",
            buffer: Buffer.from(exportTrail(old, previous)),
          });
        const feedback = previous ? "#lx-feedback" : ".lx-confirm p";
        await tab.waitForFunction(
          ([selector, phrase]) => document.querySelector(selector)?.textContent.includes(phrase),
          [feedback, count],
        );
        assert.equal(await has(tab, key("accept")), previous ? 0 : 1);
      }
      await click(tab, "decline");
      assert.equal((await book(tab))?.marks ?? "", "");
    }
    await tab.close();
  }
  console.log(name, "singular and plural in previous record, archive notice and current import in PT and EN");
}
async function medals() {
  const tab = await page();
  const stars = async (score, best = score) => {
    await at(tab, 2, 0, "hit");
    assert.equal(await has(tab, ".dt-scoreline .dt-star"), 3);
    assert.equal(await has(tab, ".dt-scoreline .dt-star.earned"), score);
    assert.equal(await has(tab, ".dt-scoreline .dt-star.empty"), 3 - score);
    assert.equal((await book(tab)).marks, "3" + best);
  };
  await choose(tab, 2);
  const again = async () => {
    await at(tab, 2);
    const { variant } = JSON.parse(await draft(tab));
    assert.ok(variant > 0);
    return puzzle(2, 0, variant);
  };
  assert.match(await tab.locator(key("hint")).getAttribute("aria-description"), /até 2 estrelas/);
  assert.equal(await tab.locator(".dt-max").textContent(), "até 2 ★");
  await click(tab, "hint");
  assert.match(await tab.locator(key("hint")).getAttribute("aria-description"), /até 1 estrela/);
  assert.equal(await tab.locator(".dt-max").textContent(), "até 1 ★");
  await click(tab, "hint");
  await tab.reload();
  await at(tab, 2, 0, "show");
  await solve(tab, puzzle(2));
  await stars(1);
  await click(tab, "retry");
  const p = await again();
  await click(tab, "pick-" + ((p.answers[0] + 1) % p.rows.length));
  await solve(tab, p);
  await stars(2);
  await click(tab, "next");
  await click(tab, "album");
  assert.match(await tab.locator(".lx-bar>span").textContent(), /5\/450/);
  assert.equal(await has(tab, ".dt-rules p"), 3);
  await click(tab, "chase");
  await solve(tab, await again());
  await stars(3);
  await click(tab, "next");
  assert.equal(await has(tab, key("level-2") + " .dt-star.earned"), 3);
  assert.match(await tab.locator(".dt-place-score").textContent(), /6\/30/);
  await click(tab, "level-2");
  const last = await again();
  await click(tab, "hint");
  await click(tab, "hint");
  await solve(tab, last);
  await stars(1, 3);
  assert.match(await tab.locator(".lx-comment").textContent(), /recorde.*3 estrelas/);
  await click(tab, "next");
  await click(tab, "album");
  assert.equal(await has(tab, key("chase")), 0);
  await tab.close();
  console.log(name, "reveal, retry, error, chase, 1 → 2 → 3, perfect score protected on a weaker replay");
}
async function outtakes() {
  const tab = await page();
  await seed(tab, marks(9));
  await click(tab, "album");
  assert.equal(await has(tab, key("cinema")), 0);
  await seed(tab, { ...marks(10), marks: "3233333333" });
  await click(tab, "album");
  await click(tab, "cinema");
  assert.equal(await has(tab, key("forward")), 0);
  assert.equal(await has(tab, key("screening")), 0);
  assert.match(await tab.locator(".dt-script small").textContent(), /29\/30.*1 estrela/);
  await click(tab, "practice");
  await at(tab, 2);
  const ticket = await draft(tab);
  await tab.reload();
  await at(tab, 2);
  assert.equal(await draft(tab), ticket);
  await solve(tab, puzzle(2, 0, JSON.parse(await draft(tab)).variant));
  assert.match(await tab.locator(".lx-comment").textContent(), /30 estrelas/);
  assert.equal(await tab.locator(key("next")).textContent(), "Cena");
  await click(tab, "next");
  await click(tab, "screening");
  assert.match(await tab.locator(".dt-script p").textContent(), /cacho/);
  await click(tab, "language");
  assert.match(await tab.locator(".dt-script p").textContent(), /bunch/);
  await click(tab, "language");
  await tab.keyboard.press("Escape");
  assert.equal(await has(tab, ".lx-page"), 1);
  await click(tab, "unfold");
  assert.deepEqual(await book(tab), marks(10));
  await seed(tab, marks(150));
  await click(tab, "album");
  await click(tab, "cinema");
  const visited = new Set();
  for (let i = 0; i < 15; i++) {
    await click(tab, "forward");
    assert.equal(await has(tab, '[data-shot="' + i + '"]'), 1);
    const caption = () => tab.locator(".dt-script p").textContent();
    visited.add(await caption());
    await click(tab, "screening");
    assert.equal(await has(tab, ".dt-rolling"), 1);
    visited.add(await caption());
    const intact = await tab.evaluate(() => {
      const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
      if (ids.length !== new Set(ids).size) return false;
      if ([...document.querySelectorAll("use")].some((n) => !document.querySelector(n.getAttribute("href"))))
        return false;
      return [...document.querySelectorAll(".dt-theater button")].every((n) => {
        const r = n.getBoundingClientRect();
        return (
          r.width >= 43.95 &&
          r.height >= 43.95 &&
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("button") === n
        );
      });
    });
    assert.ok(intact, "scene " + (i + 1));
  }
  assert.equal(visited.size, 30);
  await tab.keyboard.press("ArrowRight");
  assert.equal(await has(tab, '[data-shot="0"]'), 1);
  await tab.keyboard.press("ArrowLeft");
  assert.equal(await has(tab, '[data-shot="14"]'), 1);
  assert.deepEqual(await book(tab), marks(150));
  await tab.close();
  console.log(
    name,
    "all 15 outtakes, 30 illustrated beats, final unlock, arrow keys, translation and return passed",
  );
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
  assert.equal((await book(tab)).marks.at(-1), "2");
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
  assert.equal((await book(tab)).marks, "3".repeat(65));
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
async function replayBeforeNext() {
  const tab = await page();
  await seed(tab, marks(8));
  await click(tab, "play");
  await at(tab, 9);
  await click(tab, "hint");
  const original = await draft(tab);
  await click(tab, "map");
  await click(tab, "level-8");
  await at(tab, 8);
  const [, saved] = JSON.parse(await draft(tab));
  const { variant } = JSON.parse(saved);
  assert.ok(variant > 0);
  await click(tab, "hint");
  await solve(tab, puzzle(8, 0, variant));
  await tab.reload();
  await at(tab, 8, 1);
  assert.equal(await tab.locator(".dt-max").textContent(), "até 2 ★");
  await solve(tab, puzzle(8, 1, variant));
  assert.equal(await has(tab, ".dt-scoreline .dt-star.earned"), 2);
  assert.equal(await draft(tab), original);
  await click(tab, "next");
  await click(tab, "play");
  await at(tab, 9, 0, "help");
  assert.equal(await draft(tab), original);
  assert.deepEqual(await book(tab), marks(8));
  await tab.close();
  console.log(name, "ordinary map replay, early reload, score and paused main clue preserved");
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
  await at(last, 121);
  assert.deepEqual(await book(last), marks(120));
  await ctx.close();
  console.log(name, "closed tab and resumed the last act with the right stamp");
}
async function light() {
  const tab = await page("reduce", "en");
  for (let w = 0; w < 15; w++) {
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
    if (id === 150) {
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
  console.log(name, "15 district rewards, completed maps and reduced motion passed");
}
async function shortWindow() {
  const tab = await page("reduce", "en");
  for (const [width, height, id, part] of [
    [480, 320, 10, 0],
    [480, 320, 35, 2],
    [480, 320, 116, 0],
    [480, 615, 115, 3],
    [506, 620, 115, 3],
    [480, 320, 126, 0],
    [480, 320, 136, 0],
    [480, 320, 146, 0],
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
  await freshLine();
  await archiveLabels();
  await upgradeAndPlay();
  await medals();
  await outtakes();
  await linked();
  await replay();
  await handOff();
  await twoLiars();
  await replayBeforeNext();
  await lastClue();
  await light();
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
