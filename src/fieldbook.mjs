// A mark is the best result for one whole level. The ceiling is the best
// score still possible for the unfinished level. Each clue can only lower it.
import { total, perWorld, isLevel, levels, puzzle, move, initial, turn, award, potential } from "./trail.mjs";
export const oldTrailKey = "biti.lights.1";
export const priorTrailKey = "biti.lights.2";
// One fresh start for the redesigned investigation. An old tab may
// still be saving. No read or write by either version can reset the other.
export const previousTrailKey = "biti.lights.3";
export const legacyKeys = [oldTrailKey, priorTrailKey, previousTrailKey];
export const trailKey = "biti.lights.4";
export const tripKey = "biti.lights.session.4";
const archiveFormat = "BITI-LIGHTS-3";
const format = "BITI-LIGHTS-4";
const isScore = (x) => Number.isInteger(x) && x >= 1 && x <= 3;
export const empty = () => ({ marks: "", step: 0, ceiling: 3 });
export const nextStop = (book) => Math.min(book.marks.length + 1, total);
export const cleanStops = (book) => book.marks.split("3").length - 1;
export const starCount = (book, world) => {
  const start = world === undefined ? 0 : world * perWorld;
  const marks = world === undefined ? book.marks : book.marks.slice(start, start + perWorld);
  let n = 0;
  for (const digit of marks) n += Number(digit);
  return n;
};
export function missingStar(book, world) {
  const start = world === undefined ? 0 : world * perWorld;
  const marks = world === undefined ? book.marks : book.marks.slice(start, start + perWorld);
  const first = marks.indexOf("1");
  const index = first === -1 ? marks.indexOf("2") : first;
  return index === -1 ? null : start + index + 1;
}
export function validBook(x) {
  return Boolean(
    x &&
    typeof x.marks === "string" &&
    x.marks.length <= total &&
    !/[^123]/.test(x.marks) &&
    Number.isInteger(x.step) &&
    x.step >= 0 &&
    x.step < (levels[x.marks.length]?.length || 1) &&
    isScore(x.ceiling) &&
    (x.step > 0 || x.ceiling === 3),
  );
}
// The two earlier releases wrote 1 for solved (no breakdown) and 2 for
// a perfect result. Their keys stay read-only, including while tabs coexist.
function upgrade(x, oldest) {
  const { marks, step, helped } = x;
  if (
    typeof marks !== "string" ||
    marks.length > 120 ||
    /[^12]/.test(marks) ||
    typeof helped !== "boolean" ||
    !Number.isInteger(step) ||
    step < 0 ||
    (!step && helped)
  )
    return null;
  const id = marks.length + 1;
  const width = oldest
    ? id === 120
      ? 4
      : id >= 90 && id % 10 === 0
        ? 3
        : id >= 20 && id % 10 === 0
          ? 2
          : 1
    : id > 120
      ? 1
      : levels[id - 1].length;
  if (step >= width) return null;
  // Oldest multipart checkpoints used different stops. 2.4 had the same
  // clue counts as 2.5. Keep its progress, without inventing a clean run.
  return { marks: marks.replaceAll("2", "3"), step: oldest ? 0 : step, ceiling: oldest || !helped ? 3 : 1 };
}
export function readBook(raw, source = trailKey) {
  if (typeof raw !== "string" || raw.length > 320) return null;
  try {
    const x = JSON.parse(raw);
    if (!x || typeof x !== "object" || Array.isArray(x)) return null;
    // A file's edition must match its storage slot. Only the archive
    // reader is allowed to recognise an earlier edition.
    const oldest = source === oldTrailKey || source === true;
    const expected = oldest
      ? "BITI-LIGHTS-1"
      : source === priorTrailKey
        ? "BITI-LIGHTS-2"
        : source === previousTrailKey
          ? archiveFormat
          : format;
    if (x.format !== undefined && x.format !== expected) return null;
    if (oldest || source === priorTrailKey) return upgrade(x, oldest);
    if (!validBook(x)) return null;
    const { marks, step, ceiling } = x;
    return { marks, step, ceiling };
  } catch {
    return null;
  }
}
// Replays, imports and simultaneous tabs can only improve a result.
export function mergeBook(a, b) {
  if (!b) return a;
  const lead =
    a.marks.length !== b.marks.length
      ? a.marks.length > b.marks.length
        ? a
        : b
      : a.step !== b.step
        ? a.step > b.step
          ? a
          : b
        : a.ceiling >= b.ceiling
          ? a
          : b;
  let marks = "";
  for (let i = 0; i < lead.marks.length; i++) marks += Math.max(a.marks[i] || 0, b.marks[i] || 0);
  return { ...lead, marks };
}
export const scoreOf = (run) => Math.min(run.ceiling, award(run.s));
// Preview the real transition without changing the puzzle or its input log.
export const afterHelp = (run, key) => Math.min(run.ceiling, potential(move(run.p, run.s, key)));
export function collect(book, id, part, score) {
  if (!isLevel(id) || !Number.isInteger(part) || !levels[id - 1][part] || !isScore(score)) return book;
  const end = part + 1 === levels[id - 1].length;
  if (id <= book.marks.length) {
    if (!end || score <= Number(book.marks[id - 1])) return book;
    return { ...book, marks: book.marks.slice(0, id - 1) + score + book.marks.slice(id) };
  }
  if (id !== book.marks.length + 1 || book.step !== part) return book;
  const ceiling = Math.min(book.ceiling, score);
  if (!end) return { ...book, step: part + 1, ceiling };
  return { ...empty(), marks: book.marks + ceiling };
}
export function exportTrail(book, archive = false) {
  if (!validBook(book)) throw Error("Invalid travel book");
  const { marks, step, ceiling } = book;
  return JSON.stringify({ format: archive ? archiveFormat : format, marks, step, ceiling });
}
export function importTrail(raw, currentOnly = false) {
  if (typeof raw !== "string" || raw.length > 320) return null;
  let saved;
  try {
    saved = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!saved || typeof saved !== "object" || Object.keys(saved).length !== 4) return null;
  const edition = ["BITI-LIGHTS-1", "BITI-LIGHTS-2", archiveFormat, format].indexOf(saved.format);
  if (edition === -1 || (currentOnly && saved.format !== format)) return null;
  const x = readBook(raw, legacyKeys[edition] || trailKey);
  return x && (x.marks.length || x.step) ? x : null;
}
// A remix draws only finished levels, favoring the most room to improve.
export function canRemix(book, id = 1) {
  return book.marks.length >= perWorld && isLevel(id) && id <= book.marks.length;
}
export function remix(book, cards, previous, sample = Math.random()) {
  if (!canRemix(book)) return null;
  let deck = cards.filter((id) => canRemix(book, id));
  if (!deck.length) deck = Array.from({ length: book.marks.length }, (_, i) => i + 1);
  const other = deck.filter((id) => id !== previous?.id);
  const possible = other.length ? other : deck;
  const best = Math.min(...possible.map((id) => Number(book.marks[id - 1])));
  const pool = possible.filter((id) => Number(book.marks[id - 1]) === best);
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
  return { p, s: initial(p), ceiling: frontier ? book.ceiling : 3, log: [], bonus };
}
export function secondClue(run) {
  const { p, s } = run;
  if (!s.solved || !levels[p.id - 1][p.part + 1]) return run;
  const next = puzzle(p.id, p.part + 1, p.variant);
  return {
    p: next,
    s: initial(next),
    ceiling: scoreOf(run),
    log: [],
    bonus: run.bonus,
    ...(run.reel ? { reel: true } : {}),
  };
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
// Save the next actionable clue at the moment of success. A reload while
// the feedback is visible must resume at the same place as pressing Next.
// Keep a paused investigation alongside the replay until it is over.
export function tripNote(run, paused) {
  const active = note(run?.s.solved ? secondClue(run) : run);
  const prior = note(paused);
  return active && prior ? JSON.stringify([prior, active]) : active || prior;
}
export function openTrip(book, raw) {
  if (typeof raw !== "string" || raw[0] !== "[") return { run: resume(book, raw), paused: null };
  try {
    if (raw.length <= 2400) {
      const pair = JSON.parse(raw);
      if (pair.length === 2) {
        const original = resume(book, pair[0]);
        const replay = resume(book, pair[1]);
        const paused = original?.p.id === book.marks.length + 1 ? original : null;
        if (replay && replay.p.id <= book.marks.length) return { run: replay, paused };
        return { run: paused, paused: null };
      }
    }
  } catch {
    /* A corrupt session can't invalidate the saved journey. */
  }
  return { run: null, paused: null };
}
export function note(run) {
  if (!run || run.s.solved) return "";
  const {
    p: { id, variant, part },
    ceiling,
    log,
    bonus,
  } = run;
  // At most 96 interactions are replayed on load, never arbitrary state.
  return JSON.stringify({
    id,
    variant,
    part,
    ceiling,
    log,
    bonus,
    shown: run.s.shown,
    ...(run.reel ? { reel: true } : {}),
  });
}
export function resume(book, raw) {
  if (typeof raw !== "string" || !raw || raw.length > 1024) return null;
  try {
    const { id, part, variant, ceiling, log, bonus = false, shown = false, reel = false } = JSON.parse(raw);
    if (
      !Number.isInteger(variant) ||
      !Number.isInteger(part) ||
      typeof bonus !== "boolean" ||
      typeof reel !== "boolean" ||
      (reel && (bonus || !isLevel(id) || Math.ceil(id / perWorld) * perWorld > book.marks.length)) ||
      (bonus && !canRemix(book, id))
    )
      return null;
    if (
      !isLevel(id) ||
      id > nextStop(book) ||
      !Array.isArray(log) ||
      log.length > 96 ||
      !isScore(ceiling) ||
      (part === 0 && ceiling !== 3) ||
      typeof shown !== "boolean"
    )
      return null;
    const frontier = id === book.marks.length + 1;
    if (frontier && (variant !== 0 || part !== book.step)) return null;
    const p = puzzle(id, part, variant);
    let run = {
      p,
      s: initial(p),
      ceiling: frontier ? Math.min(ceiling, book.ceiling) : ceiling,
      log: [],
      bonus,
      ...(reel ? { reel: true } : {}),
    };
    for (const k of log) {
      const next = input(run, k);
      if (next === run || next.s.solved) return null;
      run = next;
    }
    // A condensed wire log can omit a Show from before the last rotation.
    if (shown && !run.s.shown) {
      if (p.kind !== "wire" || !run.s.assisted) return null;
      run = { ...run, s: { ...run.s, shown: true } };
    }
    return run;
  } catch {
    return null;
  }
}
