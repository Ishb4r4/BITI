import test from "node:test";
import assert from "node:assert/strict";
import {
  makeClocks,
  stages,
  liesAt,
  clockAnswer,
  checkWatch,
  clockThemes,
  circuit,
  receipt,
  readReceipt,
  validDay,
  points,
  rankCompare,
  sequence,
  scoreStars,
  chapterStars,
  grade,
} from "../src/clockwork.mjs";
import { itemName, relaySeal } from "../web/clock-board.js";
import { setupRun } from "../web/friends.js";
import { freshProfile, calendar } from "../src/club.mjs";
import { call, answerNote, newParty } from "../web/surprise.js";
import { fragment, episode, special } from "../src/express-story.mjs";
const tr = (a) => a;
const en = (a, b) => b;
function objective(p, slot) {
  const face = p.faces[slot];
  const tally = [];
  for (const [i, [axis, value, neg]] of p.rules.entries()) {
    const actual = [Math.trunc(face / 3), face % 3, Math.trunc(slot / 3), slot % 3][axis];
    if (neg ? actual === value : actual !== value) tally.push(i);
  }
  return tally;
}
function verify(p) {
  const [n, lies, spatial] = stages[p.stage];
  assert.deepEqual([...p.faces].sort(), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  assert.equal(p.rules.length, n);
  assert.equal(p.lies, lies);
  const axes = p.rules.map((r) => r[0]);
  assert.ok(axes.includes(0) && axes.includes(1));
  assert.equal(
    axes.some((i) => i > 1),
    spatial,
  );
  assert.equal(new Set(p.rules.map((r) => r.slice(0, 2).join())).size, n);
  const possible = [];
  for (let i = 0; i < 9; i++) {
    const bad = objective(p, i);
    assert.deepEqual(liesAt(p, i), bad);
    if (bad.length === lies) possible.push(i);
    assert.equal(checkWatch(p, i), bad.length === lies);
  }
  assert.equal(possible.length, 1);
  const ans = possible[0],
    bad = objective(p, ans);
  assert.equal(clockAnswer(p), ans);
  assert.ok(checkWatch(p, ans, bad.reverse()));
  assert.equal(checkWatch(p, ans, [n]), false);
  if (bad.length === 2) assert.equal(checkWatch(p, ans, [bad[0], bad[0]]), false);
}
test("All eight variants, 1,500 seeds and 20 guaranteed fallback boards per variant have exactly one solution", () => {
  for (let stage = 0; stage < 8; stage++) {
    for (let n = 0; n < 1500; n++) verify(makeClocks(n, stage));
    for (let n = 0; n < 20; n++) verify(makeClocks(n, stage, stage, 0));
    verify(makeClocks(3687 + stage * 929, stage));
  }
  for (const x of [undefined, null, NaN, -1, 10, "2", "map", 2.5]) {
    if (x !== undefined) assert.throws(() => makeClocks(123, x));
  }
  assert.throws(() => makeClocks(NaN, 1));
  assert.throws(() => makeClocks(12, 2, 0, 500));
});
test("The second PvP player gets exactly the sender’s faces and clues, the two relay legs differ", () => {
  const p = freshProfile(),
    cal = calendar(new Date("2028-02-29"));
  const a = { day: cal.day, avatar: 9, name: 0, ms: 9000, mode: "race", misses: 0 };
  for (const mode of ["race", "pair"]) {
    const send = setupRun(mode, p, cal);
    const invite = readReceipt(receipt({ ...a, mode }));
    const receive = setupRun(mode, p, calendar(new Date("2030-04-12")), invite);
    assert.equal(send.day, receive.day);
    assert.notEqual(send.name, receive.name);
    const first = circuit(send.day, mode, send.part),
      second = circuit(receive.day, mode, receive.part);
    if (mode === "race") {
      assert.deepEqual(first, second);
      assert.equal(first.length, 3);
      assert.deepEqual(first, circuit(send.day, mode, 1));
    } else {
      assert.notDeepEqual(first, second);
      assert.equal(first.length, 2);
      assert.equal(second.length, 2);
      for (const board of first) {
        const d = relaySeal(board);
        assert.equal(new Set(d.options).size, 3);
        assert.ok(d.options.includes(d.answer));
        assert.ok(checkWatch(board, d.sent.faces.indexOf(d.answer)));
      }
    }
  }
});
test("Every ticket round-trips canonically, rejects damaged fields and contains no puzzle payload", () => {
  const random = sequence(722);
  for (let i = 0; i < 1000; i++) {
    const a = {
      day: "20240229",
      mode: i % 2 ? "race" : "pair",
      avatar: random(10),
      name: random(24),
      ms: 100 + random(86399901),
      misses: random(10000),
    };
    const b = { ...a, avatar: 8, name: 23, ms: 86400000, misses: 9999, look: "qsce" };
    assert.deepEqual(readReceipt(receipt(a)), { a, b: null });
    const id = receipt(a, b);
    assert.ok(id.length < 70);
    assert.deepEqual(readReceipt("https://game.test/?lang=en#" + id), { a, b });
    for (const junk of [
      id + "junk",
      id + "-",
      id.replace("20240229", "20250229"),
      id.replace("qsce", "zzz1"),
      id + "..1",
      id.slice(1),
    ])
      assert.equal(readReceipt(junk), null);
  }
  for (const raw of ["", null, [], {}, 123, "#run-p20151212-0.2.3.4", "x".repeat(300)])
    assert.equal(readReceipt(raw), null);
  assert.equal(validDay("20260229"), false);
  assert.equal(validDay("20240229"), true);
});
test("Precision always beats the full speed bonus and milliseconds settle ties", () => {
  const clean = { mode: "race", ms: 640000, misses: 0 },
    short = { ...clean, ms: 100, misses: 1 };
  assert.equal(points(clean), 3000);
  assert.equal(points(short), 2999);
  assert.ok(rankCompare(clean, short) < 0);
  assert.equal(points({ ...clean, mode: "pair" }), 2000);
  assert.ok(rankCompare({ ...clean, ms: 3480 }, { ...clean, ms: 3484 }) < 0);
  assert.ok(rankCompare({ ...clean, ms: 3480 }, { ...clean, ms: 3480 }) === 0);
  assert.ok(points({ ...clean, misses: 999 }) >= 0);
  for (let mode = 0; mode < 3; mode++) {
    assert.equal(scoreStars(mode, 0, 0), 3 + mode);
    assert.equal(scoreStars(mode, 1, 0), 2);
    assert.equal(scoreStars(mode, 0, 1), 2);
    assert.equal(scoreStars(mode, 1, 1), 1);
  }
  assert.deepEqual(
    chapterStars([
      [3, 0, 3],
      [2, 3, 1],
      [2, 3, 1],
    ]),
    [3, 5, 3],
  );
  assert.equal(grade(5, tr), "Perfeito");
});
test("PT and EN episodes, unique glyphs, festival endings, birthday call and visual alternatives", () => {
  for (const f of [tr, en]) {
    for (const group of clockThemes) {
      assert.equal(new Set(group.map((x) => itemName(x, f))).size, 3);
    }
    const plot = Array.from({ length: 8 }, (_, i) => episode(i, f));
    for (const x of plot) assert.ok(x.title.length && x.open.length && x.end.length);
    assert.equal(
      Array.from({ length: 8 }, (_, i) => fragment(i, f)).join(""),
      f === tr ? "PARABÉNS" : "SURPRISE",
    );
    assert.notEqual(episode(4, f, 1).title, episode(4, f, 2).title);
    assert.notEqual(episode(7, f, 1).end, episode(7, f, 2).end);
    assert.equal(new Set(Array.from({ length: 12 }, (_, i) => special(i, f).title)).size, 12);
    assert.ok(special(8, f, true).end);
  }
  const jam = newParty();
  answerNote(jam, 2);
  assert.equal(jam.wrong, true);
  assert.equal(jam.cursor, 0);
  jam.playing = true;
  answerNote(jam, 0);
  assert.equal(jam.cursor, 0);
  jam.playing = false;
  for (const n of call) answerNote(jam, "ABC".indexOf(n));
  assert.equal(jam.finish, true);
  assert.equal(jam.cursor, 4);
  answerNote(jam, 1);
  assert.equal(jam.cursor, 4);
});

test("A faster time never outweighs one more miss, including at the score floor", () => {
  for (const mode of ["pair", "race"]) {
    for (let misses = 0; misses <= 24; misses++) {
      const ahead = { mode, misses, ms: 86400000 },
        behind = { mode, misses: misses + 1, ms: 100 };
      assert.ok(rankCompare(ahead, behind) < 0, mode + " " + misses);
      assert.ok(points(behind) >= 0);
    }
  }
});

import { newPocketCase, readPocketCase, needsEveryClue } from "../src/pocket-case.mjs";
import { cardText } from "../web/clock-board.js";
test("Numbered picture tickets keep the dressed detective and the same unique solution in both languages", () => {
  const player = freshProfile();
  for (let i = 0; i < 1200; i++) {
    player.avatar = i % 10;
    player.name = i % 24;
    const a = newPocketCase(player, i % 3, i * 29);
    const b = readPocketCase("https://biti.test/?lang=en#" + a.code);
    assert.deepEqual(b, a);
    assert.equal(a.pz.lies, i % 3);
    assert.ok(needsEveryClue(a.pz));
    assert.equal(b.sender.name, player.name);
    assert.equal(b.sender.avatar, player.avatar);
    const answer = clockAnswer(b.pz);
    assert.ok(checkWatch(a.pz, answer));
    for (const t of [(pt) => pt, (pt, en) => en]) {
      const caption = cardText(b, t);
      assert.ok(!caption.includes("undefined") && !caption.includes(a.code));
      for (let j = 0; j < 9; j++) assert.ok(caption.includes(j + 1 + ". "));
      assert.equal(caption, cardText({ ...b, reveal: true, choice: answer, solved: true }, t));
    }
  }
  assert.ok(readPocketCase("p1-2.9.n.0000.zzzzz"));
  for (const code of [
    0,
    {},
    null,
    "p1-2.9.n.0000.00",
    "p1-2.0.zz.0000.1",
    "p1-2.9.o.0000.1",
    "p1-0.2.s.0000.0",
    "p1-2.9.n.zzzz.1",
    "p1-2.9.0.0000.123456",
    "p1-2.9.0.0000.0#zzz",
    "p1-3.1.1.0000.1",
  ])
    assert.equal(readPocketCase(code), null);
});
