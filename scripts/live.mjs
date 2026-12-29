import { returning } from "./returning.mjs";
// Start a real ephemeral server on loopback and play in two separate profiles.
import { chromium, firefox, webkit } from "playwright-core";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { gameServer } from "./serve.mjs";
import { clockAnswer, circuit } from "../src/clockwork.mjs";
import { key } from "../src/club.mjs";
const engine = process.env.BROWSER_ENGINE || "chromium";
const second = process.env.BROWSER_PARTNER || engine;
const open = async (id) =>
  ({ chromium, firefox, webkit })[id].launch({
    executablePath: process.env[id.toUpperCase() + "_PATH"] || undefined,
  });
const browser = await open(engine);
const peer = engine === second ? browser : await open(second);
const game = gameServer();
game.listen(0, "127.0.0.1");
await once(game, "listening");
const origin = "http://127.0.0.1:" + game.address().port;
const errors = [],
  unexpected = [];
const target = (p, a) => p.locator('[data-trip="' + a + '"]').first();
const tap = async (p, a) => target(p, a).tap();
const screen = (p, view) => p.locator('[data-view="' + view + '"]').waitFor();
const clients = [];
async function tab(owner, lang, hash) {
  const p = await owner.newPage({
    viewport: { width: 390, height: 760 },
    reducedMotion: "reduce",
    hasTouch: true,
  });
  await returning(p);
  clients.push(p);
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => errors.push(e.message));
  let called = false;
  await p.route("**/*", (r) => {
    const url = new URL(r.request().url());
    if (url.origin === origin) {
      if (url.pathname === "/api/room") called = true;
      return r.continue();
    }
    unexpected.push(url.origin);
    return r.abort();
  });
  await p.goto(origin + "/?lang=" + lang + "#" + hash);
  await p.locator(".board-now").tap();
  assert.equal(called, false, "A room must not be contacted before someone opts in");
  return p;
}
const tested = async (p, n) =>
  p.waitForFunction((n) => document.querySelector(".round-status b")?.textContent.endsWith(n + "/3"), n);
const pick = async (p, n) => {
  await tap(p, "watch:" + n);
  await tap(p, "solve");
};
async function round(team) {
  const a = await tab(browser, "pt", "live");
  const created = a.waitForResponse(origin + "/api/room");
  await tap(a, team ? "host:team" : "host:race");
  // Use the date chosen by the server, even if midnight fell during the tap.
  const { day } = await (await created).json();
  assert.match(day, /^\d{8}$/);
  await screen(a, "room");
  const code = await a.locator(".room-code").innerText();
  const url = await a.locator("#trip-url").inputValue();
  assert.equal(new URL(url).hash, "#room-" + code);
  const b = await tab(peer, "en", "room-" + code);
  assert.equal(await b.locator("#join-code").inputValue(), code);
  await tap(b, "sound");
  assert.equal(await b.locator("#join-code").inputValue(), code);
  await tap(b, "join");
  await screen(b, "room");
  // Simulate one dropped Ready request. The unchanged snapshot that follows
  // must re-enable the original control even when nothing else changed.
  let lost = false;
  await b.route("**/api/room", (r) => {
    if (r.request().postDataJSON()?.action === "ready" && !lost) {
      lost = true;
      return r.abort();
    }
    return r.fallback();
  });
  await tap(b, "ready");
  await b.locator(".club-toast").filter({ hasText: "Reconnecting" }).waitFor();
  await b.locator('[data-trip="ready"]:enabled').waitFor();
  assert.ok(lost);
  await Promise.all([tap(a, "ready"), tap(b, "ready")]);
  await Promise.all([screen(a, "clock"), screen(b, "clock")]);
  await tap(a, "exit");
  await a.locator('[data-decide="cancel"]').tap();
  await screen(a, "clock");
  await b.keyboard.press("Escape");
  await b.locator('[data-decide="accept"]').waitFor();
  await b.keyboard.press("Escape");
  await screen(b, "clock");
  assert.equal(await b.locator(".stay-check").count(), 0);
  if (process.env.BITI_ROLLOVER === "1") {
    const started = Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6));
    for (const page of [a, b]) await page.clock.setFixedTime(new Date(started + 86402000));
  }
  const boards = circuit(day, "race");
  for (const [i, board] of boards.entries()) {
    const id = clockAnswer(board),
      wrong = (id + 1) % 9;
    await Promise.all([tested(a, i + 1), tested(b, i + 1)]);
    if (team) {
      for (const p of [a, b]) {
        assert.ok((await p.locator(".rule.tucked").count()) > 0);
        assert.equal(await p.locator(".watch-cell:enabled").count(), 0);
      }
      await tap(a, "radio");
      await b.locator(".rule.tucked").first().waitFor({ state: "detached" });
      assert.equal(await b.locator(".watch-cell:enabled").count(), 0);
      await tap(b, "radio");
      await a.locator(".rule.tucked").first().waitFor({ state: "detached" });
      await pick(a, id);
      if (i === 0) {
        await pick(b, wrong);
        await b.locator(".hot-status").filter({ hasText: "differ" }).waitFor();
        assert.equal(await b.locator(".partner-choice").count(), 1);
      }
      await pick(b, id);
    } else {
      if (i === 0) {
        await pick(a, wrong);
        await a.locator(".sealed").waitFor();
        assert.equal(await b.locator(".sealed").count(), 0);
      }
      await pick(a, id);
      await pick(b, id);
    }
  }
  for (const p of [a, b]) {
    await screen(p, "finish");
    await p.locator(".score-table h4").waitFor();
    assert.equal(await p.locator(".record").count(), team ? 3 : 4);
    const profile = await p.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
    assert.ok(profile.races.some((x) => x.source === "room"));
    assert.equal(profile.races.length, team ? 1 : 2);
    assert.ok(profile.xp > 0);
    assert.ok(profile.races.every((x) => x.day === day));
    if (team) assert.ok((await p.locator(".together").innerText()).includes("pts"));
  }
  assert.equal(await a.locator(".score-table h3").innerText(), team ? "Em sintonia!" : "Faísca venceu!");
  assert.equal(await b.locator(".score-table h3").innerText(), team ? "In sync!" : "Spark wins!");
  await a.close();
  await b.close();
}
try {
  const page = await fetch(origin + "/index.html");
  assert.equal(await page.text(), await readFile(new URL("../index.html", import.meta.url), "utf8"));
  const offline = await fetch(origin + "/index.html?offline=1", {
    headers: { "sec-fetch-dest": "document" },
  });
  assert.match(offline.headers.get("content-disposition") || "", /attachment; filename="BITI.html"/);
  assert.deepEqual(
    Buffer.from(await offline.arrayBuffer()),
    await readFile(new URL("../index.html", import.meta.url)),
  );
  const preview = await fetch(origin + "/assets/quick.jpg");
  assert.equal(preview.headers.get("content-type"), "image/jpeg");
  assert.deepEqual(
    Buffer.from(await preview.arrayBuffer()),
    await readFile(new URL("../assets/quick.jpg", import.meta.url)),
  );
  const play = await fetch(origin + "/index.html?lang=pt");
  assert.ok((await play.text()).includes('<meta name="biti-live" content="api/room">'));
  await round(false);
  await round(true);
  assert.deepEqual(errors, []);
  assert.deepEqual(unexpected, []);
  console.log(
    "BITI",
    engine,
    "+",
    second,
    "· live PvP and co-op, both languages, split evidence, divergent votes, standings, no outside requests.",
  );
} catch (e) {
  for (const p of clients.filter((x) => !x.isClosed())) {
    console.error(
      "Page",
      await p
        .locator("dialog[open]")
        .innerText({ timeout: 1000 })
        .catch(() => "closed"),
    );
  }
  console.error(errors);
  throw e;
} finally {
  await browser.close();
  if (peer !== browser) await peer.close();
  game.close();
}
