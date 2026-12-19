import test from "node:test";
import assert from "node:assert/strict";
import { testimony, writeMystery, readMystery } from "../src/whodunit.mjs";
import { solution } from "../src/night-cases.mjs";

// Enumerate possible verdicts independently of the generator and in-game solver.
function parties(cast) {
  const options = [];
  for (let mask = 1; mask < 1 << cast.length; mask++) {
    const ids = cast.filter((_, i) => mask & (1 << i));
    if (ids.length <= 2) options.push(ids);
  }
  return options;
}

function checkWitnesses(c, suspects, liars, options) {
  const viable = [];
  for (const party of options) {
    if (party.length !== c.count) continue;
    const wrong = [];
    for (const [speaker, group, number] of c.claims) {
      let actual = 0;
      for (const x of party) if (group.includes(x)) actual++;
      if (actual !== number) wrong.push(speaker);
    }
    if (wrong.length <= c.lies) viable.push([party, wrong]);
  }
  assert.deepEqual(viable, [[suspects, liars]]);
  const verdict = solution(c);
  assert.deepEqual(verdict.ids, suspects);
  assert.deepEqual(verdict.wrong.map((i) => c.cast[i]), liars);
}

function checkBalance(c) {
  const mentions = new Map(c.cast.map((id) => [id, 0]));
  const subjects = new Set();
  let singles = 0;
  let positives = 0;
  assert.deepEqual(c.claims.map(([speaker]) => speaker), c.cast);
  for (const [speaker, group, report] of c.claims) {
    assert.ok([0, 1].includes(report));
    assert.ok([1, 2].includes(group.length));
    assert.ok(!group.includes(speaker));
    assert.deepEqual(group, c.cast.filter((id) => group.includes(id)));
    for (const id of group) mentions.set(id, mentions.get(id) + 1);
    subjects.add(group.join(","));
    singles += Number(group.length === 1);
    positives += report;
  }
  assert.equal(subjects.size, c.cast.length);
  for (const n of mentions.values()) assert.ok(n === 1 || n === 2);
  for (const n of [positives, singles]) assert.ok(n >= 2 && n <= c.cast.length - 2);
}

for (const cast of [[0, 1, 2, 3, 4, 5], [8, 3, 2, 5, 1, 7], [7, 0, 2, 8, 1]]) {
  test("Each role assignment has four distinct, fair mysteries for cast " + cast, () => {
    Object.freeze(cast);
    const options = parties(cast).map(Object.freeze);
    const links = new Set();
    for (const suspects of options) {
      for (const liars of options) {
        const variants = [];
        for (let i = 0; i < 4; i++) {
          const c = testimony(cast, suspects, liars, i);
          assert.equal(c.kind, "talk");
          assert.equal(c.prompt, i);
          assert.equal(c.count, suspects.length);
          assert.equal(c.lies, liars.length);
          assert.deepEqual(c.cast, cast);
          assert.deepEqual(c, testimony(cast, suspects.slice().reverse(), liars.slice().reverse(), i));
          checkBalance(c);
          checkWitnesses(c, suspects, liars, options);
          const speeches = c.claims.map((row) => JSON.stringify(row));
          for (const previous of variants) {
            const changes = speeches.filter((speech, j) => speech !== previous[j]);
            assert.ok(changes.length >= (cast.length === 6 ? 4 : 2));
          }
          variants.push(speeches);
          const link = writeMystery(c);
          assert.match(link, /^ink-[a-z0-9]+$/);
          assert.equal(link.length, cast.length === 6 ? 18 : 16);
          assert.deepEqual(readMystery(link), c);
          links.add(link);
        }
      }
    }
    assert.equal(links.size, cast.length === 6 ? 1764 : 900);
  });
}

const seats = [0, 1, 2, 3, 4, 5];
const example = {
  kind: "talk", cast: seats, count: 1, lies: 1, prompt: 0,
  claims: [[0, [3, 5], 1], [1, [5], 0], [2, [0, 4], 1], [3, [1, 2], 0], [4, [0], 1], [5, [4], 0]],
};

test("Old links replay the testimony itself and no private fields", () => {
  const link = "ink-0012345r8fi18d";
  assert.deepEqual(readMystery(link), example);
  assert.equal(writeMystery({ ...example, privateNotes: "spoiler", culprits: [0], liars: [0] }), link);
  assert.deepEqual(testimony(seats, [0], [0]), example);
  const c = readMystery(link);
  c.claims[0][1].push(8);
  c.cast.pop();
  assert.deepEqual(readMystery(link), example);
});

test("Editing any single digit invalidates an invitation", () => {
  for (const link of ["ink-0012345r8fi18d", "ink-07145056e9bh", "ink-f814672i93em5l"]) {
    assert.ok(readMystery(link));
    for (let i = 4; i < link.length; i++) {
      for (const ch of "0123456789abcdefghijklmnopqrstuv") {
        if (ch !== link[i]) assert.equal(readMystery(link.slice(0, i) + ch + link.slice(i + 1)), null);
      }
    }
  }
});

test("Malformed, ambiguous and impossible invitations fail even with a correct check digit", () => {
  for (const bad of [
    null, [], 17, {}, "", "ink-", "#ink-0012345r8fi18d", "ink-0012345r8fi18d\n", "ink-" + "a".repeat(200),
    "ink-0012335r8fi18g", // Duplicate speaker.
    "ink-001234kkkkk8", // Group outside the five-person cast.
    "ink-00123450246800", // Everyone names the next passenger as innocent. Six solutions.
    "ink-0012345135791g", // Everyone accuses the next. No single-liar verdict.
    "ink-4012345000001k", // One two-lie verdict, but four rival one-lie verdicts.
  ]) assert.equal(readMystery(bad), null);
});

test("Reject invalid roles and claims instead of silently replacing them", () => {
  for (const badCast of [[], [0, 1, 2, 3], [0, 1, 2, 3, 4, 5, 6], [0, 1, 2, 3, 3], [0, 1, 2, 3, 9]]) {
    assert.throws(() => testimony(badCast, [0], [1]));
  }
  for (const bad of [[], null, [9], [0, 8], [0, 0], [0, 1, 2], ["1"], [0.3], [-1], new Array(1)]) {
    assert.throws(() => testimony(seats, bad, [1]));
    assert.throws(() => testimony(seats, [0], bad));
  }
  for (const variant of [-1, 0.5, 4, "1"]) assert.throws(() => testimony(seats, [0], [0], variant));
  for (const invalid of [
    { kind: "photo" }, { count: 0 }, { lies: 3 }, { prompt: 4 }, { cast: [0, 1, 2, 3, 4, 4] },
    { claims: [] }, { claims: seats.map((id) => [id, [(id + 1) % 6], 0]) },
  ]) assert.throws(() => writeMystery({ ...example, ...invalid }));
  for (const row of [null, [0, [0], 1], [0, [8], 1], [0, [1, 1], 1], [0, [2], 2], [1, [3], 0]]) {
    assert.throws(() => writeMystery({ ...example, claims: [row, ...example.claims.slice(1)] }));
  }
});
