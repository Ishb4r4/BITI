import test from "node:test";
import assert from "node:assert/strict";
import {
  levels,
  total,
  perWorld,
  puzzle,
  move,
  initial,
  target,
  actFor,
  settingOf,
  award,
  canTap,
  span,
} from "../src/trail.mjs";
import {
  empty,
  exportTrail,
  importTrail,
  readBook,
  stageRun,
  secondClue,
  priorTrailKey,
  nextStop,
  afterHelp,
  tripNote,
  openTrip,
  scoreOf,
  collect,
  input,
  note,
  resume,
  mergeBook,
  starCount,
  missingStar,
} from "../src/fieldbook.mjs";
import { countSteps, stepsApart } from "../src/afterparty.mjs";
import { outtakes } from "../src/outtakes.mjs";
import { things } from "../src/platform.mjs";
import { places, colors } from "../src/lanterns.mjs";
import { nightBar } from "../web/night-audio.js";
import { landmark, vignette } from "../web/miniatures.js";

function solved(run) {
  if (run.s.preview) run = input(run, "study");
  for (let i = 0; i < 40 && !run.s.solved; i++) run = input(run, target(run.p, run.s));
  assert.ok(run.s.solved);
  return run;
}
const bookAt = (id, n = 3) => ({ ...empty(), marks: String(n).repeat(id - 1) });
test("A scene keeps its return ticket through a reload and never discards the main investigation", () => {
  const b = bookAt(66);
  let main = stageRun(b);
  main = input(input(main, "study"), main.p.answers[0]);
  let trip = { ...stageRun(b, 35, 1207), reel: true };
  const combined = tripNote(trip, main);
  assert.deepEqual(openTrip(b, combined), { run: trip, paused: main });
  assert.deepEqual(openTrip(b, tripNote(trip)), { run: trip, paused: null });
  const first = solved(input(trip, "hint"));
  trip = secondClue(first);
  assert.deepEqual(openTrip(b, tripNote(first, main)), { run: trip, paused: main });
  assert.equal(trip.ceiling, 2);
  const last = solved(secondClue(solved(trip)));
  assert.equal(tripNote(last, main), note(main));
  assert.equal(tripNote(last), "");
  assert.equal(openTrip(b, JSON.stringify([note(main), "broken"])).run.p.id, 66);
  for (const data of ["[", "[]", "[false,false]", "[1,2,3]", "[".repeat(2500)])
    assert.deepEqual(openTrip(b, data), { run: null, paused: null });
  for (const fake of [
    { reel: 1 },
    { reel: true, bonus: true },
    { reel: true, id: 65, part: 0, ceiling: 3, log: [] },
  ])
    assert.equal(resume(b, JSON.stringify({ ...JSON.parse(note(trip)), ...fake })), null);
});
test("Any replay survives a reload between correct feedback and Next, including all 15 handoffs on 150", () => {
  const full = bookAt(total + 1);
  const interrupted = bookAt(66);
  const pause = input(stageRun(interrupted), "study");
  let boundaries = 0;
  for (let id = 1; id <= total; id++) {
    for (const bonus of [false, true]) {
      let turn = stageRun(full, id, 21893, bonus);
      for (const [i] of levels[id - 1].entries()) {
        if (!i) {
          if (turn.s.preview) turn = input(turn, "study");
          turn = input(turn, "hint");
        }
        const done = solved(turn);
        const record = tripNote(done);
        if (i === levels[id - 1].length - 1) {
          assert.equal(record, "");
          if (id < 66) assert.equal(tripNote(done, pause), note(pause));
          break;
        }
        const next = secondClue(done);
        assert.equal(next.ceiling, 2);
        assert.deepEqual(
          openTrip(full, record),
          { run: next, paused: null },
          "after level " + id + " part " + i,
        );
        if (id < 66)
          assert.deepEqual(openTrip(interrupted, tripNote(done, pause)), { run: next, paused: pause });
        turn = next;
        boundaries++;
      }
    }
  }
  assert.equal(boundaries, 2 * (450 - 150));
});
test("Every hint advertises the real score without changing the puzzle, including later clues", () => {
  for (let id = 1; id <= total; id++) {
    for (let part = 0; part < levels[id - 1].length; part++) {
      for (const cap of part ? [1, 2, 3] : [3]) {
        let run = stageRun({ ...bookAt(id), step: part, ceiling: cap });
        if (run.s.preview) run = input(run, "study");
        for (const key of run.p.kind === "echo" && run.p.rank >= 3 ? ["look", "hint"] : ["hint"]) {
          const before = note(run);
          const offer = afterHelp(run, key);
          assert.equal(offer, Math.min(2, cap));
          assert.equal(note(run), before);
          assert.equal(scoreOf(solved(input(run, key))), offer);
        }
        const hinted = input(run, "hint");
        assert.equal(afterHelp(hinted, "hint"), 1);
        assert.equal(scoreOf(solved(input(hinted, "hint"))), 1);
      }
    }
  }
});
test("Each map adds a clean teaching step and more decisions, with room to breathe before the gate", () => {
  let prior = 0,
    effort = 0,
    links = 0;
  const seen = new Set();
  assert.equal(total, 150);
  assert.equal(places.length, 15);
  assert.equal(places.length, colors.length);
  for (let j = 0; j < 15; j++) {
    const first = perWorld * j;
    const group = levels.slice(first, first + perWorld);
    const entry = group[0][0];
    assert.equal(group[0].length, 1);
    assert.ok(!entry.linked && entry.rank === 1 && !seen.has(entry.kind));
    const steps = group.flat();
    const ranks = steps.reduce((a, p) => a + p.rank, 0);
    const linked = steps.filter((p) => p.linked).length;
    assert.ok(steps.length >= prior && ranks > effort && linked >= links);
    assert.ok(group[8].length < group[7].length || j === 0);
    assert.ok(group[9].length > group[8].length);
    const before = seen.size;
    for (const p of steps) seen.add(p.kind);
    assert.equal(seen.size - before, j === 0 ? 2 : 1);
    prior = steps.length;
    effort = ranks;
    links = linked;
  }
  assert.equal(levels.flat().length, 450);
  assert.equal(levels.at(-1).length, 16);
  assert.deepEqual(new Set(levels.at(-1).map((x) => x.kind)), seen);
  for (const [id, settings] of [
    [120, [0, 6, 11]],
    [150, [0, 12, 13, 14]],
  ]) {
    for (const [i, step] of levels[id - 1].entries()) {
      const p = puzzle(id, i);
      assert.ok(actFor(p));
      assert.equal(settingOf(p), settings[Math.floor(i / 4)]);
      if (i % 4 === 0) assert.ok(!step.linked);
    }
  }
});
test("All 2.4 checkpoints preserve the exact next clue. The old finale leads straight to 121", () => {
  let cases = 0;
  for (let n = 0; n <= 120; n++) {
    const marks = "122".repeat(40).slice(0, n);
    const width = n === 120 ? 1 : levels[n].length;
    for (let step = 0; step < width; step++)
      for (const helped of step ? [true, false] : [false]) {
        const old = { marks, step, helped };
        const revised = { marks: marks.replaceAll("2", "3"), step, ceiling: helped ? 1 : 3 };
        const file = JSON.stringify({ format: "BITI-LIGHTS-2", ...old });
        assert.deepEqual(readBook(JSON.stringify(old), priorTrailKey), revised);
        assert.deepEqual(importTrail(file), n ? revised : null);
        assert.equal(nextStop(revised), n + 1);
        assert.equal(stageRun(revised).p.part, step);
        if (n) assert.deepEqual(importTrail(exportTrail(revised)), revised);
        cases++;
      }
    assert.equal(readBook(JSON.stringify({ marks, step: width, helped: false }), priorTrailKey), null);
  }
  assert.equal(cases, 505);
  assert.equal(starCount(bookAt(121)), 360);
  for (const patch of [
    { marks: "1".repeat(121) },
    { marks: "3" },
    { step: -1 },
    { helped: "1" },
    { marks: "2", step: 0, helped: true },
  ])
    assert.equal(
      importTrail(JSON.stringify({ format: "BITI-LIGHTS-2", marks: "2", step: 0, helped: false, ...patch })),
      null,
    );
});
test("All 450 clues award 3 unaided, 2 with a hint or a mistake and 1 with Show", () => {
  for (const [i, plan] of levels.entries())
    for (const j of plan.keys()) {
      const p = puzzle(i + 1, j);
      let s = initial(p);
      assert.equal(award(s), 0);
      if (s.preview) s = move(p, s, "study");
      const solve = (state) => award(solved({ p, s: state, log: [] }).s);
      assert.equal(solve(s), 3);
      assert.equal(solve(move(p, s, "hint")), 2);
      assert.equal(solve(move(p, move(p, s, "hint"), "hint")), 1);
      if (p.kind === "echo" && p.rank >= 3) assert.equal(solve(move(p, s, "look")), 2);
      if (p.kind !== "wire") {
        const wrong = Array.from({ length: span(p) }, (_, k) => k).find(
          (k) =>
            canTap(p, s, k) &&
            (p.kind === "double" || p.twoLost ? !p.answers.includes(k) : k !== p.answers[0]),
        );
        assert.notEqual(wrong, undefined);
        assert.equal(solve(move(p, s, wrong)), 2);
      }
    }
});
test("A single early slip or Show caps a multistep level through restarts and replays but never blocks progress", () => {
  for (const [i, plan] of levels.entries()) {
    const id = i + 1;
    let b = bookAt(id);
    for (const expected of [1, 2, 3, 2, 1]) {
      let r = stageRun(b, id, 37);
      for (const j of plan.keys()) {
        if (!j && expected < 3) {
          if (r.s.preview) r = input(r, "study");
          r = input(r, "hint");
          if (expected === 1) r = input(r, "hint");
        }
        assert.deepEqual(resume(b, note(r)), r);
        r = solved(r);
        assert.equal(scoreOf(r), expected);
        b = collect(b, id, j, scoreOf(r));
        if (j !== plan.length - 1) {
          r = secondClue(r);
          if (b.marks.length < id) assert.deepEqual(stageRun(importTrail(exportTrail(b))), r);
        }
      }
      assert.equal(nextStop(b), Math.min(id + 1, total));
      assert.ok(Number(b.marks.at(-1)) >= expected);
      if (r.p.variant === 0) assert.equal(b.marks.at(-1), "1");
    }
    assert.equal(b.marks.at(-1), "3");
  }
});
test("Every buoy is necessary and every late letter rules out a distinct false lead", () => {
  for (let n = 0; n < 256; n++)
    for (const [id, part] of [
      [121, 0],
      [122, 0],
      [124, 0],
      [126, 0],
      [131, 0],
      [132, 0],
      [134, 0],
      [136, 0],
    ]) {
      const p = puzzle(id, part, n);
      if (p.kind === "mail") {
        for (const row of p.letters) assert.equal(new Set(row).size, row.length);
        if (p.rank < 3) continue;
        for (const row of p.letters) {
          const others = p.letters.filter((x) => x !== row);
          assert.ok(p.options.filter((k) => others.every((x) => x.includes(k))).length >= 2);
        }
      } else {
        assert.equal(p.shells.length, [3, 5, 7, 13][p.rank - 1]);
        for (const b of p.buoys) {
          assert.ok(!p.shells.includes(b.at));
          const other = p.buoys.filter((x) => x !== b);
          const valid = p.shells.filter((k) =>
            other.every(
              ({ at, distance }) =>
                Math.abs((k % p.n) - (at % p.n)) + Math.abs(Math.floor(k / p.n) - Math.floor(at / p.n)) ===
                distance,
            ),
          );
          assert.ok(valid.length > 1);
        }
      }
    }
});
test("Star chase fills the biggest gap and never overwrites a later partial level", () => {
  let b = { marks: "32" + "3".repeat(15) + "1", step: 1, ceiling: 2 };
  assert.equal(missingStar(b), 18);
  assert.equal(missingStar(b, 0), 2);
  assert.equal(starCount(b, 0), 29);
  assert.equal(starCount(b, 1), 22);
  b = collect(b, 18, 2, 3);
  assert.equal(missingStar(b), 2);
  assert.equal(b.step, 1);
  assert.equal(b.ceiling, 2);
  const full = mergeBook(b, bookAt(total + 1));
  assert.equal(missingStar(full), null);
  assert.equal(starCount(full), 450);
  assert.equal(importTrail(exportTrail(full)).marks, "3".repeat(150));
  for (const score of [0, 4, false, "3", 2.5, NaN, Infinity, null])
    assert.equal(collect(empty(), 1, 0, score).marks, "");
});
test("The reef demonstrates each step without crossing a diagonal or leaving the water", () => {
  for (let v = 0; v < 64; v++)
    for (const id of [131, 132, 134, 136]) {
      const p = puzzle(id, 0, v);
      for (const b of p.buoys)
        for (const end of p.shells) {
          const route = countSteps(p, b.at, end);
          assert.equal(route.length, stepsApart(b.at, end, p.n));
          let prior = b.at;
          for (const i of route) {
            assert.equal(stepsApart(prior, i, p.n), 1);
            assert.ok(i >= 0 && i < p.n ** 2);
            prior = i;
          }
          assert.equal(prior, end);
        }
    }
});
test("All fifteen film rewards have both beats, an action in each language, art and a guest", () => {
  assert.equal(outtakes.length, places.length);
  for (const [guest, before, after, ...beats] of outtakes) {
    assert.ok(Number.isInteger(guest) && guest >= 0 && guest <= 9);
    assert.ok(things[before] && things[after]);
    assert.equal(beats.length, 3);
    for (const line of beats) {
      assert.equal(line.length, 2);
      assert.ok(line.every((s) => s.length > 2));
    }
  }
});
test("All 15 places have working enamel art and valid, distinct playback speeds for the existing soundtrack", () => {
  const scenes = new Set(),
    rates = new Set();
  for (const [index, place] of places.entries()) {
    const assets = [
      landmark(place.mark),
      landmark(place.extra),
      ...Array.from({ length: 3 }, (_, j) => vignette(index, j)),
    ];
    assert.ok(assets.every((x) => x.startsWith("<svg") && !/undefined|null|NaN|<script|href=/.test(x)));
    scenes.add(assets[0]);
    const { samples, channels: bar } = nightBar(index, 1, 0);
    assert.equal(bar.length, 2);
    rates.add(samples);
    for (const channel of bar) assert.ok(channel.every((x) => Number.isFinite(x) && Math.abs(x) < 1));
  }
  assert.equal(scenes.size, 15);
  assert.equal(rates.size, 15);
});
