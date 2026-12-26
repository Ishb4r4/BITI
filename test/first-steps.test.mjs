import { test } from "node:test";
import assert from "node:assert/strict";
import { inspect, newGuess, toggle } from "../src/detective.mjs";
import { ticketBook } from "../src/night-tickets.mjs";
import { campaign, solution } from "../src/night-cases.mjs";
import { makeClocks, clockAnswer, liesAt, positions } from "../src/clockwork.mjs";
import { blankBoard, firstWatch, illuminated } from "../web/clock-board.js";
import { coaching, explainTrial, examplePick, lessonRule } from "../web/first-steps.js";

const book = ticketBook();
for (const lang of ["pt", "en"]) {
  const tr = (pt, en) => (lang === "pt" ? pt : en);
  for (const c of campaign(tr, book).slice(0, 3)) {
    test(
      lang + " · " + c.kind + " · example stays reversible and the explanations describe the current guess",
      () => {
        const answer = solution(c, book).ids[0];
        const start = newGuess();
        const example = examplePick(c, book, start);
        assert.notEqual(answer, example);
        assert.ok(c.cast.includes(example));
        assert.deepEqual(start, newGuess());
        assert.ok(lessonRule(c.kind, tr));
        assert.doesNotMatch(coaching(c, start, inspect(c, book, start, 0), tr), /undefined/);
        const tags = Object.fromEntries([...(c.before || []), ...(c.after || [])].map((x) => [x, x]));
        for (const id of c.cast) {
          const pick = { ...newGuess(), ids: [id] };
          const v = inspect(c, book, pick, 0);
          const why = explainTrial(c, pick, v, tags, tr);
          assert.equal(v.right, id === answer);
          assert.equal(/Pode confirmar|Confirm your pick/.test(coaching(c, pick, v, tr)), v.right);
          assert.ok(why.title && why.note && why.tip);
          for (const row of why.rows) assert.ok(row.label && row.text);
          if (c.kind === "photo") assert.equal(why.rows[0].text !== why.rows[1].text, v.right);
          else
            assert.deepEqual(
              why.rows.map((row) => row.mismatch),
              v.rows.map((row) => row.bad),
            );
          if (c.kind === "talk") {
            assert.equal(why.rows.filter((row) => row.mismatch).length, v.right ? 1 : 2);
            assert.match(why.note, v.right ? /Rita/ : lang === "pt" ? /duas|dois/ : /two|both/);
          }
        }
        const lens = { ...start, out: [example] };
        const next = examplePick(c, book, lens);
        assert.ok(c.cast.includes(next) && next !== example && next !== answer);
      },
    );
  }
}
test("On honest boards, narrowing the clues never discards the solution, regardless of order", () => {
  for (let i = 0; i < 100; i++)
    for (let stage = 0; stage < 2; stage++) {
      const pz = makeClocks(3687 + i, stage);
      const solution = clockAnswer(pz);
      for (const reverse of [true, false]) {
        const state = { ...blankBoard(pz), mode: 0, index: stage, kind: "chapter" };
        assert.equal(firstWatch(state), stage === 0);
        assert.equal(illuminated(state), null);
        const order = pz.rules.map((_, i) => i);
        if (reverse) order.reverse();
        let last = positions;
        for (const n of order) {
          state.lights = toggle(state.lights, n, order.length);
          const shown = illuminated(state);
          assert.ok(shown.includes(solution));
          assert.ok(shown.every((x) => last.includes(x) && !liesAt(pz, x).includes(n)));
          last = shown;
        }
        assert.deepEqual(last, [solution]);
        for (const n of order) state.lights = toggle(state.lights, n, order.length);
        assert.equal(illuminated(state), null);
      }
    }
});
test("Highlighted watches exclude eliminated choices and never appear in a race or advanced modes", () => {
  const state = { ...blankBoard(makeClocks(3687)), mode: 0, kind: "chapter", index: 0, lights: [0] };
  const on = illuminated(state);
  assert.equal(on.length, 3);
  assert.deepEqual(illuminated({ ...state, tried: [on[0]], hinted: [on[2]] }), [on[1]]);
  for (const options of [{ timed: true }, { mode: 1 }, { mode: 2 }]) {
    assert.equal(illuminated({ ...state, ...options }), null);
    assert.equal(firstWatch({ ...state, ...options }), false);
  }
});
