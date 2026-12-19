import { test } from "node:test";
import assert from "node:assert/strict";
import { ticketBook } from "../src/night-tickets.mjs";

// Independent score sheet. At each stop the three groups of seats
// sing A, B and C respectively. All expected answers start here.
const sheet = [
  "037 245 168",
  "236 478 015",
  "127 358 046",
  "028 567 134",
  "056 124 378",
  "018 267 345",
  "136 258 047",
  "468 023 157",
  "045 167 238",
  "012 347 568",
  "246 135 078",
].map((line) => line.split(" "));

function score(ids, size) {
  return sheet.slice(0, size).map((line) =>
    line
      .map((group, i) => "ABC"[i].repeat(ids.filter((seat) => group.includes(String(seat))).length))
      .join(""),
  );
}

const book = ticketBook();
const passengers = [];
const duets = [];
for (let a = 0; a < 9; a++) {
  passengers.push([a]);
  for (let b = a + 1; b < 9; b++) duets.push([a, b]);
}

function minimumDistance(roster, size) {
  const tapes = roster.map((ids) => score(ids, size));
  let distance = size;
  for (let i = 0; i < tapes.length; i++)
    for (const other of tapes.slice(i + 1))
      distance = Math.min(distance, other.filter((v, k) => v !== tapes[i][k]).length);
  return distance;
}

test("Tickets • exact shortest prefixes and every comparison, including unisons", () => {
  assert.deepEqual(book.seats, passengers.flat());
  assert.deepEqual(book.solo, passengers.map((ids) => score(ids, 11)));
  for (const stop of sheet) assert.equal([...stop.join("")].sort().join(""), "012345678");
  const lengths = Array.from({ length: 11 }, (_, i) => i + 1);
  for (const roster of [passengers, duets]) {
    const count = roster[0].length;
    const distances = lengths.map((n) => minimumDistance(roster, n));
    assert.deepEqual(
      distances,
      count === 1 ? [0, 1, 2, 3, 3, 4, 5, 6, 6, 7, 8] : [0, 0, 1, 2, 2, 2, 3, 4, 5, 6, 7],
    );
    for (const lies of [1, 2, 3])
      assert.equal(book.span(count, lies), distances.findIndex((d) => d > 2 * lies) + 1);
    for (const ids of roster) {
      assert.deepEqual(book.notes(ids), score(ids, count === 1 ? 7 : 9));
      for (const size of lengths) {
        const tape = score(ids, size);
        assert.deepEqual(book.notes(ids.slice().reverse(), size), tape);
        const comparisons = book.solve(tape);
        assert.deepEqual(comparisons.map((entry) => entry.ids), roster);
        for (const entry of comparisons) {
          const other = score(entry.ids, size);
          assert.deepEqual(entry.wrong, tape.flatMap((v, k) => (other[k] === v ? [] : [k])));
        }
      }
    }
  }
});

// Exhaustive independent enumeration. Mutate and restore a single tape
// to keep memory bounded while trying the 794,016 longest pair cases.
function visit(roster, size, budget) {
  const count = roster[0].length;
  const scale = count === 1 ? ["A", "B", "C"] : ["AA", "AB", "AC", "BB", "BC", "CC"];
  let seen = 0;
  const links = new Set();
  for (const ids of roster) {
    const tape = score(ids, size);
    const altered = [];
    function walk(start) {
      const candidates = book.solve(tape);
      if (candidates.length !== roster.length) assert.fail("Incomplete list");
      let wins = 0;
      for (const { ids: answer, wrong } of candidates) {
        if (wrong.length > budget) continue;
        wins++;
        if (
          answer[0] !== ids[0] ||
          answer[1] !== ids[1] ||
          wrong.length !== altered.length ||
          wrong.some((k, j) => k !== altered[j])
        )
          assert.fail(JSON.stringify({ tape, ids, altered, answer, wrong }));
      }
      if (wins !== 1) assert.fail("Expected exactly one answer for " + tape.join(" "));
      seen++;
      if (budget === 2 && altered.length) {
        const changes = Object.fromEntries(altered.map((k) => [k, tape[k]]));
        const hash = book.invite(ids, changes);
        assert.match(hash, /^trap-[12]-[a-f]+-[0-9a-u]$/);
        assert.equal(hash, book.invite(ids.slice().reverse(), changes));
        assert.deepEqual(book.read(hash), { tape, count, lies: altered.length });
        links.add(hash);
      }
      if (altered.length === budget) return;
      for (let i = start; i < size; i++) {
        const original = tape[i];
        altered.push(i);
        for (const note of scale) {
          if (note === original) continue;
          tape[i] = note;
          walk(i + 1);
        }
        altered.pop();
        tape[i] = original;
      }
    }
    walk(0);
  }
  if (budget === 2) assert.equal(links.size, seen - roster.length);
  return seen;
}

for (const [roster, size, lies, expected] of [
  [passengers, 4, 1, 81],
  [passengers, 7, 2, 891],
  [passengers, 10, 3, 10449],
  [duets, 7, 1, 1296],
  [duets, 9, 2, 34056],
  [duets, 11, 3, 794016],
]) {
  test("Tickets • " + expected + " cases of " + size + " stops with up to " + lies + " lies", () => {
    assert.equal(visit(roster, size, lies), expected);
  });
}

test("Tickets • damaged invitations, unsupported counts and incorrect declarations", () => {
  const first = "trap-2-bacaaac-e";
  const second = "trap-2-adccbaceb-8";
  assert.equal(book.invite([0], { 0: "B", 1: "A" }), first);
  assert.equal(book.invite([0, 1], { 0: "AA", 1: "BB" }), second);
  assert.deepEqual(book.read("trap-1-bccaaac-e"), { count: 1, lies: 1, tape: [..."BCCAAAC"] });
  for (const bad of [
    undefined,
    null,
    0,
    123n,
    {},
    [],
    Symbol("trap"),
    "#" + first,
    first + "\n",
    first.repeat(1000),
    "trap-1-accaaac-a", // Correct check digit, but all testimony is truthful.
    "trap-2-bccaaac-o", // Correct check digit, but just one lie.
    "trap-2-aaaaaaaaa-d", // Correct check digit, but no such pair.
  ])
    assert.equal(book.read(bad), null);
  for (const hash of [first, second])
    for (let i = 0; i < hash.length; i++)
      for (const c of "0123456789abcdefghijklmnopqrstuvwxyz-")
        if (hash[i] !== c) assert.equal(book.read(hash.slice(0, i) + c + hash.slice(i + 1)), null);
});

test("Tickets • reject impossible selections, mixed chords and fake edits", () => {
  for (const bad of [null, [], [null], [1, 1], ["1"], [-1], [9], [1.5], [1, 2, 3], new Array(1)])
    assert.throws(() => book.notes(bad));
  for (const n of [0, 12, "4", 2.5]) assert.throws(() => book.notes([1], n));
  for (const n of [0, 4, "1", 2.5]) {
    assert.throws(() => book.span(1, n));
    assert.throws(() => book.span(n, 1));
  }
  assert.throws(() => book.span(3, 2));
  for (const bad of [null, [], ["AB", "B"], ["X"], ["BA"], ["a"], new Array(4), Array(12).fill("A")])
    assert.throws(() => book.solve(bad));
  for (const changes of [
    {},
    null,
    ["B"],
    { 0: "A" },
    { 0: "CC" },
    { 0: "B", 1: "C" },
    { 0: "B", 1: "B", 2: "A" },
    { 7: "C" },
    { "-1": "B" },
    { "00": "B" },
    { x: "B" },
  ])
    assert.throws(() => book.invite([0], changes));
  for (const changes of [{ 0: "BA" }, { 0: "AC" }, { 0: "A" }, { 9: "BB" }])
    assert.throws(() => book.invite([0, 1], changes));
});

test("Tickets • UTC schedule covers all passengers and pairs even across leap day", () => {
  const seen = new Map();
  const other = ticketBook();
  for (let n = 0; n < 144; n++) {
    const date = Number(new Date(Date.UTC(2028, 1, 1 + n)).toISOString().slice(0, 10).replaceAll("-", ""));
    const daily = book.daily(date);
    assert.deepEqual(daily, other.daily(date));
    const { tape, count, lies } = daily;
    assert.ok([1, 2].includes(lies));
    assert.equal(tape.length, count === 1 ? 7 : 9);
    const possible = (count === 1 ? passengers : duets).filter((ids) => {
      const actual = score(ids, tape.length);
      return actual.filter((v, i) => v !== tape[i]).length <= 2;
    });
    assert.equal(possible.length, 1);
    assert.equal(score(possible[0], tape.length).filter((v, i) => v !== tape[i]).length, lies);
    const mode = count + "-" + lies;
    if (!seen.has(mode)) seen.set(mode, new Set());
    seen.get(mode).add(possible[0].join(""));
    tape.fill("?");
    assert.deepEqual(book.daily(date), other.daily(date));
  }
  assert.deepEqual([...seen.values()].map((s) => s.size).sort((a, b) => a - b), [9, 9, 36, 36]);
  for (const n of [20250229, 19000229, 20261301, 20261200, NaN, "20261219"]) assert.throws(() => book.daily(n));
  const clean = score([1, 2], 9);
  book.solve(clean)[0].ids.fill(-1);
  book.notes([1, 2]).fill("?");
  assert.deepEqual(book.solve(clean)[0].ids, [0, 1]);
  assert.deepEqual(book.notes([1, 2]), clean);
});
