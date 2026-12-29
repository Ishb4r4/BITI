// Solve the quick mode using only the two rows of *rendered* stickers.
// No tables of correct seats, answer imports, server, API or account required.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright-core";

const engine = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[engine].launch({
  executablePath: process.env[engine.toUpperCase() + "_PATH"] || undefined,
});
const file = new URL("../index.html", import.meta.url);
const base = "https://game.test/BITI/";
const faults = [];
const storyKey = "biti.midnight.1",
  tripKey = "biti.platform.1",
  bestKey = "biti.platform.sprint.1";
const btn = (p, key) => p.locator(`[data-quick="${key}"]`);
const screen = (p, state, stop) =>
  p.locator(`#platform[data-state="${state}"][data-stop="${stop}"]`).waitFor();
const visible = (p) => p.locator("#platform").waitFor();
const saved = (p, key) => p.evaluate((k) => localStorage.getItem(k), key);
async function create(lang = "pt", size = [390, 844], motion = "reduce", context) {
  const ctx =
    context ||
    (await browser.newContext({
      viewport: { width: size[0], height: size[1] },
      hasTouch: true,
      locale: lang === "pt" ? "pt-BR" : "en-US",
      reducedMotion: motion,
    }));
  const p = await ctx.newPage();
  p.setDefaultTimeout(7000);
  p.on("pageerror", (e) => faults.push(e.message));
  await p.route("**/*", (r) => {
    const req = r.request(),
      url = req.url();
    if (url.startsWith("file://")) return r.continue();
    if (url.startsWith(base) && req.resourceType() === "document")
      return r.fulfill({ path: fileURLToPath(file) });
    faults.push("Unexpected external resource " + url.split("?")[0]);
    return r.abort();
  });
  return p;
}
async function enter(p, route = "#quick") {
  await p.goto(base + route);
  await visible(p);
  await p.evaluate(() => document.fonts.ready);
}
async function read(p) {
  return p.locator(".q-seat").evaluateAll((seats) =>
    seats.map((el) => {
      function inspect(group) {
        return Array.from(el.querySelectorAll(group + " .q-pin use"), (u) => {
          if (!u.getBoundingClientRect().width || !document.querySelector(u.getAttribute("href")))
            throw Error("Missing picture");
          return u.getAttribute("href");
        });
      }
      return {
        name: el.querySelector(".q-name").textContent,
        said: inspect(".q-bubble"),
        bag: inspect(".q-bag"),
      };
    }),
  );
}
async function solve(p, index) {
  const seats = await read(p);
  assert.equal(seats.length, 3);
  const count = [1, 1, 2, 2, 3][index];
  const odd = seats.map(({ bag, said }) => {
    assert.equal(bag.length, count);
    assert.equal(said.length, count);
    return bag.filter((id, i) => id !== said[i]).length;
  });
  assert.equal(
    odd.reduce((a, b) => a + b),
    1,
  );
  return odd.indexOf(1);
}
async function fit(p) {
  const problems = await p.evaluate(() => {
    const issues = [];
    if (
      document.documentElement.scrollWidth > innerWidth + 1 ||
      document.documentElement.scrollHeight > innerHeight + 1
    )
      issues.push("scroll");
    if (document.querySelectorAll("h1").length !== 1) issues.push("multiple headings");
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
    if (ids.length !== new Set(ids).size) issues.push(...ids.filter((x, i) => i !== ids.indexOf(x)));
    for (const b of document.querySelectorAll("#platform button")) {
      const { x, y, width, height } = b.getBoundingClientRect();
      if (
        width < 43.98 ||
        height < 43.98 ||
        x < -0.5 ||
        x + width > innerWidth + 0.5 ||
        y < -0.5 ||
        y + height > innerHeight + 0.5
      )
        issues.push("touch " + b.dataset.quick);
      if (!b.getAttribute("aria-label") && !b.textContent.trim()) issues.push("label " + b.dataset.quick);
      if (!b.disabled && document.elementFromPoint(x + width / 2, y + height / 2)?.closest("button") !== b)
        issues.push("blocked " + b.dataset.quick);
    }
    return issues;
  });
  assert.deepEqual(problems, []);
}
async function tapDrawing(p, i, selector) {
  const bounds = await btn(p, "seat-" + i)
    .locator(selector)
    .boundingBox();
  assert.ok(bounds && bounds.width >= 24);
  await p.touchscreen.tap(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
}
async function first(lang, dimensions, url) {
  const p = await create(lang, dimensions);
  await enter(p, url);
  await screen(p, "ask", 0);
  assert.equal(await p.locator("dialog[open]").count(), 0);
  assert.equal(await p.locator("#q-title").textContent(), lang === "pt" ? "Quem mentiu?" : "Who lied?");
  assert.equal(await p.locator("html").getAttribute("lang"), lang === "pt" ? "pt-BR" : "en");
  assert.equal(await p.locator("#platform .q-seat:enabled").count(), 3);
  assert.equal(await saved(p, storyKey), null);
  assert.equal(await saved(p, "biti.express.2"), null);
  const firstBoard = await read(p);
  let taps = 0;
  for (let i = 0; i < 5; i++) {
    await screen(p, "ask", i);
    await fit(p);
    const answer = await solve(p, i);
    const label = await btn(p, "seat-" + answer).getAttribute("aria-label");
    assert.match(label, lang === "pt" ? /Falou.*Na mala/ : /Said.*Packed/);
    await tapDrawing(p, answer, [".q-bag", ".q-frame", ".q-bubble"][i % 3]);
    taps++;
    await screen(p, i === 4 ? "end" : "hit", i);
    if (i === 0) assert.equal(taps, 1);
    assert.equal(await p.locator(".q-found").count(), 2);
    assert.equal(await p.locator(".q-track i.on").count(), i + 1);
    assert.equal(await p.locator(".q-seat:enabled").count(), 0);
    await fit(p);
    if (i !== 4) {
      await btn(p, "next").tap();
      taps++;
    }
  }
  assert.equal(taps, 9);
  assert.equal(await saved(p, storyKey), null);
  assert.equal(await saved(p, "biti.express.2"), null);
  const record = await saved(p, bestKey);
  assert.ok(Number(record) > 0);
  assert.match(await p.locator("#q-comment").textContent(), lang === "pt" ? /recorde/ : /best/);
  await btn(p, "next").tap();
  await screen(p, "ask", 0);
  assert.notEqual(await p.locator("#platform").getAttribute("data-line"), "0");
  const secondBoard = await read(p);
  assert.notDeepEqual(secondBoard, firstBoard);
  await p.reload();
  await screen(p, "ask", 0);
  assert.deepEqual(await read(p), secondBoard);
  const other = await create(lang, dimensions, "reduce", p.context());
  await enter(other, url);
  assert.notEqual(await other.locator("#platform").getAttribute("data-line"), "0");
  assert.equal(await saved(other, bestKey), record);
  await p.context().close();
  console.log(
    lang,
    dimensions.join("×"),
    "1 tap for a solve, 9 for five, 1 for replay. All 3 hit areas, record and return OK",
  );
}
async function help() {
  const p = await create("pt", [360, 640]);
  await enter(p, "?lang=pt#quick");
  await btn(p, "hint").tap();
  await screen(p, "help", 0);
  const crossed = p.locator('.q-seat[data-result="same"]');
  assert.equal(await crossed.count(), 1);
  assert.equal(await crossed.isDisabled(), true);
  const pair = await p
    .locator(".q-pair use")
    .evaluateAll((items) => items.map((x) => x.getAttribute("href")));
  assert.equal(pair.length, 2);
  assert.equal(pair[0], pair[1]);
  const stamp = await crossed.getAttribute("data-quick");
  await p.reload();
  await screen(p, "help", 0);
  assert.equal(await crossed.getAttribute("data-quick"), stamp);
  await btn(p, "language").tap();
  assert.equal(await p.locator("#q-title").textContent(), "Who lied?");
  assert.equal(await crossed.count(), 1);
  const answer = await solve(p, 0);
  const wrong = [0, 1, 2].find((n) => n !== answer && "seat-" + n !== stamp);
  await tapDrawing(p, wrong, ".q-frame");
  await screen(p, "miss", 0);
  await fit(p);
  assert.equal(await p.locator(".q-seat:enabled").count(), 1);
  await p.reload();
  await screen(p, "miss", 0);
  assert.equal(await p.locator(".q-seat:enabled").count(), 1);
  for (let i = 0; i < 5; i++) {
    const chosen = await solve(p, i);
    await p.keyboard.press(String(chosen + 1));
    await screen(p, i === 4 ? "end" : "hit", i);
    assert.equal(await btn(p, "next").evaluate((el) => el === document.activeElement), true);
    await p.keyboard.press("2");
    await screen(p, i === 4 ? "end" : "hit", i);
    if (i < 4) await p.keyboard.press("Enter");
  }
  assert.equal(await saved(p, bestKey), null);
  assert.match(await p.locator("#q-comment").textContent(), /4 of 5/);
  await p.keyboard.press("Enter");
  await screen(p, "ask", 0);
  await p.keyboard.press("m");
  assert.equal(await btn(p, "sound").getAttribute("aria-pressed"), "false");
  await p.reload();
  await screen(p, "ask", 0);
  assert.equal(await btn(p, "sound").getAttribute("aria-pressed"), "false");
  await btn(p, "sound").tap();
  assert.equal(await btn(p, "sound").getAttribute("aria-pressed"), "true");
  await p.context().close();
  console.log("Visible example persists, wrong guess recovers, keyboard, language and sound OK");
}
async function routes() {
  const p = await create("pt", [320, 568]);
  const progress = { stars: [Array(12).fill(2), [], []], level: 2, last: 7, language: "pt" };
  await p.addInitScript(
    ({ key, progress }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(progress));
    },
    { key: storyKey, progress },
  );
  await enter(p, "?lang=pt#quick");
  assert.match(await btn(p, "story").textContent(), /Continuar/);
  await btn(p, "seat-" + (await solve(p, 0))).tap();
  await screen(p, "hit", 0);
  await btn(p, "next").tap();
  await screen(p, "ask", 1);
  const puzzle = await read(p);
  assert.equal(await saved(p, "biti.express.2"), null);
  const original = JSON.parse(await saved(p, storyKey));
  assert.deepEqual(original, progress);
  // An idle quick tab must not move a campaign another tab is playing.
  const peer = await create("pt", [320, 568], "reduce", p.context());
  await enter(peer);
  await peer.evaluate((key) => localStorage.setItem(key, JSON.stringify({ last: 0 })), storyKey);
  await btn(p, "story").filter({ hasText: "Modo história" }).waitFor();
  await peer.evaluate(({ key, progress }) => localStorage.setItem(key, JSON.stringify(progress)), {
    key: storyKey,
    progress,
  });
  await btn(p, "story").filter({ hasText: "Continuar história" }).waitFor();
  await peer.close();
  assert.deepEqual(await read(p), puzzle);
  for (const via of ["button", "browser"]) {
    await btn(p, "story").tap();
    await p.locator("dialog.departure[open]").waitFor();
    assert.equal(await p.locator("#platform").count(), 0);
    assert.equal(new URL(p.url()).hash, "#story");
    const box = await p.locator("#openingBack").boundingBox();
    assert.ok(box.x >= 0 && box.x + box.width <= 320);
    if (via === "button") await p.locator("#openingBack").tap();
    else await p.goBack();
    await screen(p, "ask", 1);
    assert.equal(new URL(p.url()).hash, "#quick");
    assert.deepEqual(await read(p), puzzle);
    assert.equal(await p.locator("dialog[open]").count(), 0);
    await fit(p);
    const score = JSON.parse(await saved(p, storyKey));
    assert.equal(score.last, 7);
    assert.equal(score.level, 2);
    assert.deepEqual(score.stars[0], original.stars[0]);
  }
  await btn(p, "story").tap();
  await p.locator(".board-now").tap();
  await p.waitForFunction(
    () => !!document.querySelector("dialog[open]") && !document.querySelector(".departure"),
  );
  await p.goBack();
  await screen(p, "ask", 1);
  await fit(p);
  assert.equal(await p.locator("dialog[open]").count(), 0);
  assert.deepEqual(await read(p), puzzle);
  await p.goto(base + "?lang=pt#mail");
  await p.locator('.school[open][data-lesson="mail"] [data-school="close"]').tap();
  await p.locator('[data-trip="platform"]').last().tap();
  await screen(p, "ask", 1);
  await fit(p);
  assert.deepEqual(await read(p), puzzle);
  assert.equal(await p.locator("dialog[open]").count(), 0);
  await p.context().close();
  console.log("Saved campaign, cover, lessons, news and browser Back restore the same quick round");
}
async function resilience() {
  const a = await create("pt", [844, 390], "no-preference");
  await a.addInitScript(
    ({ tripKey, bestKey }) => {
      sessionStorage.setItem(tripKey, '{"attempts":[[7]],"seed":0,"elapsed":0}');
      localStorage.setItem(bestKey, "NaN");
    },
    { tripKey, bestKey },
  );
  await enter(a, "#quick");
  await screen(a, "ask", 0);
  const answer = await solve(a, 0);
  await a.evaluate(() => {
    for (let i = 0; i < 5; i++) document.querySelector(".q-seat").click();
  });
  await screen(a, "hit", 0);
  assert.equal(answer, 0);
  assert.equal(await a.locator(".q-track .on").count(), 1);
  await a.context().close();
  const b = await create("en", [568, 320]);
  await b.addInitScript(() => {
    for (const id of ["localStorage", "sessionStorage"])
      Object.defineProperty(window, id, {
        configurable: true,
        get() {
          throw new DOMException("Blocked", "SecurityError");
        },
      });
  });
  await enter(b);
  for (let i = 0; i < 5; i++) {
    await screen(b, "ask", i);
    const right = await solve(b, i);
    for (const k of [0, 1, 2].filter((x) => x !== right)) await btn(b, "seat-" + k).tap();
    await screen(b, "miss", i);
    await fit(b);
    assert.equal(await b.locator(".q-seat:enabled").count(), 1);
    await btn(b, "seat-" + right).tap();
    await screen(b, i === 4 ? "end" : "hit", i);
    await btn(b, "next").tap();
  }
  await screen(b, "ask", 0);
  await b.context().close();
  console.log("Invalid save, repeated input, 10 wrong guesses with storage blocked OK");
  // Feed the original single-file HTML straight to a blank, disconnected
  // document. Any attempt at a missing remote dependency is a failure.
  const c = await create("en", [375, 667]);
  await c.context().setOffline(true);
  await c.setContent(await readFile(file, "utf8"));
  await c.evaluate(() => {
    location.hash = "quick";
  });
  await btn(c, "seat-0").waitFor();
  for (let i = 0; i < 5; i++) {
    await screen(c, "ask", i);
    await c.keyboard.press(String(1 + (await solve(c, i))));
    await screen(c, i === 4 ? "end" : "hit", i);
    if (i !== 4) await c.keyboard.press("Enter");
  }
  await c.context().close();
  console.log("Complete offline trip OK");
  const d = await create("en", [375, 667]);
  await d.context().setOffline(true);
  try {
    await d.goto(file.href + "?lang=en#quick");
    await screen(d, "ask", 0);
    await d.keyboard.press(String(1 + (await solve(d, 0))));
    await screen(d, "hit", 0);
    console.log("Local file:// launch and first solve OK");
  } catch (err) {
    // Some managed browsers forbid file URLs. Report this explicitly. Never
    // skip an app error, a timeout or a failed assertion.
    if (!err.message.startsWith("page.goto: net::ERR_BLOCKED_BY_ADMINISTRATOR at file:")) throw err;
    console.warn("Local file:// launch BLOCKED by administrator policy in " + engine);
  } finally {
    await d.context().close();
  }
}
try {
  await first("pt", [320, 568], "#quick");
  await first("en", [1366, 768], "?lang=en#quick");
  await help();
  await routes();
  await resilience();
  assert.deepEqual(faults, []);
  console.log(engine, "platform passed. No external assets or runtime exceptions.");
} finally {
  if (faults.length) console.error(faults);
  await browser.close();
}
