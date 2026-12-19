import test from "node:test";
import assert from "node:assert/strict";
import { campaign, deckIds } from "../src/night-cases.mjs";
import { ticketBook } from "../src/night-tickets.mjs";
import { repairTape } from "../web/repair.js";

const book = ticketBook();
const cases = campaign((pt) => pt, book);
const masters = [
  [3, ["B", "B", "C", "C"], [1]],
  [6, ["C", "C", "A", "C"], [2]],
  [8, ["C", "A", "C", "B", "A", "B", "A"], [0, 5]],
  [11, ["AC", "AC", "AB", "CC", "BC", "AC", "AA"], [4]],
  [12, ["BC", "AB", "AB", "AA", "BC", "AB", "BB", "AB", "CC"], [1, 7]],
];

test("Tape repair • all five musical cases, solo and duet, have playable fixes", () => {
  assert.equal(cases.filter((c) => c.kind === "tape").length, masters.length);
  for (const [station, truth, errors] of masters) {
    const c = cases[station - 1];
    const damaged = c.tape.slice();
    const game = repairTape(c, book);
    assert.deepEqual(game.master, truth);
    assert.deepEqual(game.wrong, errors);
    assert.equal(game.choices.length, truth[0].length === 1 ? 3 : 6);
    for (const i of errors) {
      assert.equal(game.next(), i);
      for (const note of game.choices)
        if (note !== truth[i]) {
          assert.equal(game.fix(i, note), false);
          assert.equal(game.broken(i), true);
          assert.equal(game.tape[i], damaged[i]);
        }
      const answer = game.passes
        .map((pass) => pass.notes[i])
        .sort()
        .join("");
      assert.equal(answer, truth[i]);
      assert.ok(game.choices.includes(answer));
      assert.equal(game.fix(i, answer), true);
      assert.equal(game.fix(i, answer), false);
    }
    assert.equal(game.next(), -1);
    assert.deepEqual(game.tape, truth);
    assert.deepEqual(c.tape, damaged);
    assert.deepEqual(repairTape(c, book).tape, damaged);
  }
});

test("Tape repair • first beat, adjacent faults, last beat and partial corrections", () => {
  for (const ids of [[0], [0, 7]]) {
    const correct = book.notes(ids);
    const last = correct.length - 1;
    for (const pair of [
      [0, 1],
      [0, last],
      [last - 1, last],
    ]) {
      const tape = correct.slice();
      for (const i of pair) tape[i] = (correct[i][0] === "A" ? "B" : "A").repeat(ids.length);
      const game = repairTape({ kind: "tape", cast: deckIds, count: ids.length, lies: 2, tape }, book);
      const [a, b] = pair;
      assert.equal(game.next(), a);
      assert.equal(game.fix(-1, "A"), false);
      assert.equal(game.fix(last + 1, "C"), false);
      assert.equal(game.fix(a, correct[a]), true);
      assert.equal(game.next(), b);
      assert.equal(game.broken(a), false);
      assert.equal(game.fix(b, correct[b]), true);
      assert.equal(game.next(), -1);
      assert.deepEqual(game.tape, correct);
    }
  }
});

test("Tape repair • a solved non-musical case or empty recording cannot open a round", () => {
  assert.throws(() => repairTape(cases[0], book));
  assert.throws(() => repairTape({ ...cases[2], tape: [] }, book));
  assert.throws(() => repairTape({ ...cases[2], lies: 0 }, book));
});
