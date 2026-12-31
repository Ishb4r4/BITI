// Run the real, built, self-contained application. No test-only routes,
// unlocked boards or debug features are included in the delivered game.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright-core";
import { puzzle, levels, total, getWorld, turn } from "../src/trail.mjs";
import { trailKey, tripKey, exportTrail, importTrail } from "../src/fieldbook.mjs";

const engine = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[engine].launch({
  executablePath: process.env[engine.toUpperCase() + "_PATH"] || undefined,
});
const base = "https://game.test/BITI/",
  game = fileURLToPath(new URL("../index.html", import.meta.url));
const problems = [];
const btn = (p, id) => p.locator(`[data-lx="${id}"]`);
const tap = (p, id) => btn(p, id).tap();
const at = (p, id, part = 0) => p.locator(`#platform[data-level="${id}"][data-part="${part}"]`).waitFor();
const read = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), trailKey);
const bookOf = (solved, step = 0, rank = "3") => ({ marks: rank.repeat(solved), step, ceiling: 3 });
const muted = async (p) => {
  if ((await btn(p, "sound").getAttribute("aria-pressed")) === "true") await tap(p, "sound");
};
async function create({ w = 390, h = 844, lang = "pt", motion = false, parent } = {}) {
  const ctx =
    parent ||
    (await browser.newContext({
      viewport: { width: w, height: h },
      hasTouch: true,
      locale: lang === "pt" ? "pt-BR" : "en-US",
      reducedMotion: motion ? "no-preference" : "reduce",
    }));
  const p = await ctx.newPage();
  p.setDefaultTimeout(8500);
  p.on("pageerror", (error) => problems.push(String(error)));
  await p.route("**/*", (r) => {
    const u = r.request().url();
    if (u.startsWith("file://")) return r.continue();
    if (u.startsWith(base) && r.request().resourceType() === "document") return r.fulfill({ path: game });
    problems.push("Unexpected web request " + u.split("?")[0]);
    return r.abort();
  });
  return p;
}
async function enter(p, url = "") {
  await p.goto(base + url);
  await p.waitForSelector("#platform");
  await p.evaluate(() => document.fonts.ready);
}
async function geometry(p, tag) {
  const bad = await p.evaluate(() => {
    const errs = [],
      seen = new Set();
    if (
      document.documentElement.scrollHeight > innerHeight + 2 ||
      document.documentElement.scrollWidth > innerWidth + 1
    )
      errs.push("unexpected scroll");
    if (document.querySelectorAll("h1").length !== 1) errs.push("heading");
    for (const el of document.querySelectorAll("[id]")) {
      if (seen.has(el.id)) errs.push("duplicate " + el.id);
      seen.add(el.id);
    }
    for (const icon of document.querySelectorAll(".lx .q-pin use")) {
      if (!document.querySelector(icon.getAttribute("href"))) errs.push("missing sticker");
    }
    // Reflections inside a translated group must not put building parts
    // outside the miniature's own viewBox. Light beams may project outwards.
    for (const toy of document.querySelectorAll(".lx-toys .lx-toy")) {
      const outer = toy.getBoundingClientRect();
      for (const part of toy.querySelectorAll("path,rect,ellipse,circle")) {
        if (part.closest(".lx-beam")) continue;
        const a = part.getBoundingClientRect();
        if (a.x > outer.right || a.right < outer.x || a.y > outer.bottom || a.bottom < outer.top)
          errs.push("detached art " + toy.getAttribute("class"));
      }
    }
    for (const el of document.querySelectorAll("#platform button")) {
      const { x, y, width: w, height: h } = el.getBoundingClientRect();
      if (el.getAttribute("aria-disabled") === "true" || !w || !h) continue;
      const name = el.dataset.lx;
      if (!el.textContent.trim() && !el.getAttribute("aria-label")) errs.push("unlabeled " + name);
      if (x < -0.5 || x + w > innerWidth + 0.5 || y < -0.5 || y + h > innerHeight + 0.5)
        errs.push("clipped " + name);
      if (!el.disabled && document.elementFromPoint(x + w / 2, y + h / 2)?.closest("button") !== el)
        errs.push("blocked " + name);
      if (w < 43.95 || h < 43.95) errs.push("small " + name + " " + w + "×" + h);
    }
    return errs;
  });
  assert.deepEqual(bad, [], tag + " " + JSON.stringify(bad));
}
function actions(data) {
  if (data.kind === "wire") {
    const keys = [];
    for (const k of data.editable) {
      let x = data.initial[k];
      while (x !== data.reference[k]) {
        keys.push(k);
        x = turn(x);
      }
    }
    return keys;
  }
  const order = data.kind === "double" ? [...data.answers].reverse() : data.answers;
  return data.kind === "echo" && data.rank >= 3 ? ["study", ...order] : order;
}
async function selectAll(p, data, fn = tap) {
  for (const k of actions(data)) await fn(p, typeof k === "number" ? "pick-" + k : k);
  await p.locator('#platform[data-state="hit"]').waitFor();
}
async function wholeJourney() {
  const p = await create();
  await enter(p);
  await at(p, 1);
  await muted(p);
  let clues = 0,
    steps = 0;
  for (let id = 1; id <= total; id++) {
    const parts = levels[id - 1];
    for (let part = 0; part < parts.length; part++) {
      const data = puzzle(id, part);
      const label = id + "." + part + " " + data.kind;
      await at(p, id, part);
      assert.equal(await p.locator("#platform").getAttribute("data-kind"), data.kind);
      await geometry(p, label);
      await selectAll(p, data);
      await geometry(p, label + " win");
      steps += actions(data).length;
      clues++;
      const end = part === parts.length - 1;
      assert.equal(await p.locator(".dt-scoreline .earned").count(), end ? 3 : 0, label + " stars");
      const wanted = end ? bookOf(id) : bookOf(id - 1, part + 1);
      assert.deepEqual(await read(p), wanted, label + " persisted before departure");
      if (!end) {
        if ((id === 120 && part === 1) || (id === 150 && [3, 7, 11].includes(part))) {
          await p.reload();
          await at(p, id, part + 1);
        } else await tap(p, "next");
        continue;
      }
      if (id === total) {
        await tap(p, "next");
        await p.locator(".lx-celebrate").waitFor();
        assert.equal(await p.locator(".lx-candles .lx-light").count(), 15);
        assert.equal(await p.locator(".lx-ending strong").textContent(), "150 fases · 15 luzes · 450 ★");
        await tap(p, "bonus");
        await p.locator('[data-screen="puzzle"]').waitFor();
        assert.deepEqual(await read(p), bookOf(150));
        break;
      }
      if (id % 10 === 0 || id === 1) {
        // Let the actual map take over, then use a pad on every transition.
        await tap(p, "map");
        await p.locator(".lx-map").waitFor();
        await geometry(p, label + " map");
        const ready = btn(p, "level-" + (id + 1));
        assert.equal(await ready.getAttribute("aria-current"), "step");
        assert.equal(
          await p.locator(".lx-destination small").textContent(),
          "Lugar " + (getWorld(id + 1) + 1) + " / 15",
        );
        assert.equal(await p.locator(".lx-stop").count(), 10);
        await ready.tap();
      } else await tap(p, "next");
    }
    if (id % 10 === 0) console.log(engine, "level", id, "complete");
  }
  assert.equal(clues, 450);
  await p.context().close();
  console.log(
    engine,
    total,
    "levels",
    clues,
    "puzzles",
    steps,
    "answer taps, 15 maps, party and surprise replay passed",
  );
}
async function first() {
  const p = await create({ w: 320, h: 568, motion: true });
  await enter(p, "?lang=pt#case-1");
  await at(p, 1);
  assert.equal(await p.locator("h1").textContent(), "Quem mentiu?");
  assert.equal(await p.locator(".q-seat").count(), 3);
  await geometry(p, "first screen");
  const seatNames = await p
    .locator(".q-seat")
    .evaluateAll((els) =>
      els.map((el) => [
        el.querySelector(".q-name").textContent,
        ...[...el.querySelectorAll("use")]
          .map((u) => u.getAttribute("href"))
          .filter((id) => id.startsWith("#sticker-")),
      ]),
    );
  assert.deepEqual(seatNames, [
    ["Rita", "#sticker-apple", "#sticker-cake"],
    ["Nino", "#sticker-fish", "#sticker-fish"],
    ["Olívia", "#sticker-ice", "#sticker-ice"],
  ]);
  await tap(p, "pick-1");
  assert.match(await p.locator(".lx-comment").textContent(), /Nino/);
  await tap(p, "hint");
  await tap(p, "hint");
  assert.equal(await p.locator(".lx-see").getAttribute("data-lx"), "pick-0");
  await tap(p, "language");
  assert.equal(await p.locator("h1").textContent(), "Who lied?");
  await p.reload();
  await p.locator(".lx-see").waitFor();
  assert.ok(await btn(p, "pick-1").isDisabled());
  await p.locator(".q-seat").first().locator(".q-bag").tap();
  assert.equal((await read(p)).marks, "1");
  await p.locator(".lx-traveller.walking .lx-bounce").waitFor();
  const duration = await p
    .locator(".lx-traveller")
    .evaluate((el) => el.getAnimations()[0]?.effect?.getComputedTiming().duration);
  assert.ok(duration > 200);
  await p.reload();
  await p.locator(".lx-map").waitFor();
  assert.equal(await btn(p, "level-2").getAttribute("aria-current"), "step");
  const locked = btn(p, "level-5");
  assert.equal(await locked.getAttribute("aria-disabled"), "true");
  const r = await locked.boundingBox();
  await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2);
  assert.match(await p.locator("#lx-caption").textContent(), /level 2/i);
  assert.equal((await read(p)).marks, "1");
  await tap(p, "level-1");
  const other = await p
    .locator(".q-seat")
    .evaluateAll((els) =>
      els.findIndex(
        (el) =>
          el.querySelector(".q-bubble use").getAttribute("href") !==
          el.querySelector(".q-bag use").getAttribute("href"),
      ),
    );
  await p.keyboard.press(String(other + 1));
  assert.equal((await read(p)).marks, "3");
  await p.keyboard.press("Enter");
  await btn(p, "play").waitFor();
  await tap(p, "play");
  await at(p, 2);
  await tap(p, "map");
  await tap(p, "short");
  await p.locator('[data-quick="seat-0"]').waitFor();
  await p.locator('[data-quick="map"]').tap();
  await btn(p, "play").waitFor();
  await tap(p, "story");
  await p.locator("#openingBack").tap();
  await btn(p, "play").waitFor();
  await tap(p, "play");
  await at(p, 2);
  await p.context().close();
  console.log(
    engine,
    "first click, two hints, switching language, autosave, animated travel, replay, locks and alternate modes passed",
  );
}

async function keyboard() {
  const p = await create({ w: 360, h: 640 });
  const focused = () => p.evaluate(() => document.activeElement?.dataset.lx);
  const press = (k) => p.keyboard.press(k);
  await enter(p, "?lang=pt#case-1");
  await press("ArrowRight");
  assert.equal(await focused(), "pick-0");
  await press("ArrowRight");
  assert.equal(await focused(), "pick-1");
  await press("ArrowLeft");
  assert.equal(await focused(), "pick-0");
  await press("Enter");
  assert.equal(await focused(), "next");
  await press("Enter");
  await at(p, 2);
  await press("Escape");
  await btn(p, "play").waitFor();
  await press("ArrowRight");
  await btn(p, "level-11").waitFor();
  await press("ArrowLeft");
  await btn(p, "level-2").waitFor();
  await press("Enter");
  await at(p, 2);
  await p.evaluate(
    ([k, j, v]) => {
      localStorage.setItem(k, v);
      sessionStorage.removeItem(j);
    },
    [trailKey, tripKey, JSON.stringify(bookOf(47))],
  );
  await p.reload();
  await press("Enter");
  await at(p, 48);
  // Use a column without a gap to reach row four where shortcuts run out.
  const col = ((puzzle(48).start % 4) + 1) % 4;
  await btn(p, "pick-" + col).focus();
  for (const step of [1, 2, 3]) {
    await press("ArrowDown");
    assert.equal(await focused(), "pick-" + (step * 4 + col));
  }
  await p.setViewportSize({ width: 844, height: 390 });
  await press("ArrowUp");
  assert.equal(await focused(), "pick-" + (8 + col));
  await press("Escape");
  await btn(p, "play").waitFor();
  await tap(p, "previous");
  await tap(p, "previous");
  await tap(p, "previous");
  await tap(p, "level-11");
  const clue = p.locator(".lx-shadow");
  const desc = await clue.getAttribute("aria-label");
  assert.ok(desc.startsWith("Sombras. "));
  const opts = p.locator(".lx-option");
  const labels = () => opts.evaluateAll((nodes) => nodes.map((b) => b.getAttribute("aria-label")));
  assert.equal((await labels()).filter((txt) => desc === "Sombras. " + txt).length, 0);
  await tap(p, "hint");
  assert.equal((await labels()).filter((txt) => desc === "Sombras. " + txt).length, 1);
  await p.context().close();
  console.log(engine, "arrow keys, orientation changes and accessible silhouettes passed");
}
async function portable() {
  const p = await create({ lang: "en", w: 844, h: 390 });
  await enter(p, "#map");
  await tap(p, "album");
  assert.equal(await p.locator(".lx-post").count(), 15);
  await p.locator(".lx-backup summary").click();
  assert.ok(await btn(p, "save-trip").isDisabled());
  const load = (raw) =>
    p
      .locator("#lx-import")
      .setInputFiles({ name: "BITI.json", mimeType: "application/json", buffer: Buffer.from(raw) });
  await load('{"marks":"2","step":0,"helped":false}');
  await p.locator("#lx-feedback").filter({ hasText: "safe" }).waitFor();
  assert.equal(await read(p), null);
  const older = bookOf(63, 0, "1");
  await load(exportTrail(older));
  await tap(p, "decline");
  assert.equal(await read(p), null);
  await load(exportTrail(older));
  await tap(p, "accept");
  assert.deepEqual(await read(p), older);
  await load(exportTrail(bookOf(19)));
  await tap(p, "accept");
  const expected = { ...older, marks: "3".repeat(19) + "1".repeat(44) };
  assert.deepEqual(await read(p), expected);
  const received = p.waitForEvent("download");
  await tap(p, "save-trip");
  const file = await received;
  assert.ok(file.suggestedFilename().endsWith(".json"));
  assert.deepEqual(importTrail(await readFile(await file.path(), "utf8")), expected);
  await tap(p, "unfold");
  await tap(p, "play");
  await at(p, 64);
  await tap(p, "map");
  await tap(p, "following");
  assert.ok(await btn(p, "home-map").isVisible());
  await tap(p, "home-map");
  await tap(p, "resume");
  await at(p, 64);
  await geometry(p, "landscape");
  await tap(p, "pick-" + puzzle(64).answers[0]);
  await p.reload();
  await at(p, 64);
  assert.equal(await p.locator(".lx-chip.heard").count(), 1);
  const peer = await create({ parent: p.context() });
  await enter(peer, "#map");
  await peer.evaluate(([k, val]) => localStorage.setItem(k, val), [trailKey, JSON.stringify(bookOf(85))]);
  await peer.close();
  await at(p, 64);
  await tap(p, "map");
  await tap(p, "home-map");
  await tap(p, "play");
  await at(p, 86);
  assert.equal((await read(p)).marks.length, 85);
  await p.context().close();
  console.log(
    engine,
    "import and export, merge, decline, mid-clue recovery, other tabs and locked locations passed",
  );
}
async function cluesAndKeys() {
  const p = await create({ w: 320, h: 568 });
  const comment = () => p.locator(".lx-comment").textContent();
  const press = (key) => p.keyboard.press(key);
  const go = async (n, variant = 0) => {
    await p.evaluate(
      ([key, trip, saved, draft]) => {
        localStorage.setItem(key, JSON.stringify(saved));
        if (draft) sessionStorage.setItem(trip, JSON.stringify(draft));
        else sessionStorage.removeItem(trip);
      },
      [
        trailKey,
        tripKey,
        bookOf(variant ? n : n - 1),
        variant ? { id: n, variant, part: 0, ceiling: 3, log: [], shown: false } : null,
      ],
    );
    await p.reload();
    if (!variant) await tap(p, "play");
    await at(p, n);
  };
  if (engine === "chromium") await p.emulateMedia({ forcedColors: "active" });
  await enter(p, "?lang=pt#case-1");
  await tap(p, "hint");
  await tap(p, "hint");
  assert.match(await comment(), /Rita/);
  if (engine === "chromium") {
    assert.ok(await p.evaluate(() => matchMedia("(forced-colors:active)").matches));
    assert.equal(
      await p.locator(".lx-see .q-bag").evaluate((el) => getComputedStyle(el).outlineStyle),
      "double",
    );
    await p.emulateMedia({ forcedColors: "none" });
  }
  await geometry(p, "last hint names the passenger");
  await go(66);
  assert.equal(await comment(), "Desta vez vou esconder a fila. Pode olhar sem pressa.");
  await tap(p, "study");
  assert.equal(await comment(), "Rever mostra a fila e vale como dica.");
  assert.equal(await btn(p, "look").getAttribute("aria-label"), "Rever a fila. Conta como dica.");
  await tap(p, "hint");
  await tap(p, "hint");
  const active = await p.locator('.lx-choice[data-result="show"]').getAttribute("data-lx");
  await tap(p, "look");
  const returned = "A fila voltou! Você pode continuar de onde parou.";
  assert.equal(await comment(), returned);
  assert.equal(await p.locator("#platform").getAttribute("data-state"), "preview");
  assert.equal(await p.locator('[data-lx^="pick-"]').count(), 0);
  assert.match(await p.locator("#announcer").textContent(), /Pronto/);
  await p.reload();
  await btn(p, "study").waitFor();
  assert.equal(await comment(), returned);
  await tap(p, "study");
  assert.equal(await p.locator('.lx-choice[data-result="show"]').getAttribute("data-lx"), active);
  await tap(p, active);
  assert.equal(await p.locator(".lx-chip.heard").count(), 1);
  await tap(p, "look");
  await p.reload();
  await btn(p, "study").waitFor();
  assert.equal(await comment(), returned);
  await tap(p, "study");
  assert.equal(await p.locator(".lx-chip.heard").count(), 1);
  await go(51, 12);
  assert.match(await comment(), /gira uma peça/);
  await go(31);
  assert.equal(await btn(p, "pick-1").textContent(), "1");
  assert.equal(await btn(p, "pick-1").getAttribute("aria-keyshortcuts"), "1");
  await press("9");
  assert.equal(await p.locator("#platform").getAttribute("data-state"), "ask");
  await press("1");
  await btn(p, "next").waitFor();
  assert.deepEqual(await read(p), bookOf(31));
  await go(101);
  await press("4");
  await btn(p, "next").waitFor();
  assert.deepEqual(await read(p), bookOf(101));
  await go(93, 1);
  const original = await p.locator("#lx-sub").textContent();
  await press("1");
  assert.match(await p.locator("#lx-sub").textContent(), /segundo/);
  await press("Backspace");
  assert.equal(await p.locator("#lx-sub").textContent(), original);
  await press("1");
  await press("ArrowRight");
  assert.equal(await p.locator("#lx-sub").textContent(), original);
  await press("1");
  await press("2");
  await btn(p, "next").waitFor();
  assert.equal(await p.locator('.lx-choice[data-result="hit"] strong').textContent(), "12");
  assert.deepEqual(await read(p), bookOf(93));
  await p.context().close();
  console.log(
    engine,
    "hint visibility, peeking after two hints, accessible number answers and two-digit input passed",
  );
}

async function storageLimits() {
  // Reads succeed but the system refuses to write another byte to disk.
  // The temporary backup and the log of individual moves must both survive.
  const p = await create({ w: 320, h: 568 });
  await p.addInitScript((key) => {
    if (sessionStorage.getItem("allow-storage")) return;
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, value) {
      if (this === localStorage && k === key) throw new DOMException("full", "QuotaExceededError");
      return write.call(this, k, value);
    };
  }, trailKey);
  await enter(p, "?lang=pt#case-1");
  await tap(p, "pick-0");
  assert.equal(await read(p), null);
  assert.equal(await p.locator(".lx-unsaved").innerText(), "Não salvo");
  assert.equal(await p.locator(".dt-scoreline .dt-star.earned").count(), 3);
  await geometry(p, "no permanent storage");
  await tap(p, "map");
  assert.match(await p.locator("#lx-caption").innerText(), /Não salvou.*lanterna/);
  await geometry(p, "storage message on the victory map");
  await tap(p, "play");
  await at(p, 2);
  await tap(p, "hint");
  await p.reload();
  await at(p, 2);
  assert.equal(await p.locator("#platform").getAttribute("data-state"), "help");
  await tap(p, "pick-" + puzzle(2).answers[0]);
  await tap(p, "map");
  assert.match(await p.locator("#lx-caption").innerText(), /lanterna/);
  await tap(p, "album");
  assert.ok(
    await btn(p, "save-trip").evaluate(
      (x) => x === document.activeElement && x.getBoundingClientRect().bottom <= innerHeight,
    ),
  );
  const received = p.waitForEvent("download");
  await tap(p, "save-trip");
  const download = await received;
  assert.deepEqual(importTrail(await readFile(await download.path(), "utf8")), { ...bookOf(2), marks: "32" });
  await p.evaluate(() => sessionStorage.setItem("allow-storage", "yes"));
  await p.reload();
  await btn(p, "level-3").waitFor();
  assert.deepEqual(await read(p), { ...bookOf(2), marks: "32" });
  assert.equal(await p.evaluate((key) => sessionStorage.getItem(key), trailKey), null);
  assert.doesNotMatch(await p.locator("#lx-caption").textContent(), /Não salvou/);
  await p.context().close();
  console.log(engine, "storage quota, reload in the same tab, export and recovery passed");
}

async function offline() {
  const p = await create({ w: 360, h: 640 });
  await p.context().setOffline(true);
  await p.setContent(await readFile(game, "utf8"));
  await p.keyboard.press("1");
  await btn(p, "next").waitFor();
  await p.keyboard.press("Enter");
  await at(p, 2);
  await tap(p, "map");
  assert.match(await p.locator("#lx-caption").textContent(), /lanterna|lantern/);
  await tap(p, "album");
  assert.ok(await p.locator(".lx-backup").evaluate((x) => x.open));
  assert.ok(await btn(p, "save-trip").isEnabled());
  await p.context().close();
  const q = await create({ lang: "en" });
  await q.addInitScript(
    ([a, b]) => {
      localStorage.setItem(a, "{bad");
      sessionStorage.setItem(b, '{"id":15,"part":0,"log":[]}');
    },
    [trailKey, tripKey],
  );
  await enter(q, "?lang=en#case-1");
  await at(q, 1);
  await tap(q, "pick-0");
  assert.deepEqual(await read(q), bookOf(1));
  await q.context().close();
  const f = await create({ lang: "en" });
  await f.context().setOffline(true);
  try {
    await f.goto(new URL("../index.html?lang=en#case-1", import.meta.url).href);
    await at(f, 1);
    await tap(f, "pick-0");
    await tap(f, "next");
    await at(f, 2);
    console.log(engine, "file URL launch passed");
  } catch (e) {
    if (!e.message.startsWith("page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR at file:")) throw e;
    console.warn(engine, "managed browser forbids file URLs. Offline in-memory test completed.");
  } finally {
    await f.context().close();
  }
  console.log(engine, "offline, unavailable storage, malformed saves passed");
}
try {
  const jobs = { first, keyboard, cluesAndKeys, wholeJourney, portable, storageLimits, offline };
  const names = process.argv.slice(2);
  for (const test of names.length ? names : Object.keys(jobs)) {
    await jobs[test]();
    assert.deepEqual(problems, []);
  }
} finally {
  if (problems.length) console.error(problems);
  await browser.close();
}
