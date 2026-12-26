import { test } from "node:test";
import assert from "node:assert/strict";
import {
  allStudy,
  caseLessons,
  lessons,
  lessonStep,
  progress,
  readStep,
  roomLessons,
  visits,
  watchLessons,
} from "../src/notebook.mjs";
import { ticketBook } from "../src/night-tickets.mjs";
import { campaign, combinations, evidence, stamps } from "../src/night-cases.mjs";
import { newGuess, inspect } from "../src/detective.mjs";
import { makeClocks } from "../src/clockwork.mjs";
import { checkMyPick, moveLabel } from "../web/first-steps.js";
import { chapterBar } from "../web/night-audio.js";

const book = ticketBook();
const tags = Object.fromEntries(stamps.map((v) => [v, v]));
const translated = (field) => {
  assert.equal(field?.split("|").length, 2, field);
  for (const v of field.split("|")) assert.ok(v.trim(), field);
};
test("Every lesson has an illustration, two languages, a way through and an explanation for every miss", () => {
  assert.deepEqual([...allStudy].sort(), Object.keys(lessons).sort());
  let pages = 0,
    actions = 0,
    misses = 0;
  for (const id of allStudy) {
    assert.ok(lessons[id].length);
    for (const [part, s] of lessons[id].entries()) {
      pages++;
      const key = id + part;
      for (const source of [s, lessonStep(id, part, true)]) {
        assert.ok(Number.isInteger(source.art) && source.art >= 0 && source.art < 16, key);
        translated(source.title);
        translated(source.line);
        if (source.action) translated(source.action);
        if (source.why) translated(source.why);
        if (source.task) translated(source.task);
      }
      if (s.action || s.levels) continue;
      assert.ok(s.targets.length && s.options.length > 1, key);
      let picks = [];
      for (let pos = 0; pos < s.targets.length; pos++) {
        const frozen = Object.freeze(picks.slice());
        for (const [n, item] of s.options.entries()) {
          const r = readStep(s, frozen, n);
          if (!s.sequence && picks.includes(n)) {
            assert.equal(r.ok, true);
            assert.ok(!r.picks.includes(n) && !r.complete);
          } else if (
            (s.sequence ? n === s.targets[pos] : s.targets.includes(n)) ||
            s.alternate?.includes(n)
          ) {
            assert.equal(r.ok, true, key);
            assert.equal(r.complete, pos + 1 === s.targets.length, key);
          } else {
            misses++;
            assert.deepEqual(r, { ok: false, complete: false, picks }, key);
            assert.ok(s.sequence || item.no || s.wrong, key);
            if (item.no) translated(item.no);
          }
        }
        const r = readStep(s, picks, s.targets[pos]);
        assert.equal(r.ok, true, key);
        picks = r.picks;
        actions++;
        assert.equal(r.complete, pos + 1 === s.targets.length, key);
      }
      assert.equal(readStep(s, picks, 0).ok, false, key);
      assert.equal(readStep(s, [], 999).ok, false, key);
    }
  }
  assert.ok(actions >= 60 && misses >= 85);
  console.log({ lessons: allStudy.length, pages, actions, misses });
});
test("Separate return visits, skipped lessons, optional practice and invitations, including corrupt storage", () => {
  for (const raw of ["{", null, "4", "true", "[]", JSON.stringify({ done: 4, seen: "intro" })])
    assert.deepEqual(progress(raw), { done: [], seen: [], auto: true, still: false, away: [] });
  const p = progress(
    JSON.stringify({
      auto: false,
      still: true,
      seen: ["day", "day", "unlisted"],
      done: ["case1", "case2", "__proto__"],
      away: ["case1"],
    }),
  );
  assert.deepEqual(p, { done: ["case1", "case2"], seen: ["day"], auto: false, still: true, away: ["case1"] });
  assert.deepEqual(visits(p, "case1", true), ["case1"]);
  assert.deepEqual(visits(p, "case1", false), ["day"]);
  assert.deepEqual(visits(p, "day", true), ["day"]);
});
for (const lang of [0, 1])
  test(
    ["PT", "EN"][lang] + " · each of 12 mysteries teaches its own moves and explains only visible selections",
    () => {
      const tr = (...s) => s[lang];
      for (const [index, c] of campaign(tr, book).entries()) {
        const map = { talk: "manual", photo: "memory", tape: "manualNotes" };
        for (const level of [0, 1, 2]) {
          const keys = caseLessons({ mode: "story", index }, c, level);
          assert.ok(keys.includes("case" + (index + 1)) && keys.includes("modes"));
          assert.equal(keys.includes("intro"), index === 0);
          assert.equal(keys.includes(map[c.kind]), level > 0);
          assert.equal(keys.includes("expert"), level === 2);
          assert.ok(keys.every((k) => allStudy.includes(k)));
        }
        const empty = newGuess();
        assert.equal(checkMyPick(c, empty, inspect(c, book, empty, 0), tags, tr), null);
        for (const ids of combinations(c.cast, c.count)) {
          const g = { ...newGuess(), ids };
          const snapshot = structuredClone(g);
          const v = inspect(c, book, g, 0),
            detail = checkMyPick(c, g, v, tags, tr);
          assert.doesNotMatch(JSON.stringify(detail) + moveLabel(c, g, v, tr), /undefined|NaN|<script/);
          assert.deepEqual(g, snapshot);
          const rows = evidence(c, book, ids);
          if (c.kind === "photo") {
            assert.equal(detail.rows.length, ids.length);
            assert.deepEqual(
              detail.rows.map((row) => row.mismatch),
              ids.map((id) => !rows[c.cast.indexOf(id)].bad),
            );
          } else {
            assert.deepEqual(
              detail.rows.map((row) => row.mismatch),
              rows.map((r) => r.bad),
            );
            assert.equal(checkMyPick(c, g, inspect(c, book, g, 1), tags, tr), null);
            if (c.kind === "talk") assert.ok(detail.rows.every((r) => r.reason));
          }
          assert.equal(/Pode confirmar|Confirm your pick/.test(detail.note), v.right);
        }
      }
    },
  );
test("Watch practice follows actual position, negation and lie rules and never interrupts a running timer", () => {
  for (let seed = 1; seed <= 12; seed++)
    for (let n = 0; n < 8; n++)
      for (const mode of [0, 1, 2]) {
        const pz = makeClocks(seed, n);
        const l = watchLessons(pz, mode);
        assert.equal(l.includes("watchPin"), Boolean(pz.lies && mode));
        assert.equal(l.includes("twoLies"), pz.lies === 2);
        assert.equal(l.includes("oneLie"), pz.lies === 1);
        assert.equal(
          l.includes("negative"),
          pz.rules.some((r) => r[2]),
        );
        assert.equal(
          l.includes("place"),
          pz.rules.some((r) => r[0] >= 2),
        );
        assert.deepEqual(roomLessons("clock", { clock: { timed: true, pz, mode } }), []);
        assert.deepEqual(roomLessons("clock", { clock: { timed: false, pz, mode } }), l);
      }
  assert.ok(roomLessons("prepare", { setup: { modeKey: "pair", part: 1 } }).includes("seal"));
  assert.ok(roomLessons("prepare", { setup: { modeKey: "race" } }).includes("race"));
  assert.ok(roomLessons("live").includes("live"));
});
test("All three new themes have audible, different phrases, including their overlapping tails", () => {
  const tempos = new Set();
  for (let theme = 0; theme < 3; theme++) {
    let last;
    for (let n = 0; n < 16; n++) {
      const r = chapterBar(theme, n);
      tempos.add(r.samples);
      assert.equal(r.channels.length, 2);
      for (const [c, channel] of r.channels.entries()) {
        const rest = last?.channels[c].subarray(last.samples);
        let power = 0,
          peak = 0;
        for (let i = 0; i < r.samples; i++) {
          const v = channel[i] + (rest?.[i] ?? 0);
          peak = Math.max(peak, Math.abs(v));
          power += v * v;
        }
        assert.ok(peak < 1 && Math.sqrt(power / r.samples) > 0.004, theme + " / " + n);
      }
      last = r;
    }
  }
  assert.equal(tempos.size, 3);
});
