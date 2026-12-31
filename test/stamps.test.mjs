import test from "node:test";
import assert from "node:assert/strict";
import { things } from "../src/platform.mjs";
import { levels, puzzle, initial, move, target, span, canTap, gold } from "../src/trail.mjs";
import {
  readBook,
  importTrail,
  exportTrail,
  stageRun,
  canRemix,
  remix,
  collect,
  note,
  resume,
} from "../src/fieldbook.mjs";
import { promptFor, sendsMark } from "../web/clues.js";
import { nightCue } from "../web/night-audio.js";

const langs = [(pt) => pt, (_, en) => en];
const seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const widths = [
  [1, 1, 1, 1, 1, 1, 1, 2, 1, 2],
  [1, 1, 2, 1, 2, 1, 2, 3, 2, 3],
  [1, 1, 2, 2, 3, 1, 2, 3, 2, 4],
  [1, 1, 2, 2, 3, 2, 3, 3, 2, 4],
  [1, 1, 2, 3, 3, 2, 3, 4, 2, 4],
  [1, 1, 2, 3, 3, 2, 3, 4, 2, 5],
  [1, 1, 2, 3, 4, 1, 2, 4, 3, 5],
  [1, 1, 2, 3, 4, 1, 3, 4, 3, 6],
  [1, 1, 2, 3, 4, 2, 3, 5, 3, 6],
  [1, 1, 2, 3, 4, 2, 4, 5, 3, 7],
  [1, 1, 2, 3, 4, 2, 4, 5, 3, 8],
  [1, 1, 2, 3, 4, 2, 4, 6, 3, 12],
  [1, 1, 2, 3, 5, 4, 5, 7, 4, 10],
  [1, 1, 2, 3, 5, 4, 6, 8, 4, 11],
  [1, 1, 2, 3, 5, 4, 6, 9, 4, 16],
];
const at = (id, variant = 0) => levels[id - 1].map((_, i) => puzzle(id, i, variant));
const options = (p, keep) => p.options.flatMap((v, i) => (keep(v) ? [i] : []));
const match = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const sole = (arr) => {
  assert.equal(arr.length, 1);
  return arr[0];
};
function deduce(p, line) {
  switch (p.kind) {
    case "lost":
      return sole(options(p, (k) => p.before.includes(k) && !line.includes(k)));
    case "mirror":
      return sole(options(p, (a) => match(a, line.slice().reverse())));
    case "shade":
      return sole(options(p, (a) => match(a, line)));
    case "scale": {
      const total = line.reduce((v, k) => v + p.weights[k], 0);
      return sole(options(p, (n) => n === total));
    }
    case "pattern":
      return sole(
        options(p, (val) => {
          const filled = line.map((x) => x || val);
          return seq(Math.floor(line.length / 2), (i) => i + 1).some((n) =>
            filled.every((v, j) => v === filled[j % n]),
          );
        }),
      );
    case "walk": {
      const used = new Set([p.start]);
      let x = p.start % p.n,
        y = Math.floor(p.start / p.n);
      for (const dir of line) {
        x += [0, 1, 0, -1][dir];
        y += [-1, 0, 1, 0][dir];
        assert.ok(x >= 0 && x < p.n && y >= 0 && y < p.n && !used.has(x + p.n * y));
        used.add(x + p.n * y);
      }
      return x + p.n * y;
    }
    default:
      throw Error(p.kind);
  }
}
test("Campaign has the planned climb, followed by a shorter breather before each major gate", () => {
  assert.deepEqual(
    levels.map((stops) => stops.length),
    widths.flat(),
  );
  assert.equal(levels.filter((x) => x.length > 1).length, 109);
  assert.equal(levels.flat().filter((x) => x.linked).length, 177);
  assert.deepEqual(
    widths.map((row) => row[9]),
    [2, 3, 4, 4, 4, 5, 5, 6, 6, 7, 8, 12, 10, 11, 16],
  );
  for (const stop of [6, 11, 21, 31, 41, 51, 61, 71, 81, 91, 101, 111, 121, 131, 141]) {
    assert.equal(at(stop).length, 1);
    assert.equal(at(stop)[0].rank, 1);
  }
  assert.equal(at(66)[0].answers.length, 3);
  assert.equal(at(96)[0].blanks.length, 4);
  assert.ok(at(106)[0].pair);
  assert.ok(
    at(116)[0].rows.some((r) => match([...r.bag].sort(), [...r.said].sort()) && !match(r.bag, r.said)),
  );
  assert.equal(new Set(at(120).map((p) => p.kind)).size, 12);
});

test("On the first journey, a fixed slot cannot solve three single-answer questions or both opening lessons", () => {
  let previous = -1,
    streak = 0;
  const openings = new Map();
  for (let id = 1; id <= levels.length; id++) {
    for (const p of at(id)) {
      // Multiple taps and rotating wires are different interactions. A
      // walk still counts as a choice, although its cells cannot be moved.
      if (p.answers?.length !== 1) {
        previous = -1;
        streak = 0;
        continue;
      }
      const k = p.answers[0];
      const here = `level ${id}, clue ${p.part + 1} (${p.kind})`;
      const lessons = openings.get(p.kind) || [];
      if (lessons.length < 2) {
        if (lessons.length) assert.notEqual(k, lessons[0], "repeated opening slot: " + here);
        lessons.push(k);
        openings.set(p.kind, lessons);
      }
      streak = k === previous ? streak + 1 : 1;
      assert.ok(streak < 3, "three identical slots ending at " + here);
      previous = k;
    }
  }
  assert.equal(openings.size, 12);
});

test("Thirty-seven pairs survive their middle step and end up in the matching receipt or witness list", () => {
  for (const v of [0, 1, 17, 71, 301, 931, 0xdeadbeef, 0xffffffff]) {
    let pairs = 0;
    for (let id = 1; id <= 150; id++) {
      const group = at(id, v);
      for (const [i, p] of group.entries()) {
        if (!p.save) continue;
        pairs++;
        const middle = group[i + 1],
          last = group[i + 2];
        assert.equal(middle.kept, p.find);
        assert.notEqual(p.find, middle.find);
        if (p.save === "alibi") {
          assert.deepEqual(last.want, [middle.find, p.find]);
        } else {
          assert.equal(last.link.key, p.find);
          assert.deepEqual(last.wanted, [middle.find]);
        }
      }
    }
    assert.equal(pairs, 37);
  }
});

test("The player's last stamp actually selects the evidence. Every false strip gives a distinct playable answer", () => {
  for (let trial = 0; trial < 128; trial++) {
    let linked = 0;
    for (let id = 1; id <= 150; id++) {
      const cases = at(id, trial);
      for (const [index, p] of cases.entries()) {
        const anchor = id + "." + index + " / " + trial;
        if (sendsMark(p)) {
          const future = cases.slice(index + 1, index + 3);
          assert.ok(
            future.some(
              (item) =>
                item.link &&
                (item.link.key === p.find || item.wanted?.includes(p.find) || item.want?.includes(p.find)),
            ),
            anchor,
          );
        }
        if (!p.link) continue;
        linked++;
        const { key, rows, bins } = p.link;
        const last = cases[index - 1].find,
          prior = cases[index - 2]?.find;
        assert.ok(typeof key === "number" || things[key], anchor);
        if (bins) {
          const ours = bins.filter((row) => row.mark === key);
          assert.equal(ours.length, 2, anchor);
          assert.ok(
            bins.every((b) => b.items.length <= 4 && b.items.every((x) => things[x])),
            anchor,
          );
          const extras = ours.map((b) => b.items.filter((v) => v !== p.wanted[0]));
          assert.equal(extras.flat().length, p.rank < 3 ? 1 : 2, anchor);
          if (p.rank >= 3)
            assert.ok(
              extras.every((row) => row.length === 1),
              anchor,
            );
          assert.equal(new Set(extras.flat()).size, p.rank === 4 ? 2 : 1, anchor);
          assert.equal(ours.flatMap((b) => b.items).length, p.link.bulk, anchor);
          assert.equal(
            bins.flatMap((b) => b.items).filter((x) => x === p.wanted[0]).length,
            p.link.all,
            anchor,
          );
          const expected = ours.flatMap((r) => r.items).filter((item) => item === p.wanted[0]).length;
          assert.ok(expected >= 2 && things[p.wanted[0]]);
          assert.notEqual(p.wanted[0], key);
          assert.equal(p.options[p.answers[0]], expected, anchor);
          assert.deepEqual(
            new Set(p.options),
            new Set([expected, p.link.bulk, p.link.all, p.link.one]),
            anchor,
          );
          assert.equal(new Set(p.options).size, 4);
          if (index > 1) {
            assert.ok(p.link.fromBoth, anchor);
            assert.equal(key, prior);
            assert.equal(p.wanted[0], last);
          } else assert.equal(key, last);
          for (const tr of langs) {
            const errors = options(p, (val) => val !== expected).map(
              (key) => promptFor({ p, s: move(p, initial(p), key) }, tr).note,
            );
            assert.equal(new Set(errors).size, 3, anchor);
          }
          continue;
        }
        assert.equal(key, last, anchor);
        if (p.kind === "alibi") {
          assert.ok(p.want.includes(last), anchor);
          if (typeof prior === "string" && p.want.length > 1) assert.ok(p.want.includes(prior));
          continue;
        }
        assert.equal(rows.length, 2);
        const line = sole(rows.filter((row) => row.mark === key)).line;
        const other = sole(rows.filter((row) => row.mark !== key)).line;
        if (p.twoLost || p.beam) {
          const solveRow = (row) =>
            p.twoLost
              ? options(p, (x) => p.before.includes(x) && !row.includes(x))
              : row.map((x) => sole(options(p, (v) => v === x)));
          const yes = solveRow(line),
            no = solveRow(other);
          assert.equal(yes.length, p.twoLost ? 2 : 3, anchor);
          assert.equal(no.length, yes.length, anchor);
          assert.deepEqual(yes, p.twoLost ? p.answers.slice().sort() : p.answers, anchor);
          assert.notEqual(yes[0], no[0], anchor);
          if (p.twoLost)
            assert.ok(
              no.every((i) => !yes.includes(i)),
              anchor,
            );
          assert.ok(canTap(p, initial(p), no[0]), anchor);
          let state = move(p, initial(p), no[0]);
          assert.equal(state.wrong, true, anchor);
          for (const [i, k] of yes.entries()) {
            assert.ok(canTap(p, state, k), anchor);
            state = move(p, state, k);
            assert.equal(state.solved, i === yes.length - 1, anchor);
          }
          continue;
        }
        const correct = deduce(p, line),
          falseRow = deduce(p, other);
        assert.equal(correct, p.answers[0], anchor);
        assert.notEqual(falseRow, correct, anchor);
        assert.ok(canTap(p, initial(p), falseRow), anchor);
        const missed = move(p, initial(p), falseRow);
        assert.equal(missed.wrong, true);
        assert.equal(move(p, missed, correct).solved, true);
      }
    }
    assert.equal(linked, 177);
  }
});

test("Stage 35 ties the two findings to the original order, then changes the solution on replays", () => {
  const [store, recipe, order] = at(35);
  assert.deepEqual([store.find, recipe.find, order.find], ["ice", "banana", 3]);
  assert.deepEqual([...order.options].sort(), [2, 3, 4, 5]);
  const attempts = seq(200, (i) => at(35, i + 1));
  assert.equal(new Set(attempts.map((a) => a[1].missing)).size, 3);
  assert.ok(new Set(attempts.map((a) => a[0].find)).size >= 8);
  assert.ok(new Set(attempts.map((a) => a[1].find)).size >= 4);
  assert.ok(new Set(attempts.map((a) => a[2].find)).size >= 3);
  assert.equal(new Set(attempts.map((a) => a[2].answers[0])).size, 4);
});

test("Every reachable legacy checkpoint keeps earned lights and stars but never plays old actions on new boards", () => {
  for (let count = 0; count <= 120; count++) {
    const marks = seq(count, (i) => (i % 3 ? "2" : "1")).join("");
    const id = count + 1,
      width = id === 120 ? 4 : [90, 100, 110].includes(id) ? 3 : id >= 20 && id % 10 === 0 ? 2 : 1;
    for (let step = 0; step < width; step++) {
      const old = { marks, step, helped: step > 0 };
      const upgraded = { marks: marks.replaceAll("2", "3"), step: 0, ceiling: 3 };
      assert.deepEqual(readBook(JSON.stringify(old), true), upgraded);
      if (count) assert.deepEqual(importTrail(JSON.stringify({ format: "BITI-LIGHTS-1", ...old })), upgraded);
    }
    assert.equal(readBook(JSON.stringify({ marks, step: width, helped: false }), true), null);
    if (count) {
      const now = { marks, step: 0, ceiling: 3 };
      assert.deepEqual(importTrail(exportTrail(now)), now);
    }
  }
  for (const part of seq(12, (i) => i)) {
    const final = { marks: "3".repeat(119), step: part, ceiling: part > 0 ? 1 : 3 };
    assert.deepEqual(importTrail(exportTrail(final)), final);
  }
});

test("Remixes draw without replacement, favor missing stars and cannot touch the frontier", () => {
  const make = (n) => ({ marks: "3".repeat(n), step: 0, ceiling: 3 });
  for (let i = 0; i < 10; i++) assert.equal(remix(make(i), [], null), null);
  for (let count = 10; count <= 150; count++) {
    const book = make(count);
    const missing = 1 + (count % 10);
    book.marks = book.marks.slice(0, missing - 1) + "1" + book.marks.slice(missing);
    assert.equal(remix(book, [], null, 0.99).id, missing);
    assert.equal(canRemix(book, count + 1), false);
    assert.throws(() => stageRun(book, count + 1, 4, true));
    let cards = [],
      previous = null;
    const ids = new Set();
    for (let k = 0; k < count; k++) {
      const { id, remaining } = remix(book, cards, previous, ((k * 29) % 100) / 100);
      assert.ok(!ids.has(id) && id <= count && id > 0);
      ids.add(id);
      cards = remaining;
      const r = stageRun(book, id, k + 5, true);
      previous = r.p;
      assert.deepEqual(resume(book, note(r)), r);
      assert.deepEqual(collect(book, id, levels[id - 1].length - 1, 1), book);
    }
    assert.equal(ids.size, count);
    assert.equal(cards.length, 0);
    const upgraded = collect(book, missing, levels[missing - 1].length - 1, 3);
    assert.deepEqual(upgraded, make(count));
  }
});

test("Memory explains the cost of another look and preserves progress after it", () => {
  const p = puzzle(66);
  const start = move(p, initial(p), "study");
  const [pt, en] = langs.map((tr) => promptFor({ p, s: start }, tr).note);
  assert.match(pt, /Rever.*dica/i);
  assert.match(en, /Peek.*hint/i);
  const first = move(p, start, target(p, start));
  const again = move(p, move(p, first, "look"), "study");
  assert.deepEqual(again.hits, first.hits);
  const finish = (s) => {
    for (let i = 0; i < p.answers.length && !s.solved; i++) s = move(p, s, target(p, s));
    assert.ok(s.solved);
    return gold(s);
  };
  assert.equal(finish(first), true);
  assert.equal(finish(again), false);
});

test("Help, study, recoveries and later acknowledgements all have two readable translations", () => {
  const check = (p, s) => {
    for (const tr of langs) {
      const msg = promptFor({ p, s }, tr);
      for (const item of Object.values(msg)) {
        assert.ok(
          typeof item === "string" && item.trim() && !/undefined|NaN|null|<|>/.test(item),
          p.id + " " + p.kind + " " + item,
        );
      }
    }
  };
  for (const variant of [0, 1, 79, 0xffffffff])
    for (let id = 1; id <= 150; id++)
      for (const p of at(id, variant)) {
        let s = initial(p);
        let taps = 0;
        while (!s.solved && taps++ < 30) {
          check(p, s);
          if (s.preview) s = move(p, s, "study");
          const hint = move(p, s, "hint");
          check(p, hint);
          check(p, move(p, hint, "hint"));
          if (p.kind !== "wire")
            for (let i = 0; i < span(p); i++)
              if (canTap(p, s, i) && i !== target(p, s)) check(p, move(p, s, i));
          s = move(p, s, target(p, s));
        }
        assert.ok(s.solved);
        check(p, s);
      }
});

test("Four stamp effects are short, distinct, bounded and silent on both edges", () => {
  const shapes = seq(4, (i) => nightCue("stamp", i));
  for (const [id, channels] of shapes.entries()) {
    for (const channel of channels) {
      assert.equal(channel.length, 10080);
      assert.ok(channel[0] === 0 && channel.at(-1) === 0);
      assert.ok(channel.every((x) => Math.abs(x) < 0.58 && Number.isFinite(x)));
    }
    if (id > 0) assert.notDeepEqual(channels, shapes[id - 1]);
  }
});
