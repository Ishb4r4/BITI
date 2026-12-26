import { validLook } from "./wardrobe.mjs";
// Nine pocket watches. A watch has a face (symbol × hour) and a place
// (row × column). A valid set of statements must separate exactly one of them.
export const thresholds = [1, 5, 9, 14, 20, 27, 36, 45];
export const clockThemes = [
  ["moon", "cake", "key"],
  ["bell", "crown", "gem"],
  ["star", "bolt", "heart"],
  ["moon", "clock", "whistle"],
  ["key", "crown", "cake"],
  ["bolt", "bell", "star"],
  ["gem", "heart", "cake"],
  ["star", "moon", "crown"],
];
export const positions = Array.from({ length: 9 }, (_, i) => i);
export const stages = [
  // statements, lies, can mention position
  [2, 0, false],
  [3, 0, true],
  [4, 1, false],
  [4, 1, true],
  [5, 1, true],
  [5, 2, false],
  [5, 2, true],
  [6, 2, true],
];
export function sequence(seed) {
  let state = Number(seed) >>> 0;
  return (n) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state / 4294967296) * n);
  };
}
function mix(array, next) {
  const result = array.slice();
  for (let i = result.length - 1; i > 0; i--) {
    const j = next(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function liesAt(p, slot) {
  const face = p.faces[slot];
  const marks = [Math.floor(face / 3), face % 3, Math.floor(slot / 3), slot % 3];
  return p.rules.flatMap(([axis, value, neg], i) => ((marks[axis] === value) === neg ? [i] : []));
}
export function possible(p) {
  return positions.filter((i) => liesAt(p, i).length === p.lies);
}
export function clockAnswer(p) {
  const valid = possible(p);
  if (valid.length !== 1) throw Error("Ambiguous watch");
  return valid[0];
}
export function makeClocks(seed, stage = 0, theme = stage, limit = 240) {
  if (
    !Number.isSafeInteger(seed) ||
    !Number.isInteger(stage) ||
    !Number.isInteger(theme) ||
    !stages[stage] ||
    !clockThemes[theme] ||
    !Number.isInteger(limit) ||
    limit < 0 ||
    limit > 240
  )
    throw Error("Unknown route");
  const next = sequence(seed + 31779 * stage),
    [n, lies, places] = stages[stage];
  const pool = Array.from({ length: places ? 12 : 6 }, (_, i) => i);
  // Every board uses both face details. Spatial stages add a row or column.
  for (let tries = 0; tries < limit; tries++) {
    const faces = mix(positions, next);
    const refs = mix(pool, next).slice(0, n);
    const fields = new Set(refs.map((x) => Math.floor(x / 3)));
    if (!fields.has(0) || !fields.has(1) || (places && fields.size < 3)) continue;
    const rules = refs.map((x) => [Math.floor(x / 3), x % 3, n > 2 && !!next(2)]);
    const p = { stage, theme, faces, rules, lies };
    if (possible(p).length === 1) return p;
  }
  // One proven pattern for each stage, preserving the advertised number and
  // type of clues. Randomly permute each axis without changing its logic.
  const [board, clues] = [
    [
      [3, 8, 1, 4, 0, 6, 7, 2, 5],
      [
        [0, 1],
        [1, 2],
      ],
    ],
    [
      [2, 1, 8, 7, 4, 5, 3, 0, 6],
      [
        [3, 0],
        [1, 0],
        [0, 2, 1],
      ],
    ],
    [
      [2, 5, 7, 6, 3, 4, 8, 1, 0],
      [
        [0, 2, 1],
        [1, 0],
        [1, 2, 1],
        [1, 1, 1],
      ],
    ],
    [
      [4, 8, 6, 5, 1, 2, 0, 3, 7],
      [
        [0, 2],
        [2, 0],
        [2, 2],
        [1, 1],
      ],
    ],
    [
      [8, 6, 7, 0, 5, 1, 4, 3, 2],
      [
        [2, 2],
        [3, 1, 1],
        [1, 1, 1],
        [0, 2, 1],
        [3, 0, 1],
      ],
    ],
    [
      [3, 7, 0, 1, 2, 6, 8, 5, 4],
      [
        [0, 2],
        [1, 1, 1],
        [0, 1],
        [1, 0],
        [1, 2, 1],
      ],
    ],
    [
      [2, 3, 0, 1, 7, 6, 5, 8, 4],
      [
        [2, 0, 1],
        [3, 1],
        [1, 1],
        [3, 2],
        [0, 1],
      ],
    ],
    [
      [2, 0, 1, 5, 6, 7, 3, 8, 4],
      [
        [2, 2],
        [0, 0, 1],
        [3, 0],
        [2, 1],
        [1, 0],
        [2, 0],
      ],
    ],
  ][stage];
  const perm = Array.from({ length: 4 }, () => mix([0, 1, 2], next));
  const swap = (axis, i) => perm[axis][Math.floor(i / 3)] * 3 + perm[axis + 1][i % 3];
  const faces = Array(9);
  board.forEach((f, i) => (faces[swap(2, i)] = swap(0, f)));
  const rules = clues.map(([axis, v, neg]) => [axis, perm[axis][v], !!neg]);
  const p = { stage, theme, faces, rules: mix(rules, next), lies };
  if (possible(p).length !== 1) throw Error("Broken clock fallback");
  return p;
}
export const sameMarks = (a, b) => Array.isArray(b) && a.length === b.length && a.every((x) => b.includes(x));
export function checkWatch(p, i, pins = null) {
  if (!Number.isInteger(i) || i < 0 || i > 8) return false;
  const bad = liesAt(p, i);
  return bad.length === p.lies && (pins === null || sameMarks(bad, pins));
}
// A player's star rating is always calculated from the same three base goals.
// The final two stars reward harder rules without resetting legacy records.
export function starsFor(base, mode) {
  return base > 0 ? base + (base === 3 ? mode : 0) : 0;
}
export const chapterStars = (rows) =>
  rows[0].map((_, i) => Math.max(...rows.map((r, m) => starsFor(r[i], m))));
export const sum = (arr) => arr.reduce((a, b) => a + b, 0);
export const scoreStars = (mode, misses, hints) =>
  starsFor(1 + Number(misses === 0) + Number(hints === 0), mode);

export const grade = (n, tr) =>
  [
    tr("Tente de novo", "Try again"),
    tr("Razoável", "Fair"),
    tr("Bom", "Good"),
    tr("Muito bom", "Very good"),
    tr("Ótimo", "Great"),
    tr("Perfeito", "Perfect"),
  ][n];
export const timeString = (ms) => {
  const seconds = Math.floor(Math.max(0, ms) / 1000);
  return (
    Math.floor(seconds / 60) +
    ":" +
    String(seconds % 60).padStart(2, "0") +
    "." +
    Math.floor((ms % 1000) / 100)
  );
};
// Show the exact tie-breaker on final standings, tenths on the running clock.
export const finalTime = (ms) => timeString(ms) + String(ms % 100).padStart(2, "0");
export const circuit = (day, mode, part = 0) => {
  if (mode !== "pair") part = 0;
  const order = mode === "pair" ? (part ? [3, 6] : [0, 2]) : [0, 3, 6];
  return order.map((stage, i) =>
    makeClocks(Number(day) * 41 + part * 449 + i * 107, stage, (Number(day) + i + part * 4) % 8),
  );
};
// One wrong guess costs more than the entire speed bonus.
export const points = (run) =>
  Math.max(
    0,
    (run.mode === "pair" ? 2000 : 3000) - 300 * run.misses + Math.max(0, 299 - Math.floor(run.ms / 1000)),
  );
export const rankCompare = (a, b) => points(b) - points(a) || a.misses - b.misses || a.ms - b.ms;
export function validDay(value) {
  if (typeof value !== "string" || !/^20\d{6}$/.test(value)) return false;
  const date = new Date(value.slice(0, 4) + "-" + value.slice(4, 6) + "-" + value.slice(6) + "T00:00:00Z");
  return Number.isFinite(+date) && date.toISOString().slice(0, 10).replaceAll("-", "") === value;
}
export function validRun(x) {
  return (
    !!x &&
    (x.look === undefined || validLook(x.look)) &&
    ["race", "pair"].includes(x.mode) &&
    validDay(x.day) &&
    Number.isInteger(x.avatar) &&
    x.avatar >= 0 &&
    x.avatar <= 9 &&
    Number.isInteger(x.name) &&
    x.name >= 0 &&
    x.name < 24 &&
    Number.isInteger(x.ms) &&
    x.ms >= 100 &&
    x.ms <= 86400000 &&
    Number.isInteger(x.misses) &&
    x.misses >= 0 &&
    x.misses <= 9999
  );
}
// Friend receipts contain the shared seed, elapsed time and mistakes, never
// an answer. They are friendly comparisons, separate from server-timed rooms.
export function receipt(a, b) {
  if (!validRun(a) || (b && (!validRun(b) || b.mode !== a.mode || b.day !== a.day)))
    throw Error("Invalid ticket");
  const part = (x) =>
    [x.avatar, x.name, x.ms, x.misses].map((n) => n.toString(36)).join(".") + (x.look ? "." + x.look : "");
  return "run-" + (a.mode === "pair" ? "p" : "r") + a.day + "-" + part(a) + (b ? "-" + part(b) : "");
}
export function readReceipt(raw) {
  if (typeof raw !== "string" || raw.length > 256) return null;
  const value = raw.trim().split("#").pop();
  const m = /^run-([pr])(20\d{6})-([a-z0-9.]{7,24})(?:-([a-z0-9.]{7,24}))?$/.exec(value);
  if (!m) return null;
  const mode = m[1] === "p" ? "pair" : "race",
    day = m[2];
  const decode = (part) => {
    const cells = part.split(".");
    const [avatar, name, ms, misses] = cells.slice(0, 4).map((n) => parseInt(n, 36));
    return { avatar, name, ms, misses, day, mode, ...(cells.length === 5 ? { look: cells[4] } : {}) };
  };
  const a = decode(m[3]),
    b = m[4] ? decode(m[4]) : null;
  if (!validRun(a) || (b && !validRun(b)) || receipt(a, b) !== value) return null;
  return { a, b };
}
