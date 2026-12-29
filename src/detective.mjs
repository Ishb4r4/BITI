// This layer owns guesses. Nothing from the URL is rendered as text.
import { readMystery } from "./whodunit.mjs";
import { solution, evidence, deckIds } from "./night-cases.mjs";
const valid = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;
export const sameParty = (a, b) => a.length === b.length && a.every((id) => b.includes(id));
export function toggle(items, id, limit) {
  if (items.includes(id)) return items.filter((x) => x !== id);
  return [...items, id].slice(-limit);
}
export const utcDay = (now = new Date()) => now.toISOString().slice(0, 10).replaceAll("-", "");
export function readRoute(raw, book, last = 0) {
  const value = raw.replace(/^#/, "");
  if (!value || value === "story") return { mode: "story", index: valid(last, 11) ? last : 0 };
  if (value === "story-1") return { mode: "story", index: 0 };
  if (/^case-([1-9]|1[012])$/.test(value)) return { mode: "story", index: Number(value.slice(5)) - 1 };
  if (value === "today" || /^day-\d{8}$/.test(value)) {
    const day = value === "today" ? utcDay() : value.slice(4);
    try {
      return { mode: "day", index: 10, day, data: book.daily(Number(day)) };
    } catch {}
  }
  const custom = value.startsWith("ink-") ? readMystery(value) : null;
  if (custom) return { mode: "ink", index: 6, data: custom };
  const data = book.read(value);
  if (data) return { mode: "trap", index: 11, data };
  return { mode: "story", index: 0, invalid: true };
}
export const plots = (tr) => [
  [
    tr("Quem pegou a lua?", "Who stole the moon?"),
    "moon",
    tr("“A janela estava tão vazia.”", "“The window looked so empty.”"),
  ],
  [
    tr("Quem soltou os grilos?", "Who let the crickets out?"),
    "bell",
    tr("“A banda perdeu o trem. Precisávamos de música.”", "“The band missed the train. We needed music.”"),
  ],
  [
    tr("Quem levou a coroa?", "Who took the crown?"),
    "crown",
    tr("“Cabia tão bem no abacaxi.”", "“It fit the pineapple perfectly.”"),
  ],
  [
    tr("Quem adiantou o relógio?", "Who sped up the clock?"),
    "clock",
    tr("“Se chegar amanhã, já é meu aniversário.”", "“If tomorrow gets here, it’s my birthday.”"),
  ],
];
export function bonus(c, tr) {
  if (c.mode === "ink") {
    const [title, prop, confession] = plots(tr)[c.data.prompt];
    return {
      ...c.data,
      title,
      prop,
      confession,
      station: tr("Caso de um amigo", "A friend’s case"),
      hook:
        (c.data.count === 1 ? tr("Um culpado. ", "One culprit. ") : tr("Dois culpados. ", "Two culprits. ")) +
        (c.data.lies === 1
          ? tr("Uma fala é falsa.", "One statement is false.")
          : tr("Duas falas são falsas.", "Two statements are false.")),
      next: tr("Agora escolha quem vai mentir no seu caso.", "Now you get to choose who lies in your case."),
    };
  }
  const { tape, lies, count } = c.data;
  const daily = c.mode === "day";
  const date = daily ? c.day.slice(0, 4) + "·" + c.day.slice(4, 6) + "·" + c.day.slice(6) : "";
  return {
    kind: "tape",
    count,
    lies,
    tape,
    cast: deckIds,
    prop: daily ? "calendar" : "ticket",
    title: daily ? tr("Caso do dia", "Daily case") : tr("Quem armou essa?", "Who set the trap?"),
    station: daily ? date : tr("Bilhete secreto", "Secret pass"),
    hook:
      (count === 1
        ? tr("Encontre quem viajou. ", "Find the passenger. ")
        : tr("Encontre a dupla. ", "Find both passengers. ")) +
      (lies === 1
        ? tr("Uma batida foi trocada.", "One beat was changed.")
        : tr("Duas batidas foram trocadas.", "Two beats were changed.")),
    confession: daily
      ? tr("“Amanhã eu pego o ônibus.”", "“I’m taking the bus tomorrow.”")
      : tr("“Anotei tudo a lápis. Inclusive a mentira.”", "“I wrote in pencil. Even the fibs.”"),
    next: daily
      ? tr("Uma nova partida chega às 00h00 UTC.", "A new case arrives at midnight UTC.")
      : tr("Sua vez de preparar um bilhete falso.", "Your turn to doctor a ticket."),
  };
}
export function newGuess() {
  return {
    ids: [],
    marks: [],
    misses: 0,
    hints: 0,
    photo: 0,
    solved: false,
    fail: "",
    seen: false,
    review: false,
  };
}
export function inspect(c, book, guess, level) {
  const full = guess.ids.length === c.count;
  const manual = level > 0 && c.kind !== "photo";
  const ready = full && (!manual || guess.marks.length === c.lies);
  const rows = full ? evidence(c, book, guess.ids) : [];
  const clashes = rows.flatMap((r, i) => (r.bad ? [i] : []));
  const right =
    full &&
    (c.kind === "photo"
      ? sameParty(
          guess.ids,
          clashes.map((i) => c.cast[i]),
        )
      : clashes.length === c.lies);
  const proven = ready && right && (!manual || sameParty(guess.marks, clashes));
  return { full, manual, ready, rows, clashes, right, proven };
}
export function accuse(c, book, guess, level) {
  if (guess.solved) return guess;
  const test = inspect(c, book, guess, level);
  if (!test.ready) return guess;
  if (test.proven) return { ...guess, solved: true, fail: "", review: false };
  const fail = test.right ? "pins" : "people";
  return {
    ...guess,
    misses: guess.misses + 1,
    fail,
    seen: false,
    ...(level === 2 ? { ids: [], marks: [], photo: 0, seen: false } : {}),
  };
}
export function rating(guess) {
  return guess.solved ? 1 + Number(guess.hints === 0) + Number(guess.misses === 0) : 0;
}
export function clue(c, book, guess) {
  const truth = solution(c, book);
  if (guess.hints >= 3) return { kind: "answer", truth };
  const i = truth.wrong[0];
  if (guess.hints === 2) {
    const excluded =
      c.cast.find((id) => guess.ids.includes(id) && !truth.ids.includes(id)) ??
      c.cast.find((id) => !truth.ids.includes(id));
    return { kind: "exclude", excluded };
  }
  return { kind: c.kind, i, truth };
}
export const freshScore = () => ({
  stars: Array.from({ length: 3 }, () => Array(12).fill(0)),
  level: 0,
  last: 0,
  day: "",
  daily: 0,
  language: "",
  end: "",
  repaired: [],
});
export function loadScore(text) {
  const saved = freshScore();
  try {
    const data = JSON.parse(text);
    if (!data || typeof data !== "object") return saved;
    if (["pt", "en"].includes(data.language)) saved.language = data.language;
    if (valid(data.level, 2)) saved.level = data.level;
    if (valid(data.last, 11)) saved.last = data.last;
    if (typeof data.day === "string" && /^\d{8}$/.test(data.day) && valid(data.daily, 3)) {
      saved.day = data.day;
      saved.daily = data.daily;
    }
    if (["share", "stay"].includes(data.end)) saved.end = data.end;
    if (Array.isArray(data.repaired))
      saved.repaired = [2, 5, 7, 10, 11].filter((i) => data.repaired.includes(i));
    saved.stars.forEach((scores, i) =>
      scores.forEach((_, k) => {
        const v = data.stars?.[i]?.[k];
        if (valid(v, 3)) scores[k] = v;
      }),
    );
  } catch {}
  return saved;
}
// Each tab can have its own case open. Progress only ever increases.
export function mergeWins(dest, other) {
  dest.stars.forEach((row, i) =>
    row.forEach((n, j) => {
      row[j] = Math.max(n, other.stars[i][j]);
    }),
  );
  if (other.day > dest.day) {
    dest.day = other.day;
    dest.daily = other.daily;
  } else if (other.day === dest.day) dest.daily = Math.max(other.daily, dest.daily);
  if (!dest.end) dest.end = other.end;
  dest.repaired = [...new Set([...dest.repaired, ...other.repaired])].sort((a, b) => a - b);
  return dest;
}
export function record(score, route, reward, now = utcDay()) {
  if (route.mode === "story") {
    const row = score.stars[score.level];
    row[route.index] = Math.max(row[route.index], reward);
    score.last = Math.min(11, route.index + 1);
  } else if (route.mode === "day" && route.day === now) {
    score.daily = Math.max(score.day === now ? score.daily : 0, reward);
    score.day = route.day;
  }
}
export const best = (score) => score.stars[0].map((_, i) => Math.max(...score.stars.map((row) => row[i])));
