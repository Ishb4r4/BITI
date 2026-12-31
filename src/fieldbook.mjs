// The route has no wallet and never touches the train, club or sprint saves.
// Each character is a solved stage. 1 means solved, 2 a clean investigation.
import { total, perWorld, isLevel, levels, puzzle, move, initial, turn } from "./trail.mjs";
// Separate namespaces keep an open 2.3 tab from writing its old part
// index over a different case. We keep the earlier book, read only.
export const oldTrailKey = "biti.lights.1";
export const trailKey = "biti.lights.2";
export const tripKey = "biti.lights.session.2";
const format = "BITI-LIGHTS-2";
export const empty = () => ({ marks: "", step: 0, helped: false });
export const nextStop = (book) => Math.min(book.marks.length + 1, total);
export const cleanStops = (book) => book.marks.split("2").length - 1;
export function validBook(x) {
  return (
    x &&
    typeof x.marks === "string" &&
    x.marks.length <= total &&
    !/[^12]/.test(x.marks) &&
    Number.isInteger(x.step) &&
    x.step >= 0 &&
    x.step < (levels[x.marks.length]?.length || 1) &&
    typeof x.helped === "boolean" &&
    (!x.helped || x.step > 0)
  );
}
export function readBook(raw, legacy = false) {
  if (typeof raw !== "string" || raw.length > 320) return null;
  try {
    const x = JSON.parse(raw);
    if (!validBook(x)) return null;
    const { marks, step, helped } = x;
    if (legacy || x.format === "BITI-LIGHTS-1") {
      // A solved level is permanent. A partly solved old gate now starts
      // at clue one: old actions would select unrelated evidence.
      const id = marks.length + 1;
      const parts = id === 120 ? 4 : id >= 90 && id % 10 === 0 ? 3 : id >= 20 && id % 10 === 0 ? 2 : 1;
      if (step >= parts) return null;
      return { marks, step: 0, helped: false };
    }
    return { marks, step, helped };
  } catch {
    return null;
  }
}
// Tab merges are commutative, monotonic and idempotent. Old stages can
// improve a medal but never move another player's frontier backwards.
export function mergeBook(a, b) {
  if (!b) return a;
  if (a.marks.length < b.marks.length) return mergeBook(b, a);
  let marks = "";
  for (let i = 0; i < a.marks.length; i++) marks += a.marks[i] === "2" || b.marks[i] === "2" ? "2" : "1";
  if (a.marks.length > b.marks.length || a.step > b.step) return { ...a, marks };
  if (a.step < b.step) return { ...b, marks };
  return { marks, step: a.step, helped: a.helped && b.helped };
}
export function collect(book, id, part, clean) {
  if (!isLevel(id) || !Number.isInteger(part) || !levels[id - 1][part] || typeof clean !== "boolean")
    return book;
  const old = id <= book.marks.length;
  const end = part + 1 === levels[id - 1].length;
  if (old) {
    if (!end || !clean || book.marks[id - 1] === "2") return book;
    return { ...book, marks: book.marks.slice(0, id - 1) + "2" + book.marks.slice(id) };
  }
  if (id !== book.marks.length + 1 || book.step !== part) return book;
  const helped = book.helped || !clean;
  if (!end) return { ...book, step: part + 1, helped };
  return { marks: book.marks + (helped ? "1" : "2"), step: 0, helped: false };
}
export function exportTrail(book) {
  if (!validBook(book)) throw Error("Invalid travel book");
  const { marks, step, helped } = book;
  return JSON.stringify({ format, marks, step, helped });
}
export function importTrail(raw) {
  const x = readBook(raw);
  if (!x || (!x.marks.length && !x.step)) return null;
  const unpacked = JSON.parse(raw);
  if (![format, "BITI-LIGHTS-1"].includes(unpacked.format) || Object.keys(unpacked).length !== 4) return null;
  return x;
}
// After one lantern, revisit only completed stages. A deck empties before
// repeating; prefer missed stars and a different opening action when possible.
export function canRemix(book, id = 1) {
  return book.marks.length >= perWorld && isLevel(id) && id <= book.marks.length;
}
export function remix(book, cards, previous, sample = Math.random()) {
  if (!canRemix(book)) return null;
  let deck = cards.filter((id) => canRemix(book, id));
  if (!deck.length) deck = Array.from({ length: book.marks.length }, (_, i) => i + 1);
  const other = deck.filter((id) => id !== previous?.id);
  const possible = other.length ? other : deck;
  const stars = possible.filter((id) => book.marks[id - 1] === "1");
  const pool = stars.length ? stars : possible;
  const different = pool.filter((id) => levels[id - 1][0].kind !== previous?.kind);
  const options = different.length ? different : pool;
  const id = options[Math.floor(sample * options.length)];
  return { id, remaining: deck.filter((k) => k !== id) };
}
export function stageRun(book, id = nextStop(book), variant = 0, bonus = false) {
  if (bonus && !canRemix(book, id)) throw RangeError("Solve one place and choose a completed level");
  if (!isLevel(id) || id > nextStop(book)) throw RangeError("Stop not unlocked");
  const frontier = id === book.marks.length + 1;
  const p = puzzle(id, frontier ? book.step : 0, frontier ? 0 : variant);
  return { p, s: initial(p), penalty: frontier && book.helped, log: [], bonus };
}
export function secondClue(run) {
  const { p, s, penalty } = run;
  if (!s.solved || !levels[p.id - 1][p.part + 1]) return run;
  const next = puzzle(p.id, p.part + 1, p.variant);
  return { p: next, s: initial(next), penalty: penalty || s.assisted || s.wrong, log: [], bonus: run.bonus };
}
// A child can spin a tile hundreds of times or look at a memory row again.
// Keep the same visible state with a short, independently replayable log.
// First set a tile that will stay open, so compacting the wire cannot
// accidentally solve it on the way to the target configuration.
function wireLog(p, s) {
  if (s.solved) return [];
  const before = s.masks.slice(),
    last = s.last;
  if (last !== null) before[last] = turn(turn(turn(before[last])));
  const open = p.editable.find((k) => before[k] !== p.reference[k]);
  const log = [];
  for (const k of [open, ...p.editable.filter((i) => i !== open)]) {
    for (let x = p.initial[k]; x !== before[k]; x = turn(x)) log.push(k);
  }
  for (let i = 0; i < s.help; i++) log.push("hint");
  if (last !== null) log.push(last);
  return log;
}
export function input(run, key) {
  const s = move(run.p, run.s, key);
  if (s === run.s) return run;
  const log = run.log;
  if (run.p.kind === "wire" && log.length >= 80) return { ...run, s, log: wireLog(run.p, s) };
  if (key === "look" && log.at(-1) === "study" && log.at(-2) === "look")
    return { ...run, s, log: log.slice(0, -1) };
  return { ...run, s, log: [...log, key] };
}
export function note(run) {
  if (!run || run.s.solved) return "";
  const {
    p: { id, variant, part },
    penalty,
    log,
    bonus,
  } = run;
  // At most 96 interactions are replayed on load, never arbitrary state.
  return JSON.stringify({ id, variant, part, penalty, log, bonus });
}
export function resume(book, raw) {
  if (typeof raw !== "string" || !raw || raw.length > 1024) return null;
  try {
    const { id, part, variant, penalty, log, bonus = false } = JSON.parse(raw);
    if (
      !Number.isInteger(variant) ||
      !Number.isInteger(part) ||
      typeof bonus !== "boolean" ||
      (bonus && !canRemix(book, id))
    )
      return null;
    if (
      !isLevel(id) ||
      id > nextStop(book) ||
      !Array.isArray(log) ||
      log.length > 96 ||
      typeof penalty !== "boolean"
    )
      return null;
    const frontier = id === book.marks.length + 1;
    if (frontier && (variant !== 0 || part !== book.step)) return null;
    const p = puzzle(id, part, variant);
    let run = { p, s: initial(p), penalty: penalty || (frontier && book.helped), log: [], bonus };
    for (const k of log) {
      const next = input(run, k);
      if (next === run || next.s.solved) return null;
      run = next;
    }
    return run;
  } catch {
    return null;
  }
}
