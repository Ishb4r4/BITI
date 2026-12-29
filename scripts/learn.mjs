import { returning, skipLesson, checkStars } from "./returning.mjs";
// A first visit with no walkthrough. No solution imports, answer key,
// cached progress or network. Advance using visible instructions alone.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright-core";

const engine = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, firefox, webkit }[engine].launch({
  executablePath: process.env[engine.toUpperCase() + "_PATH"] || undefined,
});
const file = fileURLToPath(new URL("../index.html", import.meta.url));
const home = "https://train.test/BITI/";
const problems = [];
const visibleButton = (p, name) => p.getByRole("button", { name, exact: true }).first();
const touch = (p, name) => visibleButton(p, name).tap();
async function fit(p, label) {
  const result = await p.evaluate(() => {
    const root = document.querySelector("dialog[open]") || document.body;
    const wide = [
      ...root.querySelectorAll("button, .hook, .quote, .guide, .example-story, .hot-status, .rule"),
    ]
      .filter(
        (el) =>
          el.offsetWidth > 0 &&
          (el.getBoundingClientRect().right > innerWidth + 1 ||
            el.getBoundingClientRect().left < -1 ||
            el.scrollWidth > el.clientWidth + 2),
      )
      .map((el) => el.className + " " + el.scrollWidth + "/" + el.clientWidth);
    return { overflow: document.documentElement.scrollWidth > innerWidth + 1, wide };
  });
  assert.deepEqual(result, { overflow: false, wide: [] }, label + " " + JSON.stringify(result));
}
async function page(lang, width, height, route = "story-1", blocked = false) {
  const p = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    locale: lang === "pt" ? "pt-BR" : "en-US",
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(8000);
  p.on("pageerror", (err) => problems.push(err.message));
  await p.route("**/*", (r) => {
    if (
      r
        .request()
        .url()
        .startsWith(home + "?")
    )
      return r.fulfill({ path: file });
    problems.push("outside request");
    return r.abort();
  });
  await returning(p);
  if (blocked)
    await p.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("Blocked");
        },
      }),
    );
  await p.goto(home + "?lang=" + lang + "#" + route);
  await p.evaluate(() => document.fonts.ready);
  return p;
}
async function novice(lang, width, height) {
  const t = (pt, en) => (lang === "pt" ? pt : en);
  const p = await page(lang, width, height);
  const prefix = engine + " " + lang + " " + width;
  await p.locator("#firstSound").tap();
  await touch(p, t("Jogar", "Play"));
  assert.match(await p.locator("h1").innerText(), /bolo|cake/i);
  assert.match(await p.locator(".hook").innerText(), /rosto|face/i);
  assert.match(await p.locator("#advice").innerText(), /sem perder estrelas|without losing stars/i);
  assert.equal(await p.locator('[data-act="audio"]').getAttribute("aria-pressed"), "false");
  await fit(p, prefix + " initial");
  const button = p.locator(".decide .primary");
  const rect = await button.boundingBox();
  assert.ok(rect.y + rect.height <= height + 1, prefix + " first decision ends at " + (rect.y + rect.height));
  for (let stage = 1; stage <= 3; stage++) {
    await touch(p, t("Ver exemplo", "Show me"));
    await fit(p, prefix + " trial " + stage);
    assert.ok(await visibleButton(p, t("Trocar palpite", "Try another")).isVisible());
    if (stage === 1) {
      const bad = p.locator(".claim.wrong .tick small");
      assert.equal(await bad.count(), 2);
      for (const label of await bad.allInnerTexts()) assert.equal(label, t("Mentira", "Lie"));
    }
    await touch(p, t("Por quê?", "Why?"));
    await fit(p, prefix + " explanation " + stage);
    assert.ok((await p.locator(".example-story li").count()) >= 2);
    await touch(p, t("Voltar ao caso", "Back to the case"));
    await touch(p, t("Trocar palpite", "Try another"));
    assert.equal(await p.locator('.rider[aria-pressed="true"]').count(), 0);
    await touch(p, t("Dica do Biti", "Biti’s hint"));
    assert.match(await p.locator(".coach-panel").innerText(), /2 .+3/);
    await touch(p, t("Continuar sem dica", "Keep playing without a hint"));
    // Assume the passenger order is unknown. Accept only when Biti says
    // the visible evidence matches, even if the first choice was wrong.
    const passengers = p.locator(".rider");
    let matched = false;
    for (let i = (await passengers.count()) - 1; i >= 0; i--) {
      await passengers.nth(i).tap();
      const response = await p.locator("#advice").innerText();
      if (/Pode confirmar|Confirm your pick/i.test(response)) {
        matched = true;
        break;
      }
      assert.equal((await button.innerText()).trim(), t("Trocar palpite", "Try another"));
    }
    assert.ok(matched, prefix + " no next step on case " + stage);
    assert.match(await button.innerText(), /Confirmar|Choose/);
    await touch(p, t("Por quê?", "Why?"));
    await p.keyboard.press("Escape");
    await button.tap();
    assert.equal(await p.locator(".award .won").count(), 3, prefix + " free example changed a score");
    await fit(p, prefix + " verdict " + stage);
    if (stage < 3) await touch(p, t("Próximo caso", "Next case"));
  }
  await touch(p, t("Nova carta · Vagão 13", "New letter · Car 13"));
  await p.locator('[data-trip="episode:0"]').tap();
  await touch(p, t("Ver os relógios", "See the watches"));
  const status = p.locator(".hot-status");
  for (const n of [3, 1]) {
    const cue = (await status.innerText()).match(/“([^”]+)”/);
    assert.ok(cue, prefix + " no clue instruction");
    await p.locator("button.rule").filter({ hasText: cue[1] }).tap();
    assert.equal(await p.locator(".match-beam").count(), n);
    await fit(p, prefix + " watches " + n);
  }
  assert.match(await status.innerText(), /Toque no relógio aceso|Tap the glowing watch/);
  await p.locator(".out-beam").first().tap();
  assert.ok(await visibleButton(p, t("Abrir", "Open")).isDisabled());
  await p.locator(".rule").last().tap();
  await p.locator(".rule").first().tap();
  await p.locator(".match-beam").tap();
  await touch(p, t("Abrir", "Open"));
  await checkStars(p.locator(".resolved .stars"), 3, 3);
  await p.locator('[data-trip="express"]').last().tap();
  await checkStars(p.locator('[data-trip="episode:0"] .stars'), 3, 5);
  await p.close();
  console.log(prefix, "three lessons + first letter with examples, no sound or hints, full stars");
}
async function keys() {
  const p = await page("en", 360, 640, "story-1", true);
  await p.locator("#openingLang").tap();
  await p.locator(".board-now").press("Enter");
  await skipLesson(p);
  await visibleButton(p, "Ver exemplo").press("Enter");
  const b = p.locator(".decide .primary");
  await p.locator("h1").focus();
  await p.keyboard.press("Enter");
  assert.equal(await p.locator('[aria-pressed="true"].rider').count(), 0);
  await p.keyboard.press("1");
  await p.locator('[data-act="lang"]').tap();
  assert.equal(await p.locator(".rider[aria-pressed=true]").count(), 1);
  await touch(p, "Biti’s hint");
  await touch(p, "Use hint");
  assert.ok(!(await p.locator("dialog[open]").count()));
  await b.press("Enter");
  assert.equal(await p.locator(".award .won").count(), 2);
  await p.close();
  console.log(engine, "keyboard, blocked storage, language switch and explicit hint OK");
}
async function fieldGuide(lang) {
  const p = await page(lang, 320, 568, "case-4");
  await p.locator(".board-now").tap();
  for (let i = 4; i <= 12; i++) {
    if (i !== 4) await p.goto(home + "?lang=" + lang + "#case-" + i);
    const title = await p.locator("h1").innerText();
    await p.locator(".rider").first().tap();
    await p.locator('[data-act="steps"]').tap();
    assert.equal(await p.locator(".current-title").innerText(), title);
    assert.equal(await p.locator(".quick-steps li").count(), 3);
    assert.doesNotMatch(await p.locator(".quick-steps").innerText(), /undefined|NaN/);
    await fit(p, lang + " instructions " + i);
    await p.locator(".full-guide summary").tap();
    assert.ok(await p.locator(".full-guide[open]").count());
    await p.keyboard.press("Escape");
    assert.equal(await p.locator('.rider[aria-pressed="true"]').count(), 1);
  }
  await p.close();
  console.log(engine, lang, "case-specific instructions kept all nine guesses");
}
try {
  for (const [w, h] of [
    [320, 568],
    [390, 844],
    [1366, 768],
  ])
    for (const lang of ["pt", "en"]) await novice(lang, w, h);
  await keys();
  await fieldGuide("pt");
  await fieldGuide("en");
  assert.deepEqual(problems, []);
} finally {
  await browser.close();
}
