// BITI · Each row is one place. The number is the challenge within a
// family. A "+" changes tools, ">" means the previous answer chooses
// the evidence to read next. The route is fixed even on an offline replay.
import { shuffled, missingPair, silhouettesBoard, seatChallenge } from "./close-up.mjs";
import { postage, sounding, cuttingRoom } from "./afterparty.mjs";
import { things, deal } from "./platform.mjs";
import { connect, souvenir, distinguish, reserveFor } from "./trail-links.mjs";

const lessons = [
  "b1 b1 b2 b2 b3 l1 l3 b3>l2 b3 b3>l4",
  "s1 s3 l3>s3 s3 b3>s3 s4 s3>l4 b3>l3>s4 s4>l3 l4+b3>s4",
  "p1 p2 s3>p2 p3>l3 b3>l4+p3 p4 l3>p3 p3+l4>s4 p3>s3 b3>l4+s4>p4",
  "c1 c2 p3>c1 c3>s3 s1+p3>c2 p3>c3 b3+s4>c3 l4>p4>c3 c3>s4 b3>l4+p4>c4",
  "w1 w2 c3>w1 s3>l4+w2 p3+s3>w3 w3>p3 c3+w3>s4 w3>l4+p3>c3 s3>w3 b3>s4+c3>w3",
  "r1 r2 r2>w2 r3+s3>l3 c3>p3+r3 r2>s3 p3+r3>w3 r3>l4+w3>p3 r3>c3 w3>p4+s3>c3+r4",
  "e1 e2 e2>l3 e2+p3>w3 e2>c3+r3>s3 e3 e3>w3 s3>p4+e3>c3 r3+e3>l4 p3>s4+r3>c3+e4",
  "a1 a2 e2>a2 l4+s3>a2 p4>c3+e3>a2 a3 s3>a3+w4 r4>w3+e3>a3 s4+e3>a3 p4>l4+r4>w4+e4>a4",
  "m1 m2 a3>m1 m2+e3>p4 w3>a3+e3>m2 m3>l4 r4+w4>m3 m3>w4+e4>a4+l4 r4>p4+m3 b3>m4+e4>s4+w4>a4",
  "g1 g2 c4>s3 g3+l4>m3 a3>p4+g3>w4 g4>s3 g4>m3+r4>a3 w4>s4+g4>c4+e4 p4+g3>l4 r4>p4+g4>m4+w4>a4+e4",
  "k1 k2 g3>k2 k3+a3>m3 e4>k3+w4>p4 k4>l4 r4>k3+g4>a4 m4>w4+e3>a4+k4 s4+g4>k3 a4>p4+g4>c4+r5>m4+e4>k4",
  "d1 d2 r4>s4 d2+e3>a4 e4>m4+d2>w4 d3>l4 d3>p4+w4>k4 e4>a4+r5>s4+g4+d4 k4>w4+d3 b3>s4+p4>c4+w4+r5+e4>a4+m4+g4>k4+d4",
  "h1 h2 h2>l4 h3+e3>c4 h3>p4+d3+g4>a4 h4>m4+s4>l4 h4+w4>c4+r5>k4 h4+g4>c4+e4>w4+a4>m4 d4+h4>p4>k4 h4+e4>a4+r5>s4+g4>c4>w4+d4>p4",
  "u1 u2 u2>s4 u3+e4>a4 u3>m4+h4+w4>c4 u4>l4+d4>p4 u4+g4>c4+e4>p4+r5 u4+w4>a4+r5>k4+h4>m4+d4 h4+u4>p4>s4 u4+g4>a4+h4+e4>c4>m4+r5>k4+d4>p4",
  "f1 f2 f2>m4 f3+e4>c4 f3+w4>a4+h4>p4 f4>l4+u4>s4 f4+g4>c4+e4>w4+d4 f4+u4>a4+h4+e4>c4+r5>m4+d4 u4+f4>p4>k4 b3>l4+s4>p4+h4+e4>c4>w4+u4>a3+r5>m4+f4+g4>k4+d4",
];
const families = {
  b: "bag",
  l: "lost",
  s: "shade",
  p: "pattern",
  c: "count",
  w: "walk",
  r: "wire",
  e: "echo",
  a: "alibi",
  m: "mirror",
  g: "grid",
  k: "scale",
  d: "double",
  h: "mail",
  u: "sonar",
  f: "film",
};
export const levels = lessons.flatMap((row) =>
  row.split(" ").map((stage) =>
    Array.from(stage.matchAll(/([+>]?)([a-z])([1-5])/g), ([, join, family, rank]) => ({
      kind: families[family],
      rank: Number(rank),
      linked: join === ">",
    })),
  ),
);
export const perWorld = 10;
export const total = levels.length;
export const getWorld = (id) => Math.floor((id - 1) / perWorld);
// Long chapter endings change scenery after four clues. Never use a
// recap to interrupt an exchange between two consecutive puzzles.
const finales = {
  120: [
    [0, "Trilho", "Rail"],
    [6, "Pico", "Peak"],
    [11, "Praça", "Square"],
  ],
  150: [
    [0, "Trem", "Train"],
    [12, "Correio", "Mail"],
    [13, "Recife", "Reef"],
    [14, "Cinema", "Cinema"],
  ],
};
export const actFor = (p) => finales[p.id]?.[Math.floor(p.part / 4)];
export const settingOf = (p) => actFor(p)?.[0] ?? p.world;
export const changesAct = (p) => Boolean(actFor(p) && p.part % 4 === 3 && levels[p.id - 1][p.part + 1]);
export const isLevel = (id) => Number.isInteger(id) && id > 0 && id <= total;
const items = Object.keys(things);
const array = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));

// The deck is addressable by level, not by the order a player opened the map.
// Replays use another deal. The first journey is identical on every device.
function cards(seed) {
  let state = seed >>> 0;
  function draw(n) {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = state;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return Math.floor((n * ((x ^ (x >>> 14)) >>> 0)) / 4294967296);
  }
  function mix(values) {
    const a = values.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = draw(i + 1);
      [a[j], a[i]] = [a[i], a[j]];
    }
    return a;
  }
  return { draw, mix };
}

// Directions clockwise from north. Masks describe the open ends of a pipe.
export const directions = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
];
export const neighbor = (at, dir, n) => {
  const x = (at % n) + directions[dir][0],
    y = Math.floor(at / n) + directions[dir][1];
  return x >= 0 && y >= 0 && x < n && y < n ? x + y * n : -1;
};
export function pathOf(n, length, mix, isolated = false) {
  const path = [];
  function extend(at) {
    path.push(at);
    if (path.length === length + 1) return true;
    for (const dir of mix([0, 1, 2, 3])) {
      const next = neighbor(at, dir, n);
      if (next === -1 || path.includes(next)) continue;
      if (
        isolated &&
        directions.some((_, d) => {
          const near = neighbor(next, d, n);
          return near !== at && path.includes(near);
        })
      )
        continue;
      if (extend(next)) return true;
    }
    path.pop();
    return false;
  }
  for (const cell of mix(array(n * n, (i) => i))) if (extend(cell)) return path;
  throw Error("Invalid path length");
}
export const bearing = (from, to, n) => directions.findIndex((_, i) => neighbor(from, i, n) === to);
export const turn = (mask) => ((mask << 1) & 15) | (mask >> 3);
function circuit(rank, draw, mix) {
  const n = rank <= 3 ? 3 : 4,
    size = [0, 2, 3, 5, 7, 9][rank];
  const path = pathOf(n, size, mix, true);
  const fixed = Array(n * n).fill(0);
  path.forEach((cell, i) => {
    for (const other of [path[i - 1], path[i + 1]]) {
      if (other !== undefined) fixed[cell] |= 1 << bearing(cell, other, n);
    }
  });
  const parts = path.slice(1, -1);
  const editable = mix(parts)
    .slice(0, [0, 1, 1, 2, 3, 5][rank])
    .sort((a, b) => a - b);
  const initial = fixed.slice();
  for (const cell of editable) {
    const ticks = rank === 1 ? 3 : rank === 2 ? 2 : 1 + draw(3);
    for (let i = 0; i < ticks; i++) initial[cell] = turn(initial[cell]);
    if (initial[cell] === fixed[cell]) initial[cell] = turn(initial[cell]);
  }
  // A power test follows the actual visible connections. No magic route ID.
  return { n, start: path[0], end: path.at(-1), path, initial, editable, reference: fixed };
}
export function powered(p, masks) {
  const lit = [p.start];
  for (let k = 0; k < lit.length; k++) {
    const at = lit[k];
    for (let dir = 0; dir < 4; dir++) {
      if (!(masks[at] & (1 << dir))) continue;
      const dest = neighbor(at, dir, p.n);
      if (dest !== -1 && masks[dest] & (1 << ((dir + 2) % 4)) && !lit.includes(dest)) lit.push(dest);
    }
  }
  return lit;
}

// All shapes in this pool have different outlines. The information in a
// silhouette must not depend on whether someone saw a color or a detail.
export const silhouettes = [
  "apple",
  "duck",
  "key",
  "fish",
  "bell",
  "ice",
  "star",
  "mug",
  "flower",
  "rocket",
  "banana",
  "bow",
  "gift",
  "cake",
  "gem",
];
// A short, independent replay. Every two cards agree on a second
// sticker. Only looking at the third can settle the answer. One seed
// deals all three rounds; their winning pictures are different.
export function postcardDeck(seed, round) {
  if (!Number.isInteger(round) || round < 0 || round > 2) throw RangeError("Unknown postcard");
  const { mix } = cards(seed);
  const pool = mix(silhouettes);
  const shared = pool.splice(round, 1)[0];
  const [x, y, z, ...rest] = mix(pool);
  const windows = mix([
    [shared, x, y],
    [shared, x, z],
    [shared, y, z],
  ]).map((pair, i) => mix([...pair, ...rest.slice(i * round, (i + 1) * round)]));
  return { seed, round, windows, wrong: [], solved: "" };
}
export function stampCard(game, key) {
  if (game.solved || !Number.isInteger(key) || key < 0 || key >= game.windows.length * game.windows[0].length)
    return game;
  const symbol = game.windows.flat()[key];
  if (game.wrong.includes(symbol)) return game;
  return game.windows.every((row) => row.includes(symbol))
    ? { ...game, solved: symbol }
    : { ...game, wrong: [...game.wrong, symbol] };
}
const digits = (lo, hi) => array(hi - lo + 1, (i) => lo + i);
const permute = (a, i, j) => a.map((v, k) => (k === i ? a[j] : k === j ? a[i] : v));
function variants(seq, extra, mix) {
  const reversed = seq.slice().reverse();
  // With two objects, swapping a reversed pair gives the original pair.
  const wrong =
    seq.length === 2
      ? [seq, [extra, seq[0]]]
      : [seq, ...array(seq.length - 1, (i) => permute(reversed, i, i + 1))];
  return mix([reversed, ...mix(wrong).slice(0, seq.length <= 3 ? 2 : 3)]);
}
const asSingle = (options, right) => ({ options, answers: [options.indexOf(right)] });
function buildEvidence(id, kind, rank, draw, mix, variant) {
  const deck = mix(items);
  const animals = mix(digits(0, 8));
  switch (kind) {
    case "mail":
      return postage(rank, deck, mix);
    case "sonar":
      return sounding(rank, deck, draw, mix);
    case "film":
      return cuttingRoom(rank, deck, mix);
    case "bag":
    case "double": {
      // The opening two mysteries keep the approved apple/cake and key/banana.
      const count = kind === "double" ? 4 : 3;
      const size = kind === "double" ? [1, 2, 2, 3][rank - 1] : rank;
      if (!variant && id <= 2) {
        const rows = deal()[id - 1];
        return { rows, answers: rows.flatMap((r, i) => (r.said.some((v, k) => v !== r.bag[k]) ? [i] : [])) };
      }
      const firstSeats = { 3: 1, 4: 2, 5: 0, 8: 2, 10: 1 };
      const answers =
        !variant && firstSeats[id] !== undefined
          ? [firstSeats[id]]
          : mix(digits(0, count - 1))
              .slice(0, count - 2)
              .sort((a, b) => a - b);
      if (kind === "bag" && rank > 1) return seatChallenge(id, rank, draw, deck, animals, answers, variant);
      const rows = array(count, (i) => {
        const said = deck.slice(i * size, i * size + size),
          bag = said.slice();
        if (answers.includes(i)) {
          if (kind === "double" && rank >= 3 && (rank === 4 || answers[0] === i)) {
            const j = draw(size - 1);
            [bag[j], bag[j + 1]] = [bag[j + 1], bag[j]];
          } else bag[draw(size)] = deck[count * size + answers.indexOf(i)];
        }
        return { id: animals[i], said, bag };
      });
      return { rows, answers };
    }
    case "lost": {
      const before = deck.slice(0, rank + 2);
      if (rank === 4) return missingPair(before, mix, draw);
      const item = before[draw(before.length)];
      const kept = before.filter((x) => x !== item);
      const after = rank < 3 ? kept : shuffled(kept, mix);
      const options = mix([item, ...mix(kept).slice(0, rank >= 3 ? 3 : 2)]);
      return { before, after, ...asSingle(options, item) };
    }
    case "shade":
      return silhouettesBoard(mix(silhouettes), rank, mix);
    case "pattern": {
      const [a, b, c, d] = deck;
      const block =
        rank === 1
          ? [a, b]
          : rank === 2
            ? [a, b, c]
            : rank === 3
              ? [
                  [a, a, b],
                  [a, b, b],
                  [a, b, a],
                ][variant ? draw(3) : id % 3]
              : draw(2)
                ? [a, b, a, c]
                : [a, b, c, d];
      // Read a repeating string instead of matching two pictures vertically.
      // First finish the line, then repair an interior gap. The missing symbol
      // stays the one named by the clue in the story.
      const period = block.length;
      const offset = rank === 1 ? period - 1 : draw(period);
      const missing = (rank < 3 ? 2 : 1) * period + offset;
      const length = rank < 3 ? missing + 1 : 2 * period + 1;
      const chain = array(length, (i) => (i === missing ? null : block[i % period]));
      const options = mix(deck.slice(0, rank === 4 ? 4 : 3));
      return { chain, period, missing, ...asSingle(options, block[offset]) };
    }
    case "count": {
      const n = [5, 8, 12, 15][rank - 1];
      const wanted = deck.slice(0, rank >= 3 ? 2 : 1);
      const count = rank === 1 ? 1 + draw(3) : rank === 2 ? 2 + draw(4) : 3 + draw(n - 5);
      const group = array(count, (i) => wanted[i % wanted.length]);
      const grid = mix([
        ...group,
        ...array(n - count, () => deck[wanted.length + draw(Math.min(rank + 1, 4))]),
      ]);
      const low = Math.max(1, Math.min(n - 3, count - 1 - draw(2)));
      const options = mix(digits(low, low + 3)).filter(
        (x, i, all) => rank !== 1 || x === count || all.filter((y) => y !== count).indexOf(x) < 2,
      );
      return { grid, wanted, cols: [5, 4, 4, 5][rank - 1], ...asSingle(options, count) };
    }
    case "walk": {
      const n = rank < 3 ? 3 : 4;
      const path = pathOf(n, [1, 2, 4, 6][rank - 1], mix);
      const moves = path.slice(1).map((to, i) => bearing(path[i], to, n));
      return { n, moves, path, start: path[0], cells: deck.slice(0, n * n), answers: [path.at(-1)] };
    }
    case "wire":
      return circuit(rank, draw, mix);
    case "echo": {
      const options = deck.slice(0, rank < 3 ? 3 : 4);
      const first = mix(digits(0, options.length - 1));
      // Let the first memory test hide just three objects, with a voluntary reveal.
      if (rank > 1 && first.every((v, i) => v === i)) first.push(first.shift());
      const answers = [...first, ...mix(first)].slice(0, id === 66 ? 3 : rank + 1);
      if (rank === 4 && answers[4] === answers[3]) answers[4] = answers[1];
      return { options, answers };
    }
    case "alibi": {
      const [a, b, c, d, e, f] = deck;
      const want = rank === 1 ? [a] : rank === 2 ? [a, b] : rank === 3 ? [a] : [a, b];
      const avoid = rank >= 3 ? [c] : [];
      const choices = [
        [
          [a, b],
          [b, c],
          [c, d],
        ],
        [
          [a, b],
          [b, c],
          [a, c],
        ],
        [
          [a, b],
          [a, c],
          [b, d],
        ],
        [
          [a, b, f],
          [a, c, b],
          [b, d, e],
          [a, e, f],
        ],
      ][rank - 1];
      const options = mix(choices.map((row, i) => ({ id: animals[i], items: mix(row) })));
      return {
        want,
        avoid,
        ...asSingle(
          options,
          options.find((o) => o.id === animals[0]),
        ),
      };
    }
    case "mirror": {
      const line = deck.slice(0, rank + 1);
      const options = variants(line, deck[8], mix);
      return {
        line,
        options,
        answers: [options.findIndex((row) => row.every((v, i) => line[line.length - 1 - i] === v))],
      };
    }
    case "grid": {
      const n = rank >= 3 ? 4 : 3;
      const options = deck.slice(0, n);
      const rows = mix(digits(0, n - 1)),
        columns = mix(digits(0, n - 1));
      const solution = rows.flatMap((y) => columns.map((x) => (x + y) % n));
      // A marked square can always be inferred from visible cells. In
      // the last tier two holes share a row. Read the column first.
      const blanks =
        rank === 4
          ? [
              rows[0] * n + columns[0],
              rows[0] * n + columns[1],
              rows[1] * n + columns[2],
              rows[2] * n + columns[1],
            ]
          : mix(digits(0, n - 1))
              .slice(0, rank === 3 ? 2 : rank)
              .map((row) => row * n + draw(n));
      const grid = solution.map((v, i) => (blanks.includes(i) ? null : options[v]));
      return { n, options, grid, blanks, answers: blanks.map((i) => solution[i]) };
    }
    case "scale": {
      const symbols = deck.slice(0, rank < 3 ? 1 : 2);
      const weights = [1 + draw(3)];
      if (symbols.length > 1) weights.push((weights[0] % 3) + 1);
      const basket = rank === 1 ? [0, 0] : rank === 2 ? [0, 0, 0] : rank === 3 ? [0, 1] : mix([0, 1, 1]);
      const value = basket.reduce((v, i) => v + weights[i], 0);
      const low = Math.max(1, value - 1 - draw(2));
      const options = mix([
        value,
        ...mix(digits(low, low + 3).filter((v) => v !== value)).slice(0, rank < 3 ? 2 : 3),
      ]);
      return { symbols, weights, basket, pair: rank === 4, ...asSingle(options, value) };
    }
    default:
      throw RangeError("Unknown puzzle");
  }
}
export function puzzle(id, part = 0, variant = 0) {
  if (
    !isLevel(id) ||
    !Number.isInteger(part) ||
    !levels[id - 1][part] ||
    !Number.isSafeInteger(variant) ||
    variant < 0 ||
    variant > 0xffffffff
  )
    throw RangeError("Unknown stop");
  const plan = levels[id - 1];
  let prev, older;
  for (let i = 0; i <= part; i++) {
    const { rank, kind, linked } = plan[i];
    const seed = (Math.imul(id, 0x8323d7b) ^ Math.imul(variant, 0x69369a5) ^ Math.imul(i + 1, 0x619a1)) >>> 0;
    const { mix, draw } = cards(seed);
    const data = buildEvidence(id, kind, rank, draw, mix, variant);
    const p = { id, world: getWorld(id), part: i, variant, kind, rank, ...data };
    connect(p, linked, prev, older, cards(seed ^ 0xb173c3), silhouettes);
    p.find = souvenir(p);
    distinguish(p, prev, plan[i + 1], mix, silhouettes);
    const save = reserveFor(p, plan[i + 2]);
    if (save) p.save = save;
    if (prev?.save) p.kept = prev.find;
    older = prev;
    prev = p;
  }
  return prev;
}
export const span = (p) =>
  ["walk", "wire", "sonar"].includes(p.kind) ? p.n ** 2 : (p.rows || p.options).length;
export const multi = (p) => p.kind === "double" || !!p.twoLost;
export const serial = (p) => p.kind === "echo" || p.kind === "grid" || p.kind === "film" || !!p.beam;
export const target = (p, s) =>
  p.kind === "wire"
    ? p.path.find((k) => p.editable.includes(k) && s.masks[k] !== p.reference[k])
    : multi(p)
      ? p.answers.find((x) => !s.hits.includes(x))
      : p.answers[s.hits.length];
export function initial(p) {
  return {
    hits: [],
    misses: [],
    help: 0,
    assisted: false,
    shown: false,
    solved: false,
    preview: p.kind === "echo" && p.rank >= 3,
    masks: p.initial || [],
    last: null,
    wrong: false,
  };
}
export function canTap(p, s, key) {
  return (
    !s.solved &&
    !s.preview &&
    Number.isInteger(key) &&
    key >= 0 &&
    key < span(p) &&
    !s.misses.includes(key) &&
    (p.kind !== "wire" || p.editable.includes(key)) &&
    (p.kind !== "walk" || p.start !== key) &&
    (p.kind !== "sonar" || p.shells.includes(key)) &&
    (!(multi(p) || p.kind === "film" || p.beam) || !s.hits.includes(key))
  );
}
export function move(p, s, key) {
  if (s.solved) return s;
  if (key === "study" && s.preview) return { ...s, preview: false, last: null };
  if (key === "look" && !s.preview && p.kind === "echo" && p.rank >= 3)
    return { ...s, preview: true, last: null, assisted: true };
  if (key === "hint" && !s.preview && s.help < 2)
    return { ...s, help: s.help + 1, assisted: true, shown: s.shown || s.help === 1, last: null };
  if (!canTap(p, s, key)) return s;
  if (p.kind === "wire") {
    const masks = s.masks.slice();
    masks[key] = turn(masks[key]);
    const solved = powered(p, masks).includes(p.end);
    return {
      ...s,
      masks,
      solved,
      last: key,
      help: s.help === 2 && masks[key] === p.reference[key] ? 1 : s.help,
    };
  }
  const right = multi(p) ? p.answers.includes(key) : key === target(p, s);
  if (!right) return { ...s, misses: [...s.misses, key], wrong: true, last: key };
  const hits = [...s.hits, key];
  return {
    ...s,
    hits,
    misses: serial(p) ? [] : s.misses,
    solved: hits.length === p.answers.length,
    help: 0,
    last: key,
  };
}
export const potential = (s) => (s.shown ? 1 : s.wrong || s.assisted ? 2 : 3);
export const award = (s) => (s.solved ? potential(s) : 0);
export const gold = (s) => award(s) === 3;
