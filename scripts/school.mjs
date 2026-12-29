// Use the actual self-contained game. No browser hooks into game objects.
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright-core";
import { campaign, solution } from "../src/night-cases.mjs";
import { ticketBook } from "../src/night-tickets.mjs";
import { grouped, allStudy, lessons, studyKey, watchLessons } from "../src/notebook.mjs";
import { key as playerKey } from "../src/club.mjs";
import { makeClocks } from "../src/clockwork.mjs";

const engine = process.env.BROWSER_ENGINE || "chromium";
const browser = await { chromium, webkit, firefox }[engine].launch({
  executablePath: process.env[engine.toUpperCase() + "_PATH"] || undefined,
});
const file = fileURLToPath(new URL("../index.html", import.meta.url)),
  host = "https://midnight.test/";
const ticket = ticketBook(),
  cases = campaign((pt) => pt, ticket),
  scoreKey = "biti.midnight.1";
const problems = [];
async function start(
  lang = "pt",
  width = 390,
  height = 844,
  route = "story-1",
  blocked = false,
  motion = "reduce",
) {
  const p = await browser.newPage({
    viewport: { width, height },
    locale: lang === "pt" ? "pt-BR" : "en-US",
    hasTouch: true,
    reducedMotion: motion,
  });
  p.on("pageerror", (e) => problems.push(e.message));
  p.setDefaultTimeout(8000);
  await p.route("**/*", (r) => {
    if (
      r
        .request()
        .url()
        .startsWith(host + "?")
    )
      return r.fulfill({ path: file });
    problems.push("unexpected request " + r.request().resourceType());
    return r.abort();
  });
  if (blocked)
    await p.addInitScript(() =>
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("No storage");
        },
      }),
    );
  await p.goto(host + "?lang=" + lang + "#" + route);
  await p.evaluate(() => document.fonts.ready);
  const modal = p.locator(".school[open]");
  const click = (sel) => p.locator(sel).first().tap();
  const act = (k) => click('[data-act="' + k + '"]');
  const trip = (k) => click('[data-trip="' + k + '"]');
  const button = (k) => modal.locator('[data-school="' + k + '"]').first();
  const go = (k = "next") => (k === "next" ? modal.locator(".book-go").tap() : button(k).tap());
  const opt = (i) => modal.locator('.practice-choice[data-school="opt:' + i + '"]').tap();
  const read = (k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), k);
  const lesson = async (id, n = 0) => {
    const at = await modal.evaluate((m) => [m.dataset.lesson, Number(m.dataset.index)]);
    assert.deepEqual(at, [id, n], lang + " " + width + " " + route);
  };
  const clear = async () => assert.equal(await modal.count(), 0, "unexpected guide in " + (await p.url()));
  const fit = async (label) => {
    const faults = await modal.evaluate(async (m) => {
      await Promise.all([...m.querySelectorAll(".biti-scene")].map((img) => img.decode()));
      const faults = [];
      if (m.scrollWidth > m.clientWidth + 1) faults.push("sideways scroll");
      if (/undefined|NaN|\|/.test(m.innerText)) faults.push("untranslated content");
      for (const b of m.querySelectorAll("button,h2,p")) {
        const r = b.getBoundingClientRect();
        if (!b.classList.contains("book-target") && b.scrollWidth > b.clientWidth + 2)
          faults.push("clipped " + b.innerText);
        if (b.tagName === "BUTTON" && !b.textContent.trim() && !b.getAttribute("aria-label"))
          faults.push("unlabelled " + b.dataset.school);
        if (b.tagName === "BUTTON" && Math.min(r.width, r.height) < 36)
          faults.push("small " + b.dataset.school);
      }
      const scene = m.querySelector(".book-image .book-illustration");
      if (scene && Math.abs(scene.clientWidth - scene.parentElement.clientWidth) > 2)
        faults.push("scene edge");
      const title = m.querySelector("#learn-title");
      if (!title || !title.textContent.trim()) faults.push("missing title");
      return faults;
    });
    assert.deepEqual(faults, [], label + " " + width + " " + lang + " " + faults.join(", "));
  };
  const doLesson = async (id, { miss = false, mode = 0, review = false } = {}) => {
    for (const [part, s] of lessons[id].entries()) {
      await lesson(id, part);
      await fit(id + " " + part);
      if (s.levels) await go("level:" + mode);
      if (s.flip) await go("flip:1");
      if (s.lights) {
        await go("beam:0");
        await go("beam:1");
        assert.equal(await modal.locator(".practice-choice:not(.dim)").count(), 1);
      }
      if (s.targets) {
        if (miss) {
          const wrong = s.options.findIndex((_, n) =>
            s.sequence ? n !== s.targets[0] : !s.targets.includes(n) && !s.alternate?.includes(n),
          );
          if (wrong >= 0) {
            await opt(wrong);
            assert.ok(await modal.locator(".practice-feedback.again").count(), id);
            assert.equal(await modal.locator(".book-go").count(), 0);
            await fit(id + " after wrong answer");
            await go("coach");
            assert.equal(await modal.locator(".book-demo").count(), 1);
            assert.equal(
              await modal.locator(".found").count(),
              0,
              "a nudge must never answer on behalf of the player",
            );
            await fit(id + " guided gesture");
          }
        }
        for (const i of s.targets) {
          if (await modal.locator(".book-demo").count())
            assert.equal(await modal.locator(".book-demo").getAttribute("data-school"), "opt:" + i);
          await opt(i);
        }
        assert.equal(await modal.locator(".book-demo").count(), 0);
        assert.ok(await modal.locator(".practice-feedback.correct").count(), id);
        await fit(id + " solved");
      }
      await go();
    }
    if (review) assert.equal(await modal.getAttribute("data-screen"), "library");
  };
  const board = async () => {
    await click("#firstSound");
    await click(".board-now");
  };
  return { p, click, modal, act, trip, go, button, opt, read, lesson, clear, fit, doLesson, board };
}

async function first(lang) {
  const { p, click, modal, act, trip, go, opt, read, lesson, clear, fit, doLesson, board } = await start(
    lang,
    lang === "pt" ? 320 : 390,
    lang === "pt" ? 568 : 844,
  );
  await board();
  await lesson("intro");
  const count = modal.locator(".book-kicker > span").first();
  assert.match(await count.innerText(), /1\/6$/);
  assert.equal(await modal.locator(".book-counter i").count(), 6);
  await go();
  await lesson("intro", 1);
  await go("back");
  await lesson("intro");
  await go();
  await go();
  await opt(2);
  await fit("under the plate");
  assert.equal(await modal.getAttribute("data-state"), "try");
  await go("lang");
  await lesson("intro", 2);
  assert.equal(await modal.getAttribute("data-state"), "try");
  await go("lang");
  await click(".book-target");
  await go();
  await opt(0);
  assert.match(await modal.locator(".practice-feedback").innerText(), /mentir|could lie/i);
  await opt(1);
  await go();
  await lesson("modes");
  assert.match(await count.innerText(), /5\/6$/);
  assert.equal(await modal.locator(".study-choice").count(), 3);
  await go("level:2");
  await go("level:0");
  await go();
  await lesson("case1");
  assert.match(await count.innerText(), /6\/6$/);
  assert.match(await modal.locator("#learn-description").innerText(), /uma pessoa mentiu|one person lied/i);
  await opt(0);
  await go("coach");
  await opt(2);
  await opt(0);
  assert.equal(await modal.locator(".found").count(), 1);
  await opt(1);
  await go();
  await clear();
  assert.equal(await p.locator(".rider[aria-pressed=true]").count(), 0);
  await act("seat-1");
  await click('[data-school="open"]');
  await fit("guide");
  assert.match(await modal.locator("#learn-description").innerText(), /Nino/);
  await go("rehearse");
  await doLesson("case1", { review: true });
  await go("history");
  assert.equal(await modal.locator(".book-history li").count(), 0);
  await go("close");
  assert.equal(await p.locator('[data-act="seat-1"]').first().getAttribute("aria-pressed"), "true");
  await act("accuse");
  assert.equal(await p.locator(".rider[aria-pressed=true]").count(), 0);
  for (const [n, c] of cases.entries()) {
    if (n) await doLesson("case" + (n + 1), { miss: true });
    await clear();
    const ans = solution(c, ticket);
    for (const id of ans.ids) await act("seat-" + id);
    if (n >= 3) {
      await act("explain");
      assert.ok(await p.locator(".example-story li").count());
      assert.match(await p.locator(".example-story").innerText(), /Pode confirmar|Confirm your pick/);
      await p.keyboard.press("Escape");
      assert.equal(await p.locator(".rider[aria-pressed=true]").count(), c.count);
    }
    await act("accuse");
    assert.equal(await p.locator(".award .won").count(), 3, lang + " " + n);
    if (n < 3) {
      const earned = await read(playerKey);
      await act("teach");
      await doLesson(["teachTalk", "teachBag", "teachTape"][n]);
      await clear();
      assert.equal(await p.locator('[data-act="teach"] .i-check').count(), 1);
      assert.equal(await p.locator(".award .won").count(), 3);
      assert.deepEqual(await read(playerKey), earned);
    }
    if (n === 0) {
      await click(".club-unlocked");
      await doLesson("express");
      await trip("episode:0");
      await trip("clockstart");
      for (const id of watchLessons(makeClocks(3687, 0))) await doLesson(id);
      await clear();
      const instruction = await p.locator(".hot-status").textContent();
      await trip("guide");
      assert.ok((await modal.locator("#learn-description").textContent()).includes(instruction.trim()));
      await go("history");
      assert.equal(await modal.locator(".book-history li").count(), 1);
      await go("close");
      await trip("exit");
      await clear();
    }
    if (n === 2) {
      await act("repair");
      await doLesson("repair");
      await doLesson("rhythm");
      assert.equal(await p.locator(".repair-play").getAttribute("data-phase"), "ready");
      await click('[data-repair="exit"]');
    }
    await act("next");
  }
  await doLesson("ending");
  await act("ending-stay");
  assert.ok(await p.locator(".finish").count());
  await p.keyboard.press("Escape");
  await click('[data-school="open"]');
  await go("history");
  await fit("complete history");
  assert.equal(await modal.locator(".book-history li").count(), 12);
  await go("close");
  assert.ok((await read(scoreKey)).stars[0].every((x) => x === 3));
  await p.reload();
  await clear();
  assert.equal(await p.locator("dialog.departure").count(), 0);
  assert.equal(await p.locator('[data-act="audio"]').getAttribute("aria-pressed"), "false");
  await p.close();
  console.log(engine, lang, "12 learned cases, first letter, repairs, hints, finale, reload");
}
async function library(lang) {
  const { p, modal, click, act, clear, read, doLesson, fit, go, board } = await start(
    lang,
    lang === "pt" ? 320 : 375,
    lang === "pt" ? 568 : 667,
  );
  await board();
  await go("close");
  await act("seat-1");
  const before = [await read(scoreKey), await read(playerKey)];
  await click(".school-nav");
  await fit("library");
  for (const [i, [, ...ids]] of grouped.entries()) {
    await go("chapter:" + i);
    await fit("chapter " + i);
    for (const id of ids) {
      await go("lesson:" + id);
      await doLesson(id, { miss: true, review: true });
    }
  }
  const memo = await read(studyKey);
  assert.deepEqual(memo.done.slice().sort(), [...allStudy].sort());
  assert.deepEqual(memo.seen.slice().sort(), ["case1", "intro", "modes"]);
  await go("toggle");
  await go("close");
  await clear();
  assert.equal(await p.locator('[data-act="seat-1"]').first().getAttribute("aria-pressed"), "true");
  assert.deepEqual([await read(scoreKey), await read(playerKey)], before);
  await p.goto(host + "?lang=" + lang + "#case-4");
  await clear();
  await click(".school-nav");
  await go("toggle");
  await go("close");
  await p.reload();
  await doLesson("case4");
  await clear();
  await p.close();
  console.log(
    engine,
    lang,
    allStudy.length,
    "lessons including mistakes without affecting score, wardrobe, wallet or guess",
  );
}
async function deepAndKeyboard() {
  const { p, click, modal, act, go, clear, doLesson, lesson, board } = await start(
    "pt",
    360,
    640,
    "bluff",
    true,
  );
  await board();
  await doLesson("bluff");
  const bluff = (k) => click('[data-bluff="' + k + '"]');
  await bluff("count-2");
  await doLesson("bluffTwo");
  await bluff("limit-2");
  await doLesson("bluffLimit");
  await bluff("exit");
  await lesson("intro");
  await p.keyboard.press("Escape");
  await clear();
  await act("level");
  await act("mode-2");
  await doLesson("manual");
  await doLesson("expert");
  await clear();
  await p.keyboard.press("1");
  await act("pin-0");
  await act("accuse");
  await act("next");
  await doLesson("case2");
  await doLesson("memory");
  await clear();
  await act("photo-1");
  await act("seat-3");
  await act("accuse");
  await act("next");
  await doLesson("case3");
  await doLesson("manualNotes");
  await click(".school-nav");
  assert.match(await modal.innerText(), /Sem armazenamento/);
  await p.keyboard.press("Escape");
  await clear();
  await p.close();
  console.log(engine, "blocked storage, direct bluff entry, two faces, two lies, keyboard and Expert");
}
async function returning() {
  const { p, go, lesson, click, clear, doLesson, read, fit } = await start(
    "en",
    844,
    390,
    "case-11",
    false,
    "no-preference",
  );
  await click(".board-now");
  await lesson("modes");
  await fit("enter later");
  assert.match(await p.locator("#learn-description").innerText(), /11/);
  await go("still");
  assert.ok((await read(studyKey)).still);
  await go("level:1");
  await go();
  await doLesson("case11");
  await doLesson("manualNotes");
  await clear();
  assert.equal((await read(scoreKey)).level, 1);
  await p.goto(host + "?lang=en#story-1");
  await lesson("intro");
  assert.ok(await p.locator(".school.book-still").count());
  await p.goto(host + "?lang=pt#story-1");
  await lesson("intro");
  await doLesson("intro");
  await doLesson("case1");
  await doLesson("manual");
  await clear();
  await p.close();
  console.log(engine, "direct case, landscape, stored pause, language, Detective");
}
async function reading() {
  const { p, board, go, modal, button, read } = await start("pt", 320, 568);
  // Simulate a device which enumerates voices after the first interaction.
  await p.evaluate(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        available: [{ lang: "pt-BR", localService: false }],
        getVoices() {
          return this.available;
        },
        cancel() {
          this.current = null;
        },
        speak(item) {
          this.current = item;
        },
      },
    });
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: class {
        constructor(text) {
          this.text = text;
        }
      },
    });
  });
  await board();
  await go("read");
  assert.match(await modal.locator(".book-voice").innerText(), /Sem voz local/);
  assert.equal(await p.evaluate(() => Boolean(speechSynthesis.current)), false);
  await p.evaluate(() => {
    speechSynthesis.available.push({ lang: "pt-BR", localService: true });
  });
  await go("read");
  assert.equal(await modal.locator(".book-voice").innerText(), "");
  assert.match(await button("read").innerText(), /Parar/);
  assert.match(await p.evaluate(() => speechSynthesis.current.text), /primeiro dia na minha equipe/);
  assert.equal(await p.evaluate(() => speechSynthesis.current.voice.localService), true);
  assert.equal((await read(playerKey)).mute, true);
  await go("read");
  assert.equal(await p.evaluate(() => speechSynthesis.current), null);
  assert.match(await button("read").innerText(), /Ouvir/);
  await go("read");
  await go();
  assert.equal(await p.evaluate(() => speechSynthesis.current), null);
  assert.equal((await read(playerKey)).mute, true);
  await go("close");
  await p.locator(".school-nav").tap();
  await go("lang");
  await go("close");
  assert.ok(await p.locator(".school-nav:focus").count(), "focus returns even after the toolbar is rebuilt");
  await p.close();
  console.log(engine, "local reading with music off, late voices, cancel and page turn");
}
async function sideways(lang) {
  const { p, board, go, doLesson, modal, fit } = await start(lang, 667, 375);
  await board();
  await doLesson("intro");
  const sizes = [
    [568, 320],
    [667, 375],
    [844, 390],
  ];
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height });
    await fit("compare all modes");
    const controls = await modal.locator(".book-go,.study-choice").evaluateAll((choices) =>
      choices.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top >= -1 && r.bottom <= innerHeight + 1;
      }),
    );
    assert.deepEqual(controls, [true, true, true, true], "choices above fold " + width + " " + lang);
  }
  await go();
  await p.setViewportSize({ width: 667, height: 375 });
  await doLesson("case1");
  const overlap = await p.evaluate(() => {
    const controls = [...document.querySelectorAll("#top button")].map((el) => el.getBoundingClientRect());
    return [...document.querySelectorAll(".intro .fine,.intro h1,.intro .hook")].some((el) => {
      const text = document.createRange();
      text.selectNodeContents(el);
      return [...text.getClientRects()].some((a) =>
        controls.some(
          (b) =>
            Math.min(a.right, b.right) > Math.max(a.left, b.left) &&
            Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top),
        ),
      );
    });
  });
  assert.equal(overlap, false, "Guide and case title both legible");
  await p.close();
  console.log(engine, lang, "sideways modes, first lesson and unobstructed title");
}
try {
  const target = process.env.SCHOOL_PART || "first library direct reading sideways";
  for (const lang of ["pt", "en"]) {
    if (target.includes("first")) await first(lang);
    if (target.includes("library")) await library(lang);
    if (target.includes("sideways")) await sideways(lang);
  }
  if (target.includes("direct")) {
    await deepAndKeyboard();
    await returning();
  }
  if (target.includes("reading")) await reading();
  assert.deepEqual(problems, []);
} finally {
  await browser.close();
}
