import test from "node:test";
import assert from "node:assert/strict";
import {
  levels,
  total,
  puzzle,
  initial,
  span,
  target,
  move,
  canTap,
  gold,
  turn,
  powered,
  directions,
  silhouettes,
} from "../src/trail.mjs";
import { things } from "../src/platform.mjs";
import { shapes } from "../web/evidence.js";
import { track } from "../src/paths.mjs";
import {
  empty,
  nextStop,
  collect,
  scoreOf,
  mergeBook,
  readBook,
  importTrail,
  exportTrail,
  note,
  resume,
  stageRun,
  input,
  secondClue,
} from "../src/fieldbook.mjs";

const list = Array.from({ length: total }, (_, i) => i + 1);
const indices = (a, ok) => a.flatMap((el, i) => (ok(el) ? [i] : []));
const equal = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const unique = (a) => new Set(a).size === a.length;
// Derive all answers a second way, using the data a player is shown.
function derive(p) {
  switch (p.kind) {
    case "mail":
      return indices(p.options, (x) => p.letters.every((row) => row.includes(x)));
    case "sonar": {
      // Independent breadth-first distances, including empty water squares.
      const valid = new Set(p.shells);
      for (const b of p.buoys) {
        const visited = new Set([b.at]);
        let wave = [b.at];
        for (let step = 0; step < b.distance; step++) {
          const next = [];
          for (const pos of wave) {
            for (const i of [
              pos - p.n,
              pos + p.n,
              pos % p.n ? pos - 1 : -1,
              pos % p.n < p.n - 1 ? pos + 1 : -1,
            ]) {
              if (i >= 0 && i < p.n * p.n && !visited.has(i)) {
                visited.add(i);
                next.push(i);
              }
            }
          }
          wave = next;
        }
        for (const i of valid) if (!wave.includes(i)) valid.delete(i);
      }
      return [...valid];
    }
    case "film": {
      const remaining = p.cuts.slice();
      const first = p.options.filter((x) => !remaining.some((pair) => pair[1] === x));
      assert.equal(first.length, 1);
      const order = [first[0]];
      while (remaining.length) {
        const at = remaining.findIndex((pair) => pair[0] === order.at(-1));
        assert.ok(at >= 0);
        order.push(remaining.splice(at, 1)[0][1]);
      }
      assert.equal(new Set(order).size, p.options.length);
      return order.map((x) => p.options.indexOf(x));
    }
    case "bag":
    case "double":
      return indices(p.rows, (r) => !equal(r.said, r.bag));
    case "lost":
      return indices(p.options, (x) => p.before.includes(x) && !p.after.includes(x));
    case "shade":
      if (p.beam)
        return p.wanted.map((x) => {
          const match = indices(p.options, (item) => x === item);
          assert.equal(match.length, 1);
          return match[0];
        });
      return indices(p.options, (row) => equal(row, p.wanted));
    case "pattern":
      // Infer the period from the full candidate string independently.
      return indices(p.options, (option) => {
        const line = p.chain.map((x) => x || option);
        for (let gap = 1; gap <= line.length / 2; gap++) {
          if (line.every((x, i) => x === line[i % gap])) return true;
        }
        return false;
      });
    case "count":
      return indices(p.options, (n) => {
        const groceries = p.link
          ? p.link.bins.filter((x) => x.mark === p.link.key).flatMap((x) => x.items)
          : p.grid;
        return n === groceries.filter((x) => p.wanted.includes(x)).length;
      });
    case "walk": {
      let x = p.start % p.n,
        y = Math.floor(p.start / p.n);
      for (const turn of p.moves) {
        const [dx, dy] = [
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0],
        ][turn];
        x += dx;
        y += dy;
        assert.ok(x >= 0 && y >= 0 && x < p.n && y < p.n);
      }
      return [y * p.n + x];
    }
    case "echo":
      return p.answers.map((a) => p.options.indexOf(p.options[a]));
    case "alibi":
      return indices(
        p.options,
        (o) => p.want.every((v) => o.items.includes(v)) && !p.avoid.some((v) => o.items.includes(v)),
      );
    case "mirror":
      return indices(p.options, (x) => equal(x.slice().reverse(), p.line));
    case "grid": {
      const grid = p.grid.slice();
      const answer = [];
      for (const cell of p.blanks) {
        const row = Math.floor(cell / p.n) * p.n;
        const valid = indices(
          p.options,
          (x) =>
            !grid.slice(row, row + p.n).includes(x) &&
            !grid.filter((_, i) => i % p.n === cell % p.n).includes(x),
        );
        assert.equal(valid.length, 1);
        answer.push(valid[0]);
        grid[cell] = p.options[valid[0]];
      }
      for (let i = 0; i < p.n; i++) {
        assert.ok(unique(grid.slice(i * p.n, (i + 1) * p.n)));
        assert.ok(unique(grid.filter((_, j) => j % p.n === i)));
      }
      return answer;
    }
    case "scale":
      return indices(p.options, (v) => v === p.basket.map((i) => p.weights[i]).reduce((a, b) => a + b, 0));
    default:
      throw Error(p.kind);
  }
}
test("150 different stops, 16 families, 15 endings, no reused board, one new family per place after the train", () => {
  assert.equal(levels.length, 150);
  const types = new Set(),
    seen = new Set();
  for (const id of list) {
    const steps = levels[id - 1];
    const teaching = id % 10 === 1 || id === 6;
    if (teaching) assert.equal(steps.length, 1);
    if (id % 10 === 0) assert.ok(steps.length >= 2);
    assert.equal(
      steps.some((s) => s.linked),
      steps.length > 1,
    );
    assert.equal(steps[0].linked, false);
    assert.equal(new Set(steps.map((s) => s.kind)).size, steps.length);
    for (let i = 0; i < steps.length; i++) {
      const { id: here, part, world, variant, rank, ...data } = puzzle(id, i);
      assert.equal(world, Math.floor((id - 1) / 10));
      assert.equal(here, id);
      assert.equal(part, i);
      assert.equal(variant, 0);
      if (!types.has(data.kind)) {
        assert.equal(rank, 1);
        assert.ok(id === 6 || id % 10 === 1);
        types.add(data.kind);
      }
      const { link, find, lamp, ...board } = data;
      const identity = JSON.stringify(board);
      assert.ok(!seen.has(identity), String(id));
      seen.add(identity);
    }
  }
  assert.equal(types.size, 16);
  assert.equal(seen.size, 450);
  assert.deepEqual(puzzle(1).rows[0], { id: 0, said: ["apple"], bag: ["cake"] });
  assert.deepEqual(
    list.slice(0, 5).map((n) => puzzle(n).answers[0]),
    [0, 2, 1, 2, 0],
  );
});
test("Visible evidence independently solves all 450 investigations across 100 complete trips", () => {
  for (let variant = 0; variant < 100; variant++) {
    for (const id of list)
      for (let i = 0; i < levels[id - 1].length; i++) {
        const p = puzzle(id, i, variant);
        if (p.kind === "wire") continue;
        assert.deepEqual(
          p.twoLost ? p.answers.slice().sort((a, b) => a - b) : p.answers,
          derive(p),
          `phase ${id}.${i} trip ${variant} ${p.kind}`,
        );
        assert.ok(p.answers.every((x) => Number.isInteger(x) && x >= 0 && x < span(p)));
        if (p.kind === "lost" && p.rank === 4) assert.equal(p.answers.length, 2);
        else if (p.kind === "shade" && p.rank === 4) assert.equal(p.answers.length, 3);
        else if (!["grid", "echo", "double", "film"].includes(p.kind)) assert.equal(p.answers.length, 1);
        if (p.kind === "double") assert.equal(p.answers.length, 2);
        if (p.options) assert.equal(new Set(p.options.map((x) => JSON.stringify(x))).size, p.options.length);
        if (p.kind === "walk") assert.notEqual(p.start, p.answers[0]);
        if (p.rows) for (const r of p.rows) for (const x of [...r.said, ...r.bag]) assert.ok(things[x]);
      }
  }
});
function litIndependently(p, board) {
  const queue = [p.start];
  for (const loc of queue) {
    for (const [dx, dy, src, dst] of [
      [0, -1, 1, 4],
      [1, 0, 2, 8],
      [0, 1, 4, 1],
      [-1, 0, 8, 2],
    ]) {
      const x = (loc % p.n) + dx,
        y = Math.floor(loc / p.n) + dy;
      if (x < 0 || x >= p.n || y < 0 || y >= p.n) continue;
      const to = x + y * p.n;
      if (board[loc] & src && board[to] & dst && !queue.includes(to)) queue.push(to);
    }
  }
  return queue;
}
test("Every pipe arrangement in the campaign has a unique connected solution. Starts are disconnected", () => {
  for (const id of list)
    for (let part = 0; part < levels[id - 1].length; part++) {
      if (levels[id - 1][part].kind !== "wire") continue;
      for (let r = 0; r < 12; r++) {
        const p = puzzle(id, part, r);
        let count = 0;
        const mask = p.initial.slice();
        assert.ok(!powered(p, mask).includes(p.end));
        function search(i) {
          if (i === p.editable.length) {
            const current = litIndependently(p, mask);
            assert.deepEqual(current, powered(p, mask));
            if (current.includes(p.end)) {
              count++;
              assert.deepEqual(mask, p.reference);
            }
            return;
          }
          const k = p.editable[i],
            first = mask[k];
          do {
            search(i + 1);
            mask[k] = turn(mask[k]);
          } while (mask[k] !== first);
        }
        search(0);
        assert.equal(count, 1);
      }
    }
});
test("A player may recover from every false option, in either order, with clues and repeated taps", () => {
  for (const assisted of [true, false]) {
    for (const id of list)
      for (let part = 0; part < levels[id - 1].length; part++) {
        const p = puzzle(id, part);
        let s = initial(p);
        if (s.preview) {
          assert.equal(move(p, s, 0), s);
          s = move(p, s, "study");
          if (assisted) s = move(p, move(p, s, "look"), "study");
        }
        for (let j = 0; !s.solved && j < 30; j++) {
          if (assisted) {
            s = move(p, move(p, s, "hint"), "hint");
            if (p.kind !== "wire") {
              for (let x = 0; x < span(p); x++) {
                if (p.kind === "double" || p.twoLost ? p.answers.includes(x) : x === target(p, s)) continue;
                if (!canTap(p, s, x)) continue;
                s = move(p, s, x);
                assert.ok(!s.solved);
                assert.equal(move(p, s, x), s);
              }
            }
          }
          const to =
            (p.kind === "double" || p.twoLost) && assisted && !s.hits.length ? p.answers[1] : target(p, s);
          assert.ok(canTap(p, s, to));
          s = move(p, s, to);
        }
        assert.ok(s.solved, "stuck at " + id);
        assert.equal(gold(s), !assisted);
        assert.equal(move(p, s, 0), s);
      }
  }
});
test("Walk through every level, resume at every tap, carry the checkpoint across devices and protect medals", () => {
  let b = empty();
  for (const id of list) {
    assert.equal(nextStop(b), id);
    let r = stageRun(b, id);
    for (let k = 0; k < levels[id - 1].length; k++) {
      const p = r.p;
      assert.equal(p.part, k);
      if (r.s.preview) r = input(r, "study");
      if (id % 2 === 0 && k === 0) r = input(r, "hint");
      for (let j = 0; j < 50 && !r.s.solved; j++) {
        assert.deepEqual(resume(b, note(r)), r);
        r = input(r, target(p, r.s));
      }
      assert.ok(r.s.solved);
      b = collect(b, id, k, scoreOf(r));
      assert.deepEqual(importTrail(exportTrail(b)), b);
      if (k + 1 < levels[id - 1].length) {
        r = secondClue(r);
        assert.deepEqual(stageRun(b), r);
      }
    }
  }
  assert.equal(b.marks, "32".repeat(75));
  assert.equal(nextStop(b), 150);
  const plus = collect(b, 20, 2, 3);
  assert.equal(plus.marks[19], "3");
  assert.deepEqual(mergeBook(b, plus), plus);
  assert.deepEqual(mergeBook(plus, b), plus);
  assert.deepEqual(mergeBook(b, b), b);
  assert.deepEqual(mergeBook(b, empty()), b);
  assert.deepEqual(collect(plus, 20, 2, 1), plus);
});
test("Malformed saves, locked levels, fake choices, incomplete gates and invalid variants are rejected", () => {
  const b = empty();
  for (const raw of [
    null,
    undefined,
    "",
    "<svg>",
    "null",
    "1",
    "[]",
    JSON.stringify({ marks: "22x", step: 0, helped: false }),
    JSON.stringify({ marks: "2".repeat(121), step: 0, helped: false }),
    JSON.stringify({ marks: "2", step: 1, helped: true }),
    JSON.stringify({ marks: "3".repeat(151), step: 0, ceiling: 3 }),
    JSON.stringify({ marks: "2", step: 0, ceiling: 2 }),
    JSON.stringify({ marks: "24", step: 0, ceiling: 3 }),
    " ".repeat(1800),
  ]) {
    assert.equal(readBook(raw), null);
    assert.equal(importTrail(raw), null);
    assert.equal(resume(b, raw), null);
  }
  assert.equal(importTrail(JSON.stringify({ ...b, format: "BITI-2" })), null);
  assert.equal(importTrail(JSON.stringify({ ...b, marks: "2", format: "BITI-LIGHTS-1", extra: 1 })), null);
  for (const id of [0, -1, 151, NaN, "1", null, 3.5]) assert.throws(() => puzzle(id));
  assert.throws(() => stageRun(b, 2));
  assert.throws(() => puzzle(1, 0, -1));
  assert.equal(collect(b, 2, 0, 3), b);
  assert.equal(collect(b, 1, 1, 3), b);
  for (const patch of [
    { id: 5 },
    { log: [6] },
    { part: -1 },
    { ceiling: "false" },
    { variant: 55 },
    { log: [0] },
    { log: ["hint", "hint", "hint"] },
  ]) {
    assert.equal(resume(b, JSON.stringify({ ...JSON.parse(note(stageRun(b))), ...patch })), null);
  }
});

test("Long wire sessions and repeated memory previews resume at the exact turn", () => {
  const profile = { marks: "3".repeat(total), step: 0, ceiling: 3 };
  for (let seed = 0; seed < 35; seed++) {
    let r = stageRun(profile, 89, seed, true);
    const spin = r.p.editable.filter((k) => k !== r.p.editable.at(-1));
    r = input(r, "hint");
    for (let i = 0; i < 482; i++) {
      const tile = spin[(i + Math.floor(i / 7)) % spin.length];
      if (i % 51 === 0) r = input(r, "hint");
      r = input(r, tile);
      assert.ok(!r.s.solved && r.log.length <= 96);
      if (i % 17 === 0 || r.log.length < 12) assert.deepEqual(resume(profile, note(r)), r);
    }
  }
  let r = stageRun(profile, 105, 17, true);
  assert.ok(r.s.preview);
  for (let step = 0; step < r.p.answers.length; step++) {
    r = input(r, "study");
    for (let i = 0; i < 500; i++) r = input(input(r, "look"), "study");
    r = input(input(r, "hint"), "hint");
    const answer = target(r.p, r.s);
    for (let j = 0; j < span(r.p); j++) if (j !== answer) r = input(r, j);
    assert.ok(r.log.length <= 96);
    assert.deepEqual(resume(profile, note(r)), r);
    r = input(r, answer);
  }
  assert.ok(r.s.solved && !gold(r.s));
  assert.throws(() => stageRun(empty(), 1, 0, true));
  const malformed = JSON.parse(note(stageRun(profile, 113, 3)));
  for (const value of ["part", "variant", "id", "log", "ceiling"]) {
    const save = { ...malformed };
    delete save[value];
    assert.equal(resume(profile, JSON.stringify(save)), null);
  }
});
test("Every chapter has ten bilingual beats, no repeated line or unescaped markup", async () => {
  const { scenes, sceneText } = await import("../src/mystery.mjs");
  assert.equal(scenes.length, total);
  for (let col = 0; col < 2; col++) {
    assert.ok(unique(scenes.map((row) => row[col])));
    for (const n of list) {
      const text = sceneText(n, (...values) => values[col]);
      assert.ok(text.length >= 15 && text.length <= 80 && !/[<>&"]/.test(text), n + " " + text);
    }
  }
});

test("silhouettes offer different clues without naming the object in either language", () => {
  for (const lang of [0, 1]) {
    const tr = (...labels) => labels[lang];
    const descriptions = silhouettes.map((x) => {
      const desc = shapes([x], tr);
      assert.ok(desc.length > 5);
      assert.ok(!desc.includes(things[x][lang]), x);
      return desc;
    });
    assert.ok(unique(descriptions));
    assert.equal(shapes(silhouettes, tr), descriptions.join(". "));
  }
});

test("fifteen distinct trails leave room for a walker, level numbers and 44px controls", () => {
  for (const [w, h] of [
    [390, 602],
    [480, 173],
    [820, 630],
    [970, 354],
    [844, 236],
  ]) {
    assert.equal(new Set(Array.from({ length: 15 }, (_, i) => JSON.stringify(track(w, h, i).path))).size, 15);
  }
  for (let w = 320; w < 2049; w += 40) {
    for (let h = w < 480 ? 257 : 173; h < 1480; h += 14) {
      for (let i = 0; i < 15; i++) {
        const { path, d } = track(w, h, i);
        const radius = Math.max(44, d) / 2;
        assert.equal(path.length, 10);
        for (const [n, [x, y]] of path.entries()) {
          assert.ok(x >= radius && x <= w - radius);
          assert.ok(y >= 1.58 * d && y <= h - radius);
          for (let j = 0; j < n; j++) {
            const dx = Math.abs(path[j][0] - x),
              dy = Math.abs(path[j][1] - y);
            assert.ok(Math.hypot(dx, dy) >= 2 * radius + 5);
            const label = d * (i === 9 ? 0.34 : i >= 10 ? 0.39 : 0.25);
            assert.ok(dx >= d * 0.565 + label || dy >= 1.83 * d);
          }
        }
      }
    }
  }
});
