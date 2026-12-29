import { returning, skipLesson, checkStars } from "./returning.mjs";
// Browser checks for the compiled single file. Only this fixture is reachable.
import { chromium, firefox, webkit } from "playwright-core";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { key, calendar } from "../src/club.mjs";
import { readPocketCase } from "../src/pocket-case.mjs";
import { freshScore } from "../src/detective.mjs";
import { clockAnswer, makeClocks, circuit, liesAt, readReceipt } from "../src/clockwork.mjs";
import { relaySeal } from "../web/clock-board.js";
import { call } from "../web/surprise.js";
const engine = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[engine].launch({
  executablePath: process.env[engine.toUpperCase() + "_PATH"] || undefined,
});
const url = "https://biti.test/";
const file = fileURLToPath(new URL("../index.html", import.meta.url));
const scoreKey = "biti.midnight.1";
const day = "20261225",
  moment = new Date("2026-12-25T23:40:00Z");
const errors = [],
  outside = [],
  pages = [];
const tic = (p, id) => p.locator('[data-trip="' + id + '"]').last();
const act = (p, id) => p.locator('[data-act="' + id + '"]').first();
const tap = (p, id) => tic(p, id).tap();
const view = (p, id) => p.locator('[data-view="' + id + '"]').waitFor({ timeout: 5200 });
const profile = (p) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
const save = async (p, name) => {
  if (!process.env.BITI_SHOTS) return;
  await p.screenshot({ path: process.env.BITI_SHOTS + "/" + name + ".png" });
};
const widthTest = async (p, label) => {
  const issues = await p.evaluate(() => {
    const list = [
      document.documentElement,
      ...document.querySelectorAll("dialog[open],.car-content,.tabline,.cab-header,.relay-box"),
    ];
    const hidden = list
      .filter((n) => n.scrollWidth > n.clientWidth + 1)
      .map((n) => n.className + " " + n.scrollWidth + "/" + n.clientWidth);
    for (const el of document.querySelectorAll("dialog[open] button")) {
      if (!el.disabled && el.offsetWidth && !el.innerText.trim() && !el.getAttribute("aria-label"))
        hidden.push(el.dataset.trip || el.className);
    }
    return hidden;
  });
  assert.deepEqual(issues, [], label + " " + issues.join(", "));
};
async function tab({
  lang = "pt",
  hash = "#story",
  size = [390, 844],
  seed,
  shared,
  blocked = false,
  muted = false,
} = {}) {
  const ctx =
    shared ||
    (await browser.newContext({
      viewport: { width: size[0], height: size[1] },
      hasTouch: true,
      locale: lang === "pt" ? "pt-BR" : "en-US",
      reducedMotion: "reduce",
    }));
  await returning(ctx);
  const p = await ctx.newPage();
  pages.push(p);
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && /Error:|not defined/.test(m.text())) errors.push(m.text().slice(0, 120));
  });
  await p.route("**/*", (r) => {
    if (new URL(r.request().url()).origin + "/" === url && new URL(r.request().url()).pathname === "/")
      return r.fulfill({ path: file });
    outside.push(r.request().url().split("?")[0]);
    return r.abort();
  });
  await p.clock.setFixedTime(moment);
  if (blocked)
    await p.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        get() {
          throw Error("Storage unavailable");
        },
      });
    });
  if (seed || muted)
    await p.addInitScript(
      ({ key, scoreKey, seed, muted }) => {
        if (seed && !localStorage.getItem(scoreKey)) localStorage.setItem(scoreKey, JSON.stringify(seed));
        if (muted && !localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ mute: true }));
      },
      { key, scoreKey, seed, muted },
    );
  await p.goto(url + "?lang=" + lang + hash);
  await p.evaluate(() => document.fonts.ready);
  return p;
}
async function ticketPreferences() {
  const hash = "#p1-2.9.4.0300.p",
    p = await tab({ lang: "en", hash, size: [320, 568] });
  const sound = tic(p, "sound");
  await p.locator("#firstSound").tap();
  await p.locator(".fugitive").tap();
  await p.locator("#openingLang").tap();
  assert.match(await p.locator("#story-line").innerText(), /Pegou a cereja/);
  assert.match(await p.locator("#firstSound").innerText(), /Sem som/);
  assert.match(await p.locator(".board-now").innerText(), /Abrir bilhete/);
  await widthTest(p, "bilingual curtain");
  await p.locator(".board-now").tap();
  await view(p, "press");
  assert.equal(await sound.getAttribute("aria-label"), "Ligar som");
  await tap(p, "guessbox:3");
  await tap(p, "language");
  assert.equal(await p.locator("html").getAttribute("lang"), "en");
  assert.equal(new URL(p.url()).hash, hash);
  assert.equal(await sound.getAttribute("aria-label"), "Sound on");
  assert.equal(await tic(p, "guessbox:3").getAttribute("aria-pressed"), "true");
  await widthTest(p, "invited English card");
  await tap(p, "language");
  assert.equal(new URL(p.url()).hash, hash);
  await p.reload();
  await view(p, "press");
  assert.equal(await p.locator(".departure").count(), 0);
  assert.equal(await p.locator("html").getAttribute("lang"), "pt-BR");
  await tap(p, "mail");
  await tap(p, "opening");
  await p.locator("#firstSound").tap();
  await p.locator("#openingLang").tap();
  await p.locator(".board-now").tap();
  await view(p, "mail");
  assert.equal(await sound.getAttribute("aria-label"), "Mute");
  assert.equal(await p.locator("#sheet-title").textContent(), "What’s new");
  await tap(p, "exit");
  assert.equal(await act(p, "audio").getAttribute("aria-pressed"), "true");
  await p.close();
}
async function opening() {
  const p = await tab({ size: [320, 568] });
  const sound = p.locator("#firstSound"),
    entry = p.locator(".board-now");
  assert.equal(await sound.getAttribute("aria-pressed"), "true");
  await widthTest(p, "opening");
  await p.locator("#waitHere").tap();
  assert.ok(await p.locator(".departure.holding").count());
  await p.locator(".fugitive").tap();
  assert.match(await p.locator("#story-line").innerText(), /Pegou a cereja/);
  await sound.tap();
  await entry.tap();
  assert.ok((await profile(p)).intro);
  assert.equal((await profile(p)).mute, true);
  await p.reload();
  assert.equal(await p.locator(".departure").count(), 0);
  assert.equal(await act(p, "audio").getAttribute("aria-pressed"), "false");
  await act(p, "seat-0").tap();
  await act(p, "accuse").tap();
  assert.equal((await profile(p)).xp, 50);
  assert.equal((await profile(p)).gems, 47);
  await p.locator(".club-unlocked").tap();
  await view(p, "express");
  assert.ok(await tic(p, "episode:0").isEnabled());
  assert.ok(await tic(p, "episode:1").isDisabled());
  await widthTest(p, "first letter 320");
  await tap(p, "episode:0");
  await tap(p, "clockstart");
  await tap(p, "trace:0");
  assert.equal(await p.locator(".match-beam").count(), 3);
  assert.equal(await p.locator(".out-beam").count(), 6);
  await p.keyboard.press("a");
  assert.equal(await p.locator(".match-beam").count(), 0);
  await tap(p, "trace:1");
  assert.equal(await p.locator(".match-beam").count(), 3);
  assert.equal(await p.locator(".watch-cell[aria-pressed=true]").count(), 0);
  await tap(p, "clue");
  assert.equal(await p.locator(".match-beam").count(), 0);
  await tap(p, "clocklens");
  await p.locator('[data-decide="cancel"]').tap();
  assert.equal((await profile(p)).lenses, 2);
  await tap(p, "clocklens");
  await p.locator('[data-decide="accept"]').tap();
  assert.equal(await p.locator(".watch-cell.sealed").count(), 3);
  await tap(p, "watch:" + clockAnswer(makeClocks(3687, 0)));
  await tap(p, "solve");
  await view(p, "resolved");
  await checkStars(p.locator(".resolved .stars"), 2, 3);
  assert.equal((await profile(p)).lenses, 1);
  await tap(p, "express");
  await checkStars(tic(p, "episode:0").locator(".stars"), 2, 5);
  await tap(p, "mail");
  await tap(p, "opening");
  await entry.tap();
  await view(p, "mail");
  await tap(p, "suggest");
  await widthTest(p, "note");
  const raw = "<Biti> & férias\nA cereja saiu voando!";
  await p.fill("#message", raw);
  await tap(p, "kind:2");
  assert.equal(await p.inputValue("#message"), raw);
  assert.ok(await tic(p, "savefeedback").isEnabled());
  await tap(p, "exit");
  assert.ok(!(await p.evaluate((k) => localStorage.getItem(k), key)).includes("cereja"));
  await act(p, "club-suggest").tap();
  assert.equal(await p.inputValue("#message"), raw);
  await p.reload();
  await act(p, "club-suggest").tap();
  assert.equal(await p.inputValue("#message"), "");
  await p.close();
  const fallback = await tab({ blocked: true, hash: "#story-1" });
  await fallback.locator(".board-now").tap();
  await skipLesson(fallback);
  await act(fallback, "club-travel").tap();
  await skipLesson(fallback);
  await view(fallback, "travel");
  assert.match(await fallback.locator(".ex-note").last().innerText(), /bloqueou/);
  await tap(fallback, "wheel");
  await skipLesson(fallback);
  await tap(fallback, "spin");
  await fallback.locator(".spin-gift .gifts").waitFor();
  await tap(fallback, "tasks");
  await skipLesson(fallback);
  await tap(fallback, "wheel");
  assert.equal(await tic(fallback, "spin").count(), 0);
  await fallback.close();
}
async function letterTour(lang) {
  const s = freshScore();
  s.stars[2].fill(3);
  const p = await tab({
    lang,
    hash: "#express",
    seed: s,
    muted: true,
    size: lang === "pt" ? [390, 844] : [752, 638],
  });
  await p.locator(".board-now").tap();
  assert.equal((await profile(p)).xp, 960);
  // Replaying in every difficulty must keep the same physical board.
  for (let mode = 0; mode <= 2; mode++) {
    for (let i = 0; i < 8; i++) {
      await view(p, "express");
      await tap(p, "episode:" + i);
      await tap(p, "difficulty:" + mode);
      await checkStars(tic(p, "difficulty:" + mode).locator(".stars"), 3 + mode, 3 + mode);
      await tap(p, "clockstart");
      await view(p, "clock");
      await widthTest(p, lang + " letter " + i);
      const board = makeClocks(3687 + 929 * i, i);
      const ans = clockAnswer(board);
      if (i === 7 && mode === 2) await save(p, "last-watch-" + lang);
      if (mode > 0 && board.lies) {
        assert.equal(await p.locator(".clock-clues button").count(), board.rules.length);
        for (const j of liesAt(board, ans)) await tap(p, "false:" + j);
      }
      if (mode === 2) assert.equal(await tic(p, "clue").count(), 0);
      if (i === 0 && mode === 0) {
        await p.keyboard.press(String(ans + 1));
        await p.keyboard.press("Enter");
      } else {
        await tap(p, "watch:" + ans);
        await tap(p, "solve");
      }
      await view(p, "resolved");
      await widthTest(p, "earned letter " + i);
      await checkStars(p.locator(".resolved .stars"), 3 + mode, 3 + mode);
      assert.equal((await profile(p)).chapter[mode][i], 3);
      if (i === 3) await tap(p, "venue:" + (lang === "pt" ? 1 : 2));
      if (i === 7) {
        await save(p, "album-" + lang);
        assert.equal(await p.locator(".resolved h3").innerText(), lang === "pt" ? "PARABÉNS!" : "SURPRISE!");
        if (mode === 2) {
          await tap(p, "party");
          await widthTest(p, "party");
          await save(p, "concert-" + lang);
          await tap(p, "listen");
          await p.locator(".keys button:enabled").first().waitFor();
          await tap(p, "piano:2");
          assert.equal(await p.locator(".cake-melody .done").count(), 0);
          for (const n of call) await p.keyboard.press(String(1 + "ABC".indexOf(n)));
          await p.locator(".candles").waitFor();
          assert.ok((await profile(p)).owned.includes("maestro"));
          await save(p, "finale-" + lang);
        }
      }
      await tap(p, "express");
      await checkStars(tic(p, "episode:" + i).locator(".stars"), 3 + mode, 5);
    }
  }
  await p.reload();
  await view(p, "express");
  assert.match(await p.locator(".letter-stage .row-head").first().innerText(), /100 \/ 100/);
  assert.ok(await tic(p, "party").isEnabled());
  assert.equal(await p.locator(".departure").count(), 0);
  await p.close();
}

async function shop() {
  const s = freshScore();
  s.stars[2].fill(3);
  const p = await tab({ seed: s, hash: "#shop", size: [360, 640] });
  await p.locator(".board-now").tap();
  await tap(p, "rack:2");
  await tap(p, "try:eyes2");
  await tap(p, "offer:eyes2");
  await widthTest(p, "checkout");
  const balance = (await profile(p)).gems;
  await tap(p, "buy:eyes2");
  await view(p, "haul");
  assert.equal((await profile(p)).gems, balance - 14);
  await tap(p, "equip:eyes2");
  await tap(p, "identity");
  await tap(p, "face:2");
  await tap(p, "alias:7");
  await tap(p, "shop");
  await widthTest(p, "wardrobe");
  assert.equal((await profile(p)).looks[9].eyes, "eyes2");
  assert.equal((await profile(p)).looks[2], undefined);
  await tap(p, "store");
  await tap(p, "offer:vip");
  await p.locator(".checkout [data-trip=back]").tap();
  await view(p, "store");
  assert.equal((await profile(p)).gems, balance - 14);
  await tap(p, "offer:vip");
  await tap(p, "buy:vip");
  await view(p, "haul");
  assert.ok((await profile(p)).vip);
  await tap(p, "equip:royal");
  await tap(p, "store");
  const box = await p.locator('.box-stock [data-trip^="offer:box"]').first().getAttribute("data-trip");
  await tap(p, box);
  await tap(p, box.replace("offer:", "buy:"));
  await view(p, "haul");
  assert.equal((await profile(p)).boxes[0], 1);
  await tap(p, "store");
  await tap(p, "travel");
  await tap(p, "wheel");
  const other = await tab({ hash: "#wheel", shared: p.context() });
  assert.equal(await other.locator(".departure").count(), 0);
  await Promise.all(
    [p, other].map((t) => t.evaluate(() => document.querySelector('[data-trip="spin"]')?.click())),
  );
  for (const t of [p, other]) {
    await t.locator(".spin-gift .gifts").waitFor();
    await widthTest(t, "spin");
    assert.equal((await profile(t)).spin, day);
    assert.equal(await tic(t, "spin").count(), 0);
  }
  assert.deepEqual(await profile(p), await profile(other));
  await p.clock.setFixedTime(new Date("2026-12-26T00:02:00Z"));
  await tap(p, "tasks");
  await tap(p, "wheel");
  assert.ok(await tic(p, "spin").isEnabled());
  await tap(p, "spin");
  await p.locator(".spin-gift .gifts").waitFor();
  assert.equal((await profile(p)).spin, "20261226");
  await other.keyboard.press("m");
  assert.equal((await profile(p)).mute, true);
  assert.equal(await tic(other, "sound").getAttribute("aria-label"), "Ligar som");
  await other.close();
  const stock = (await profile(p)).lenses;
  await tap(p, "travel");
  assert.equal(await tic(p, "sound").getAttribute("aria-label"), "Desligar som");
  await tap(p, "sound");
  assert.equal(await tic(p, "sound").getAttribute("aria-label"), "Ligar som");
  await tap(p, "sound");
  assert.equal(await tic(p, "sound").getAttribute("aria-label"), "Desligar som");
  await p.locator('.midnight [data-trip="episode:0"]').tap();
  await tap(p, "difficulty:1");
  await tap(p, "clockstart");
  await tap(p, "clocklens");
  await p.locator('[data-decide="cancel"]').tap();
  assert.equal(await p.locator(".watch-cell.sealed").count(), 0);
  await tap(p, "clocklens");
  await p.locator('[data-decide="accept"]').tap();
  assert.equal(await p.locator(".watch-cell.sealed").count(), 3);
  assert.equal(await tic(p, "clocklens").count(), 0);
  assert.equal((await profile(p)).lenses, stock);
  await tap(p, "watch:" + clockAnswer(makeClocks(3687, 0)));
  await tap(p, "solve");
  await view(p, "resolved");
  // Difficulty bonus requires a clean clear. A VIP lens counts exactly like a hint.
  await checkStars(p.locator(".resolved .stars"), 2, 4);
  assert.equal((await profile(p)).chapter[1][0], 2);
  await tap(p, "again");
  await tap(p, "clockstart");
  await tap(p, "watch:" + clockAnswer(makeClocks(3687, 0)));
  await tap(p, "solve");
  await view(p, "resolved");
  await checkStars(p.locator(".resolved .stars"), 4, 4);
  assert.equal((await profile(p)).chapter[1][0], 3);
  assert.equal((await profile(p)).lenses, stock);
  await tap(p, "express");
  await checkStars(tic(p, "episode:0").locator(".stars"), 4, 5);
  await p.close();
}
async function finishLeg(p, mode, part) {
  await view(p, "prepare");
  await tap(p, "go");
  for (const [n, b] of circuit(day, mode, part).entries()) {
    if (mode === "pair" && part) {
      const d = relaySeal(circuit(day, mode)[n]);
      await view(p, "clock");
      await widthTest(p, "postal seal");
      await save(p, "seal");
      await tap(p, "unseal:" + d.options.find((i) => i !== d.answer));
      assert.equal(await p.locator(".panel-clocks").count(), 0);
      await tap(p, "unseal:" + d.answer);
    }
    await widthTest(p, "race");
    if (mode === "race" && n === 0 && !part) {
      await tap(p, "watch:" + ((clockAnswer(b) + 1) % 9));
      await tap(p, "solve");
      assert.equal(await p.locator(".sealed").count(), 1);
    }
    await tap(p, "watch:" + clockAnswer(b));
    await tap(p, "solve");
  }
  await view(p, "report");
  await widthTest(p, "receipt");
  return p.inputValue("#trip-url");
}
async function relay() {
  const a = await tab({ hash: "#arena", size: [320, 568] });
  await a.locator(".board-now").tap();
  await tap(a, "live");
  assert.equal(await tic(a, "host:team").count(), 0);
  await tap(a, "back");
  await a.fill("#run-code", "incompleto");
  await tap(a, "sound");
  assert.equal(await a.inputValue("#run-code"), "incompleto");
  await tap(a, "import");
  await a.locator(".club-toast:not([hidden])").waitFor();
  for (const mode of ["race", "pair"]) {
    await tap(a, mode);
    const invite = await finishLeg(a, mode, 0);
    assert.ok(invite.startsWith(url + "?lang=pt#run-"));
    assert.equal(readReceipt(invite).a.mode, mode);
    const b = await tab({ lang: "en", hash: new URL(invite).hash, size: [390, 844] });
    await b.locator(".board-now").tap();
    const answer = await finishLeg(b, mode, 1);
    await save(b, "both-" + mode);
    const result = readReceipt(answer);
    assert.ok(result.b);
    assert.notEqual(result.a.name, result.b.name);
    assert.equal(result.b.misses, 0);
    if (mode === "race") assert.equal(result.a.misses, 1);
    else assert.ok(await b.locator(".together").count());
    await tap(a, "arena");
    await a.fill("#run-code", answer);
    await tap(a, "import");
    await view(a, "report");
    assert.equal(await a.locator(".record").count(), 2);
    await tap(a, "arena");
    await b.close();
  }
  await tap(a, "leaders");
  await widthTest(a, "standings");
  assert.equal(await a.locator(".record").count(), 2);
  await tap(a, "board:pair");
  assert.equal(await a.locator(".record").count(), 1);
  await tap(a, "board:race");
  assert.equal(await a.locator(".record").count(), 2);
  await tap(a, "tasks");
  const claim = tic(a, "claim:d-race-" + day);
  assert.ok(await claim.isEnabled());
  await claim.tap();
  await a.locator(".taken").first().waitFor();
  assert.equal(await claim.count(), 0);
  await a.close();
}
async function visibleReply(p) {
  // Use the scrollable part of the dialog. Its sticky footer hides text that
  // can pass a browser visibility check while still not being readable.
  const result = await p.locator(".press-response").evaluate((el) => {
    const outer = el.closest(".car-content").getBoundingClientRect();
    const current = el.getBoundingClientRect();
    return {
      focus: el === document.activeElement,
      visible: current.top >= outer.top - 1 && current.bottom <= outer.bottom + 1,
    };
  });
  assert.deepEqual(result, { focus: true, visible: true });
}
async function picture() {
  const a = await tab({ hash: "#arena", size: [320, 568] });
  await a.locator(".board-now").tap();
  await tap(a, "press");
  await view(a, "press");
  for (const n of [1, 0, 2]) {
    if (n !== 1) await tap(a, "severity:" + n);
    const path = await a.inputValue("#trip-url"),
      ticket = readPocketCase(path);
    const right = clockAnswer(ticket.pz),
      other = (right + 1) % 9;
    assert.equal(ticket.pz.lies, n);
    assert.equal(await a.locator(".ticket-number").count(), 9);
    await tap(a, "peek");
    await widthTest(a, "pocket author");
    const picture = async () => {
      const download = a.waitForEvent("download");
      await tap(a, "savepuzzle");
      return readFile(await (await download).path());
    };
    const shown = await picture();
    await tap(a, "peek");
    assert.equal(Buffer.compare(shown, await picture()), 0);
    assert.equal(shown.readUInt32BE(16), 1080);
    assert.equal(shown.readUInt32BE(20), 1350);
    const guest = await tab({ hash: "#" + ticket.code, lang: "en", size: [360, 684] });
    await guest.locator(".board-now").tap();
    await view(guest, "press");
    await widthTest(guest, "pocket guest");
    assert.equal(await tic(guest, "peek").count(), 0);
    await tap(guest, "guessbox:" + other);
    await tap(guest, "sendguess");
    assert.equal(await guest.locator(".sealed").count(), 1);
    await visibleReply(guest);
    await guest.setViewportSize({ width: 568, height: 320 });
    await guest.keyboard.press(String(right + 1));
    await guest.keyboard.press("Enter");
    assert.ok((await guest.locator(".press-response").innerText()).includes("№ " + (right + 1)));
    await visibleReply(guest);
    const explanation = await guest.locator(".press-response small").innerText();
    assert.match(explanation, n === 0 ? /All clues match/ : /False clue/);
    assert.equal(await guest.locator(".rule.off").count(), n);
    await guest.setViewportSize({ width: 360, height: 684 });
    const xp = (await profile(guest)).xp;
    assert.ok(xp > 0);
    await guest.reload();
    await view(guest, "press");
    await tap(guest, "guessbox:" + right);
    await tap(guest, "sendguess");
    assert.equal((await profile(guest)).xp, xp);
    await tap(guest, "press");
    assert.equal(await tic(guest, "savepuzzle").count(), 1);
    await guest.close();
  }
  await a.close();
}
async function passport() {
  const completed = freshScore();
  completed.end = "share";
  completed.repaired = [2, 7];
  completed.stars[2][11] = 3;
  const a = await tab({ hash: "#story-1", seed: completed });
  await a.locator(".board-now").tap();
  await act(a, "seat-0").tap();
  await act(a, "accuse").tap();
  await act(a, "club-travel").tap();
  await tap(a, "identity");
  await tap(a, "alias:4");
  await tap(a, "face:3");
  await tap(a, "passport");
  assert.equal(await a.locator("#bring-file").count(), 0);
  const request = a.waitForEvent("download");
  await tap(a, "pack");
  const file = await request;
  assert.equal(file.suggestedFilename(), "BITI.json");
  const bytes = await readFile(await file.path());
  const before = await profile(a);
  await a.close();
  const b = await tab({ lang: "en", hash: "#shop", muted: true });
  await b.locator(".board-now").tap();
  await tap(b, "identity");
  await tap(b, "passport");
  await b.setInputFiles("#bring-file", {
    name: "wrong.json",
    mimeType: "application/json",
    buffer: Buffer.from("wrong"),
  });
  await b.locator(".club-toast:not([hidden])").waitFor();
  assert.equal((await profile(b)).xp, 0);
  const chosen = { name: "BITI.json", mimeType: "application/json", buffer: bytes };
  await b.setInputFiles("#bring-file", chosen);
  await tap(b, "decline");
  assert.equal((await profile(b)).xp, 0);
  await b.setInputFiles("#bring-file", chosen);
  await tap(b, "collect");
  await view(b, "travel");
  await b.keyboard.press("m");
  assert.equal((await profile(b)).mute, false);
  await b.keyboard.press("m");
  await widthTest(b, "restored");
  const after = await profile(b);
  for (const k of ["avatar", "name", "gems", "xp", "paid", "lenses"]) assert.deepEqual(after[k], before[k]);
  assert.equal(after.mute, true);
  assert.ok(await tic(b, "episode:0").isEnabled());
  await b.reload();
  assert.equal((await profile(b)).gems, before.gems);
  const state = await b.evaluate((k) => JSON.parse(localStorage.getItem(k)), scoreKey);
  assert.equal(state.stars[0][0], 3);
  assert.equal(state.end, "share");
  assert.deepEqual(state.repaired, [2, 7]);
  assert.equal(state.stars[2][11], 3);
  await b.close();
  const spectator = await tab({ hash: "#run-r20261226-1.1.nx4.0", lang: "en", size: [320, 568] });
  await spectator.locator(".board-now").tap();
  await view(spectator, "prepare");
  await tap(spectator, "language");
  await widthTest(spectator, "friend's result");
  const watched = await profile(spectator);
  assert.equal(watched.xp, 0);
  assert.equal(watched.races[0].source, "friend");
  await tap(spectator, "exit");
  await act(spectator, "club-shop").tap();
  await tap(spectator, "identity");
  await tap(spectator, "passport");
  await spectator.setInputFiles("#bring-file", chosen);
  await tap(spectator, "collect");
  await view(spectator, "travel");
  const restored = await profile(spectator);
  assert.equal(restored.xp, before.xp);
  assert.deepEqual(restored.races, watched.races);
  await spectator.close();
}
async function festival() {
  const p = await tab({ hash: "#tasks", muted: true });
  await p.locator(".board-now").tap();
  await tap(p, "festival");
  await tap(p, "clockstart");
  const seed = Number(day.slice(0, 6));
  await tap(p, "watch:" + clockAnswer(makeClocks(seed, 3, seed % 8)));
  await tap(p, "solve");
  await tap(p, "tasks");
  await tap(p, "claim:m-episode-20261201");
  await p.waitForFunction((key) => JSON.parse(localStorage.getItem(key)).owned.includes("season11"), key);
  let t = moment;
  while (!calendar(t).flash.active) t = new Date(+t + 86400000);
  await p.clock.setFixedTime(t);
  await tap(p, "travel");
  await tap(p, "tasks");
  await save(p, "surprise-stop");
  await tap(p, "flash");
  await tap(p, "clockstart");
  const cal = calendar(t),
    slot = Number(cal.flash.slot.substring(1));
  await tap(p, "watch:" + clockAnswer(makeClocks(slot, 6, slot % 8)));
  await tap(p, "solve");
  await tap(p, "tasks");
  await tap(p, "claim:f-signal-" + cal.flash.slot);
  await p.waitForFunction(({ key, id }) => JSON.parse(localStorage.getItem(key)).owned.includes(id), {
    key,
    id: "flash" + cal.flash.item,
  });
  await p.close();
}
try {
  for (const step of [
    ticketPreferences,
    picture,
    passport,
    opening,
    shop,
    relay,
    festival,
    () => letterTour("pt"),
    () => letterTour("en"),
  ]) {
    await step();
    assert.deepEqual(outside, []);
    assert.deepEqual(errors, []);
    console.log(engine, step.name || "letter tour", "ok");
  }
  console.log(
    "BITI",
    engine,
    "· 48 watch cases, 2 concert branches, opening, relay, race, store, calendar, wheel, offline fixtures.",
  );
} catch (e) {
  for (const p of pages.filter((p) => !p.isClosed())) {
    console.error(
      (
        await p
          .locator("dialog[open]")
          .last()
          .innerText({ timeout: 1000 })
          .catch(() => "closed")
      ).slice(0, 550),
    );
    await save(p, "express-error-" + engine);
  }
  console.error(errors);
  throw e;
} finally {
  await browser.close();
}
