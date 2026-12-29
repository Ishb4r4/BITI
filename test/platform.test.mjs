import assert from "node:assert/strict";
import test from "node:test";
import {
  deal,
  different,
  guilty,
  freshRide,
  inspectRide,
  point,
  forward,
  showPair,
  readRide,
  serializeRide,
  readBest,
  bestOf,
  sizes,
  things,
  stops,
} from "../src/platform.mjs";
test("A complete five-stop ride starts with Rita, has one visible substitution and uses all nine animals", () => {
  const first = deal();
  assert.deepEqual(
    first[0].map(({ id, said, bag }) => [id, ...said, ...bag]),
    [
      [0, "apple", "cake"],
      [1, "fish", "fish"],
      [2, "ice", "ice"],
    ],
  );
  assert.equal(new Set(first.flat().map((p) => p.id)).size, 9);
  assert.equal(new Set(first.map((b) => b[guilty(b)].id)).size, stops);
  assert.deepEqual(
    first.map((b) => b[0].said.length),
    [1, 1, 2, 2, 3],
  );
});
test("50,000 boards can be solved using only the visible items, with no ambiguous case", () => {
  const total = [0, 0, 0];
  for (let seed = 0; seed < 10000; seed++) {
    const boards = deal(seed);
    assert.equal(boards.length, 5);
    const spots = [];
    for (const [i, b] of boards.entries()) {
      const liars = b.map(({ id, said, bag }) => {
        assert.ok(id >= 0 && id < 9);
        assert.equal(said.length, sizes[i]);
        assert.equal(bag.length, said.length);
        assert.ok([...said, ...bag].every((x) => Object.hasOwn(things, x)));
        assert.equal(new Set(said).size, said.length);
        assert.equal(new Set(bag).size, bag.length);
        const wrong = bag.filter((x) => !said.includes(x)).length;
        assert.equal(wrong, bag.filter((x, j) => x !== said[j]).length);
        assert.ok(wrong <= 1);
        return wrong;
      });
      assert.equal(
        liars.reduce((a, b) => a + b),
        1,
      );
      assert.equal(guilty(b), liars.indexOf(1));
      assert.equal(new Set(b.map((p) => p.id)).size, 3);
      assert.equal(new Set(b.flatMap((p) => p.said)).size, sizes[i] * 3);
      spots.push(guilty(b));
      total[guilty(b)]++;
    }
    assert.ok(!/(.)\1\1/.test(spots.join("")));
  }
  assert.ok(total.every((n) => n > 15800 && n < 17500));
});
test("Every path through a trip can be resumed, including 3,125 patterns of right and wrong answers", () => {
  let ends = 0;
  function check(run, hits = 0) {
    assert.deepEqual(readRide(serializeRide(run)), run);
    const { board, solved, tried, done, first } = inspectRide(run);
    assert.equal(first, hits);
    assert.equal(run.elapsed, run.attempts.flat().length * 1000);
    for (const v of [-1, null, undefined, true, "1", 0.5, 3, NaN, ...tried]) assert.equal(point(run, v), run);
    if (solved) {
      for (const k of [0, 1, 2]) assert.equal(point(run, k), run);
      if (done) {
        ends++;
        assert.equal(forward(run), run);
        assert.equal(bestOf(run, 0), hits === stops ? 5000 : 0);
        assert.equal(bestOf(run, 3100), 3100);
        return;
      }
      return check(forward(run), hits);
    }
    assert.equal(forward(run), run);
    for (const [k, p] of board.entries())
      if (!tried.includes(k)) check(point(run, k, 1000), hits + Number(!tried.length && different(p) >= 0));
  }
  check(freshRide());
  assert.equal(ends, 3125);
});
test("A corrupt local save never injects content, skips an unsolved stop or stores an invalid time", () => {
  const base = { seed: 0, attempts: [[]], elapsed: 0 };
  for (const v of [null, 12, NaN, {}, "bad", "x".repeat(421)]) assert.equal(readRide(v), null);
  for (const obj of [
    { seed: -1 },
    { seed: 4294967296 },
    { seed: "0" },
    { elapsed: -1 },
    { elapsed: "30" },
    { elapsed: 86400001 },
    { attempts: [] },
    { attempts: [[], []] },
    { attempts: [[0, 1]] },
    { attempts: [[1, 1]] },
    { attempts: [[1.1]] },
    { attempts: [[4]] },
    { attempts: [[{}]] },
    { attempts: [1] },
    { attempts: [[1], [2]] },
    { attempts: new Array(6).fill([]) },
  ]) {
    assert.equal(readRide(JSON.stringify({ ...base, ...obj })), null);
  }
  assert.deepEqual(readRide(JSON.stringify({ ...base, prompt: "bad", boards: [{}] })), freshRide());
  for (const n of [-10, -1, Infinity, NaN, "3", 0xffffffff + 1]) assert.throws(() => deal(n));
  for (const n of ["1e3", "99.9", "0123", "-1", "0", "86400001", "NaN", "", null, 100])
    assert.equal(readBest(n), 0);
  assert.equal(readBest("10200"), 10200);
});

test("A hint crosses off only an honest witness and persists without affecting retries or records", () => {
  for (let seed = 0; seed < 111; seed++) {
    let ride = freshRide(seed);
    for (let i = 0; i < 5; i++) {
      const { answer } = inspectRide(ride);
      const shown = showPair(ride),
        { helped } = inspectRide(shown);
      assert.notEqual(helped, answer);
      assert.ok([0, 1, 2].includes(helped));
      assert.equal(point(shown, helped), shown);
      assert.equal(showPair(shown), shown);
      assert.deepEqual(readRide(serializeRide(shown)), shown);
      const missed = point(ride, (answer + 1) % 3);
      assert.equal(showPair(missed), missed);
      const solved = point(shown, answer, 1000);
      assert.equal(showPair(solved), solved);
      assert.equal(inspectRide(solved).first, i + 1);
      assert.deepEqual(readRide(serializeRide(solved)), solved);
      ride = forward(solved);
    }
    assert.equal(inspectRide(ride).done, true);
    assert.equal(bestOf(ride, 0), 0);
    assert.equal(bestOf(ride, 13000), 13000);
  }
  const raw = { seed: 0, attempts: [[]], elapsed: 0 };
  for (const hints of [false, [], {}, [0], null, [1, 2], ["1"], ["-1"], [2], [4], [null]])
    assert.equal(readRide(JSON.stringify({ ...raw, hints })), null);
  assert.equal(readRide(JSON.stringify({ ...raw, attempts: [[1]], hints: [1] })), null);
});
test("Only an unaided perfect trip can improve a record, rounded to the time displayed", () => {
  let ride = freshRide(185);
  for (let i = 0; i < 5; i++) {
    assert.equal(bestOf(ride, 0), 0);
    ride = forward(point(ride, inspectRide(ride).answer, 1006));
  }
  assert.equal(bestOf(ride, 0), 5000);
  assert.equal(bestOf(ride, 5000), 5000);
  assert.equal(bestOf(ride, 1200), 1200);
  assert.equal(bestOf(ride, 5100), 5000);
  assert.equal(bestOf({ ...ride, elapsed: 1 }, 0), 100);
  assert.equal(bestOf({ ...ride, elapsed: 0 }, 0), 0);
});
