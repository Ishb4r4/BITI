import test from "node:test";
import assert from "node:assert/strict";
import { levels, puzzle, move, target, initial, postcardDeck, stampCard, award } from "../src/trail.mjs";
import {
  trailKey,
  previousTrailKey,
  tripKey,
  legacyKeys,
  exportTrail,
  importTrail,
  readBook,
} from "../src/fieldbook.mjs";

test("First twenty stops ramp up by observation, with a breather for each new tool", () => {
  const counts = levels.slice(0, 21).map((level, k) =>
    level.reduce((n, _, j) => {
      const p = puzzle(k + 1, j);
      let s = initial(p);
      while (!s.solved) {
        s = move(p, s, target(p, s));
        assert.ok(++n < 20);
      }
      return n;
    }, 0),
  );
  assert.equal(
    counts.slice(0, 20).reduce((a, b) => a + b),
    41,
  );
  assert.equal(counts.filter((k) => k >= 3).length, 6);
  assert.deepEqual(
    [1, 2, 6, 11, 21].map((k) => counts[k - 1]),
    [1, 1, 1, 1, 1],
  );
  assert.equal(counts[19], 6);
  const changed = new Set();
  for (const id of [3, 4, 5, 8, 9, 10, 15, 18, 20]) {
    const p = puzzle(
      id,
      levels[id - 1].findIndex((clue) => clue.kind === "bag"),
    );
    const { bag, said } = p.rows[p.answers[0]];
    const slots = bag.flatMap((v, i) => (v !== said[i] ? [i] : []));
    assert.equal(slots.length, p.swap ? 2 : 1);
    slots.forEach((i) => changed.add(i));
    if (p.swap) assert.deepEqual(bag.toSorted(), said.toSorted());
    if ([9, 10, 18, 20].includes(id)) {
      for (const row of p.rows) assert.deepEqual(row.said.toSorted(), said.toSorted());
      assert.equal(new Set(p.rows.map((row) => row.said.join(" "))).size, 3);
    }
  }
  assert.equal(changed.size, 3);
});

test("Any two missing objects in either order, but three lighthouse beams only in order", () => {
  for (let seed = 0; seed < 512; seed++) {
    const p = puzzle(10, 1, seed);
    const gone = p.before.filter((item) => !p.after.includes(item));
    assert.equal(gone.length, 2);
    assert.deepEqual(p.answers.map((i) => p.options[i]).toSorted(), gone.toSorted());
    for (const [a, b] of [p.answers, p.answers.toReversed()]) {
      const half = move(p, initial(p), a);
      assert.ok(!half.solved);
      assert.deepEqual(move(p, half, a), half);
      const result = move(p, half, b);
      assert.ok(result.solved);
      assert.equal(award(result), 3);
    }
    const beam = puzzle(16, 0, seed),
      [a, b, c] = beam.answers;
    assert.equal(beam.beam, true);
    assert.deepEqual(
      [a, b, c].map((i) => beam.options[i]),
      beam.wanted,
    );
    const err = move(beam, initial(beam), b);
    assert.ok(!err.solved && err.hits.length === 0);
    const recovered = [a, b, c].reduce((s, key) => move(beam, s, key), err);
    assert.ok(recovered.solved && award(recovered) < 3);
  }
});

test("No single silhouette or frequency shortcut in any paired shadow puzzle", () => {
  let trials = 0;
  for (const [i, level] of levels.entries())
    for (const [part, { kind, rank }] of level.entries()) {
      if (kind !== "shade" || rank !== 3) continue;
      for (let variant = 0; variant < 512; variant++) {
        const { options, wanted } = puzzle(i + 1, part, variant);
        assert.equal(new Set(options.map((a) => a.join("/"))).size, 4);
        assert.equal(options.filter((row) => row.every((v, k) => v === wanted[k])).length, 1);
        for (const axis of [0, 1]) {
          const column = options.map((row) => row[axis]);
          assert.equal(new Set(column).size, 2);
          assert.ok(column.every((x) => column.filter((v) => x === v).length === 2));
        }
        trials++;
      }
    }
  assert.ok(trials >= 10240);
});

test("Three different postcards, exactly one shared sticker, two shared per pair", () => {
  for (const round of [-1, 0.2, 3, NaN, "1"]) assert.throws(() => postcardDeck(0, round), RangeError);
  for (let seed = 0; seed < 4096; seed++) {
    const winners = new Set();
    for (let round = 0; round < 3; round++) {
      const g = postcardDeck(seed, round);
      const windows = g.windows;
      const winnersHere = windows[0].filter((x) => windows.every((row) => row.includes(x)));
      assert.equal(winnersHere.length, 1);
      winners.add(winnersHere[0]);
      for (const [j, row] of windows.entries()) {
        assert.equal(row.length, round + 3);
        assert.equal(new Set(row).size, row.length);
        assert.equal(row.filter((x) => windows[(j + 1) % 3].includes(x)).length, 2);
      }
      const all = windows.flat();
      for (const [i, item] of all.entries()) {
        const after = stampCard(g, i);
        assert.equal(!!after.solved, item === winnersHere[0]);
        assert.equal(stampCard(after, i), after);
        if (!after.solved) {
          assert.equal(after.wrong[0], item);
          assert.equal(stampCard(after, all.indexOf(winnersHere[0])).solved, winnersHere[0]);
        }
      }
      for (const x of [-1, all.length, 0.5, NaN, "0"]) assert.equal(stampCard(g, x), g);
      assert.ok(!g.solved && !g.wrong.length);
    }
    assert.equal(winners.size, 3);
  }
});

test("An older notebook can be read as an archive only, even when the campaign keys are mixed", () => {
  assert.ok(!legacyKeys.includes(trailKey));
  assert.notEqual(tripKey, "biti.lights.session.3");
  const b = { marks: "323", step: 0, ceiling: 3 },
    now = exportTrail(b),
    old = exportTrail(b, true);
  assert.deepEqual(readBook(now), b);
  assert.deepEqual(readBook(old, previousTrailKey), b);
  assert.equal(readBook(now, previousTrailKey), null);
  assert.deepEqual(importTrail(now, true), b);
  for (const raw of [
    old,
    ...[1, 2].map((n) =>
      JSON.stringify({ format: "BITI-LIGHTS-" + n, marks: "212", step: 0, helped: false }),
    ),
  ]) {
    assert.equal(readBook(raw), null);
    assert.equal(importTrail(raw, true), null);
    assert.ok(importTrail(raw));
  }
});
