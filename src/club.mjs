import {
  thresholds,
  chapterStars,
  sum,
  rankCompare,
  validRun,
  points,
  sequence,
  validDay,
  readReceipt,
  receipt,
} from "./clockwork.mjs";
import { closet, free, validItem, gear, slots, trophies } from "./wardrobe.mjs";
import { updates } from "./express-story.mjs";
import { utcDay } from "./detective.mjs";

const MS = 86400000;
const clampInt = (n, max = 9999999, d = 0) => (Number.isSafeInteger(n) && n >= 0 && n <= max ? n : d);
const dict = (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : {});
const entries = (d, pattern, limit) =>
  Object.fromEntries(
    Object.entries(dict(d))
      .filter(([k, v]) => pattern.test(k) && clampInt(v) > 0)
      .slice(-limit),
  );
const badges = () => Array.from({ length: 3 }, () => Array(8).fill(0));
export const key = "biti.express.2";
export const edition = updates[0].version;
export function calendar(now = new Date()) {
  const day = utcDay(now),
    ix = Math.floor(now.getTime() / MS),
    slot = Math.floor(ix / 15);
  const week = utcDay(new Date((ix - ((ix + 3) % 7)) * MS));
  const next = sequence(slot * 3347 + 7635);
  // Exactly one surprise stop in every 15-day UTC interval. No schedule,
  // notifications, accounts or network. All players see the same train.
  const start = slot * 15 + next(13),
    duration = 2 + next(2);
  const item = (slot + next(7)) % 12;
  const flash = {
    slot: "f" + slot,
    item,
    start: utcDay(new Date(start * MS)),
    duration,
    end: utcDay(new Date((start + duration - 1) * MS)),
    active: ix >= start && ix < start + duration,
  };
  const yesterday = utcDay(new Date((ix - 1) * MS));
  return { day, yesterday, week, month: day.slice(0, 6), monthIndex: now.getUTCMonth(), flash };
}
export function freshProfile() {
  return {
    xp: 0,
    gems: 36,
    lenses: 2,
    vip: false,
    avatar: 9,
    name: 0,
    owned: free.slice(),
    looks: {},
    intro: false,
    mute: false,
    seen: "",
    spin: "",
    spinSlot: 0,
    chapter: badges(),
    paid: {},
    marks: {},
    claimed: {},
    races: [],
    choice: 0,
    boxes: [0, 0, 0],
    daily: { day: "", stars: 0 },
    concert: false,
    teams: [],
  };
}
export function readProfile(raw) {
  const p = freshProfile();
  let data;
  try {
    data = dict(JSON.parse(raw));
  } catch {
    return p;
  }
  for (const k of ["xp", "gems", "lenses"]) p[k] = clampInt(data[k], 99999999, p[k]);
  for (const k of ["vip", "intro", "mute", "concert"]) p[k] = data[k] === true;
  p.avatar = clampInt(data.avatar, 9, 9);
  p.name = clampInt(data.name, 23);
  p.choice = clampInt(data.choice, 2);
  p.seen = data.seen === edition ? edition : "";
  if (Array.isArray(data.teams))
    p.teams = data.teams.slice(-64).filter((s) => {
      const pair = readReceipt(s);
      return pair?.b && pair.a.mode === "pair" && s === receipt(pair.a, pair.b);
    });
  if (validDay(data.daily?.day)) p.daily = { day: data.daily.day, stars: clampInt(data.daily.stars, 5) };

  p.spin = validDay(data.spin) ? data.spin : "";
  p.spinSlot = clampInt(data.spinSlot, 7);
  p.boxes = p.boxes.map((_, i) => clampInt(data.boxes?.[i]));
  if (Array.isArray(data.owned)) p.owned = [...new Set([...free, ...data.owned.filter(validItem)])];
  unlockMedals(p);
  for (let i = 0; i < 10; i++) {
    const look = {};
    for (const slot of slots) {
      const id = data.looks?.[i]?.[slot];
      if (validItem(id) && gear[id].slot === slot && p.owned.includes(id)) look[slot] = id;
    }
    if (Object.keys(look).length) p.looks[i] = look;
  }
  p.chapter = p.chapter.map((a, x) => a.map((_, y) => clampInt(data.chapter?.[x]?.[y], 3)));
  p.paid = entries(data.paid, /^[se]\d{1,2}\.[012]$/, 60);
  p.marks = entries(data.marks, /^\d{8}\.[a-z0-9.-]{1,55}$/, 4000);
  p.claimed = entries(data.claimed, /^[a-z0-9.-]{1,45}$/, 420);
  if (Array.isArray(data.races))
    p.races = data.races
      .filter(validRun)
      .slice(-180)
      .map((x) => ({
        avatar: x.avatar,
        name: x.name,
        ms: x.ms,
        day: x.day,
        mode: x.mode,
        misses: x.misses,
        ...(x.look ? { look: x.look } : {}),
        source: ["friend", "room"].includes(x.source) ? x.source : "local",
        second: x.second === true,
      }));
  return p;
}
export const totalStars = (p, s) => sum(chapterStars(p.chapter)) + sum(chapterStars(s.stars));
export const hasLetter = (p, i) => p.chapter.some((row) => row[i] > 0);
export const allLetters = (p) => thresholds.every((_, i) => hasLetter(p, i));
export const unlocked = (p, s, i) =>
  hasLetter(p, i) || (thresholds[i] <= totalStars(p, s) && (i === 0 || hasLetter(p, i - 1)));
export const available = (p, s) => thresholds.findIndex((_, i) => !hasLetter(p, i) && unlocked(p, s, i));
// Each recommendation is reachable and can advance this particular save.
// After both endings and full mastery, the player becomes the puzzle maker.
export function nextStop(p, s) {
  const letter = available(p, s);
  if (letter >= 0) return { kind: "episode", index: letter };
  if (allLetters(p) && !p.concert) return { kind: "party" };
  const story = chapterStars(s.stars);
  const open = !story[s.last] ? s.last : story.indexOf(0);
  if (open >= 0) return { kind: "continue", index: open };
  if (!s.end) return { kind: "ending" };
  const cards = chapterStars(p.chapter);
  const best = [...story, ...cards].map((x) => x || 6);
  const min = Math.min(...best);
  if (min === 5) return { kind: "press" };
  const index = best.indexOf(min);
  const target = Math.max(3, min + 1);
  return index < story.length
    ? { kind: "continue", index, target }
    : { kind: "episode", index: index - story.length, target };
}
export const levelInfo = (p) => {
  const step = 120;
  return {
    level: 1 + Math.floor(p.xp / step),
    step,
    within: p.xp % step,
    rank: Math.min(5, Math.floor(p.xp / (step * 3))),
  };
};
function unlockMedals(p) {
  for (const t of trophies)
    if (
      ((t.level && levelInfo(p).level >= t.level) || (t.vip && p.vip) || (t.concert && p.concert)) &&
      !p.owned.includes(t.id)
    )
      p.owned.push(t.id);
}
export function add(p, reward) {
  const before = levelInfo(p).level;
  const n = p.owned.length;
  for (const key of ["xp", "gems", "lenses"])
    if (reward[key]) p[key] = Math.min(99999999, p[key] + reward[key]);
  if (reward.item && validItem(reward.item) && !p.owned.includes(reward.item)) p.owned.push(reward.item);
  unlockMedals(p);
  const level = levelInfo(p).level;
  const prizes = p.owned.slice(n).filter((id) => id !== reward.item);
  return { ...reward, ...(level > before ? { level } : {}), ...(prizes.length ? { bonuses: prizes } : {}) };
}
export function playConcert(p) {
  if (!allLetters(p) || p.concert) return null;
  p.concert = true;
  return add(p, { xp: 120, gems: 25, item: "maestro" });
}
function mark(p, cal, what) {
  const key = cal.day + "." + what;
  if (p.marks[key]) return false;
  p.marks[key] = 1;
  return true;
}
function awardCase(p, tag, mode, base) {
  const id = tag + "." + mode,
    old = p.paid[id] || 0;
  if (base <= old) return null;
  p.paid[id] = base;
  return add(p, {
    xp: (old === 0 ? 20 + 15 * mode : 0) + (base - old) * 10,
    gems: (old === 0 ? 5 + 3 * mode : 0) + (base - old) * 2,
  });
}
export function migrate(p, score) {
  for (const [mode, row] of score.stars.entries())
    row.forEach((base, i) => awardCase(p, "s" + i, mode, base));
  return p;
}
// Markers for free daily and seasonal activities are bounded. Permanent
// story rewards have their own high-water marks and cannot be reclaimed.
export function compact(p, cal) {
  const lower = [cal.week, cal.month + "01", cal.flash.start].sort()[0];
  for (const k of Object.keys(p.marks)) if (k.slice(0, 8) < lower) delete p.marks[k];
}
export function finishCase(p, cal, { kind, index = 0, mode = 0, base, tag = "" }) {
  const k =
    kind === "story"
      ? "s" + index
      : kind === "chapter"
        ? "e" + index
        : kind === "festival"
          ? "festival"
          : kind === "flash"
            ? "flash"
            : kind;
  if (kind === "chapter") p.chapter[mode][index] = Math.max(p.chapter[mode][index], base);
  if (kind === "day" && tag !== cal.day) return null;
  mark(p, cal, "case-" + k);
  if (base === 3) mark(p, cal, "clean-" + k);
  if (mode > 0) mark(p, cal, "hard-" + k);
  if (kind === "story" || kind === "chapter") return awardCase(p, k, mode, base);
  if (kind === "day")
    p.daily = {
      day: cal.day,
      stars: Math.max(p.daily.day === cal.day ? p.daily.stars : 0, base + (base === 3 ? mode : 0)),
    };
  if (!mark(p, cal, "pay-" + k)) return null;
  return add(p, { xp: 20 + base * 5 + 10 * mode, gems: 4 + base + 2 * mode });
}
export function recordRun(p, cal, run, source = "local", second = false) {
  if (!validRun(run)) return null;
  // Keep each day's actual podium. A long series of slower attempts or
  // re-opened tickets must not evict a better result from earlier that day.
  const same = (x) => x.day === run.day && x.mode === run.mode && x.second === second;
  const rows = [...p.races.filter(same), { ...run, source, second }];
  const best = leaders({ races: rows }, run.day, run.mode, second);
  const rest = p.races.filter((x) => !same(x));
  if (rest.length + best.length > 180) rest.sort((a, b) => Number(a.day) - Number(b.day));
  p.races = [...rest.slice(best.length - 180), ...best];
  // Active rooms keep their opening date for the board and expire within
  // an hour. If play crosses UTC midnight, reward the day of completion
  // once. Imported scores and old solo tickets remain ineligible.
  const rollover = source === "room" && run.day === cal.yesterday;
  if (source === "friend" || (run.day !== cal.day && !rollover)) return null;
  mark(p, cal, "race-" + run.mode);
  if (run.mode === "race") {
    if (run.misses === 0) mark(p, cal, "perfectrace");
    if (points(run) >= 2900) mark(p, cal, "gold");
    if (run.ms <= 90000 && run.misses <= 1) mark(p, cal, "fast");
  }
  if (!mark(p, cal, "pay-rank-" + run.mode)) return null;
  return add(p, { xp: 40 + (run.misses === 0 ? 20 : 0), gems: run.mode === "pair" ? 15 : 10 });
}
export function leaders(p, day, mode = "race", second = false) {
  const rows = p.races
    .filter((x) => x.day === day && x.mode === mode && x.second === second)
    .sort(rankCompare);
  return rows
    .filter((x, i) => rows.findIndex((y) => y.avatar === x.avatar && y.name === x.name) === i)
    .slice(0, 12);
}
export function pairResult(p, a, b) {
  if (!b || a.mode !== "pair" || b.mode !== "pair" || a.day !== b.day || !validRun(a) || !validRun(b))
    return false;
  const value = receipt(a, b);
  if (p.teams.includes(value)) return false;
  const prefix = "run-p" + a.day + "-";
  const same = p.teams.filter((code) => code.startsWith(prefix));
  const other = p.teams.filter((code) => !code.startsWith(prefix));
  const best = pairs({ teams: [...same, value] }, a.day).map((x) => receipt(x.a, x.b));
  if (other.length + best.length > 64) other.sort();
  p.teams = [...other.slice(best.length - 64), ...best];
  return true;
}
export function pairs(p, day) {
  const actor = (x) => x.name + 24 * x.avatar;
  const all = p.teams
    .map(readReceipt)
    .filter((i) => i?.b && i.a.day === day)
    .map(({ a, b }) => ({
      group: [actor(a), actor(b)].sort().join("-"),
      a,
      b,
      ms: a.ms + b.ms,
      misses: a.misses + b.misses,
      score: points(a) + points(b),
    }))
    .sort((a, b) => b.score - a.score || a.misses - b.misses || a.ms - b.ms);
  return all.filter((x, i) => all.findIndex((q) => x.group === q.group) === i).slice(0, 12);
}
export const spinGifts = [
  { gems: 8 },
  { xp: 55 },
  { lenses: 2 },
  { gems: 14 },
  { xp: 100 },
  { gems: 25 },
  { gems: 40, lenses: 2 },
  { gems: 75, xp: 120 },
];
export const odds = [28, 22, 16, 12, 9, 7, 4, 2];
export function spin(p, cal, n) {
  if (p.spin >= cal.day || !Number.isInteger(n) || n < 0 || n > 99) return null;
  let i = 0;
  while (n >= odds[i]) {
    n -= odds[i];
    i++;
  }
  p.spin = cal.day;
  p.spinSlot = i;
  return add(p, spinGifts[i]);
}
export function boxes(p) {
  // Display exactly what is inside. Rotation advances on purchase, not
  // refresh. No blinds, purchases with cash, exchanges, retries or duplicates.
  return [
    ["coat", "neck"],
    ["hat", "eyes"],
    ["voice", "coat", "eyes", "neck", "hat"],
  ].map((pool, i) => {
    const key = pool[p.boxes[i] % pool.length];
    const choices = closet.filter((x) => pool.includes(x.slot) && x.cost && !p.owned.includes(x.id));
    const found = choices.find((x) => x.slot === key) ?? choices[0];
    if (!found) return null;
    const prize = { item: found.id, xp: [30, 50, 85][i], gems: [2, 3, 5][i], lenses: [0, 1, 2][i] };
    return { cost: found.cost + [3, 6, 10][i], reward: prize, id: "box-" + i + "-" + found.id, index: i };
  });
}
export function offer(p, id) {
  if (validItem(id) && gear[id].cost && !p.owned.includes(id))
    return { id, cost: gear[id].cost, reward: { item: id } };
  if (id === "lens") return { id, cost: 8, reward: { lenses: 3 } };
  if (id === "vip" && !p.vip) return { id, cost: 75, reward: { item: "royal" } };
  return boxes(p).find((b) => b && b.id === id) || null;
}
export function purchase(p, id) {
  const deal = offer(p, id);
  if (!deal || deal.cost > p.gems) return null;
  p.gems -= deal.cost;
  if (id === "vip") p.vip = true;
  if (deal.index != null) p.boxes[deal.index]++;
  return add(p, deal.reward);
}
export function equip(p, id) {
  if (!validItem(id) || !p.owned.includes(id)) return false;
  (p.looks[p.avatar] ??= {})[gear[id].slot] = id;
  return true;
}
export const useLens = (p) => (p.vip ? true : p.lenses > 0 ? (p.lenses--, true) : false);
export function missions(p, cal, tr) {
  const d = cal.day,
    w = cal.week,
    m = cal.month + "01",
    f = cal.flash;
  const keys = Object.keys(p.marks).filter((x) => x.slice(0, 8) <= d);
  const count = (start, pattern, days = false) => {
    const hits = keys.filter((x) => x.slice(0, 8) >= start && pattern.test(x.slice(9)));
    return days ? new Set(hits.map((x) => x.slice(0, 8))).size : hits.length;
  };
  const card = (period, tag, title, have, target, reward, action) => {
    // A Monday may also be the first day of a month. The period is part of the identity.
    const key = period + "-" + tag + "-" + { d, w, m, f: f.slot }[period];
    // 1 = advertised reward, 2 = duplicate outfit converted to XP. Ownership
    // changes on claim, so it must not change the receipt retrospectively.
    const converted =
      !!reward.item && (p.claimed[key] ? p.claimed[key] === 2 : p.owned.includes(reward.item));
    return {
      key,
      period,
      title,
      have: Math.min(have, target),
      target,
      reward: converted ? { gems: reward.gems, xp: 120 } : reward,
      action,
      converted,
      claimed: !!p.claimed[key],
    };
  };
  const daily = [
    [
      tr(
        "Correio sem rasura · vença sem errar nem usar dica",
        "Spotless stamp · solve without a miss or hint",
      ),
      /^clean-/,
      "story",
    ],
    [
      tr("Vizinho misterioso · resolva o caso do dia", "Mystery neighbour · solve the daily case"),
      /^case-day$/,
      "day",
    ],
    [
      tr("Fora de hora · abra um relógio da temporada", "Bad timing · open a season watch"),
      /^case-festival$/,
      "festival",
    ],
    [
      tr(
        "Sem rodinhas · resolva em Detetive ou Perito",
        "Training wheels off · solve on Detective or Expert",
      ),
      /^hard-/,
      "level",
    ],
  ][Math.floor(Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6)) / MS) % 4];
  const ranked = [
    [tr("Trio de ouro · 3.000 pontos na corrida", "Golden trio · score 3,000 in a race"), /^perfectrace$/],
    [
      tr("A todo vapor · até 90 s e no máximo 1 erro", "Full steam · finish in 90 s with at most 1 miss"),
      /^fast$/,
    ],
    [tr("Pé na tábua · 2.900 pontos na corrida", "Pedal down · score 2,900 in a race"), /^gold$/],
  ][Number(d) % 3];
  const list = [
    card(
      "d",
      "case",
      tr("Resolva um caso", "Solve a case"),
      count(d, /^case-/),
      1,
      { xp: 30, gems: 6 },
      "story",
    ),
    card(
      "d",
      "race",
      tr("Termine uma corrida", "Finish a race"),
      count(d, /^race-race/),
      1,
      { gems: 10 },
      "race",
    ),
    card("d", "daily", daily[0], count(d, daily[1]), 1, { xp: 20, gems: 7 }, daily[2]),
    card("d", "podium", ranked[0], count(d, ranked[1]), 1, { gems: 12, xp: 45 }, "race"),
    card(
      "w",
      "pair",
      tr("Duas mãos · complete seu trecho em dupla", "Team spirit · finish your co-op leg"),
      count(w, /^race-pair$/),
      1,
      { gems: 13, xp: 45 },
      "pair",
    ),
    card(
      "w",
      "clean",
      tr("Quatro casos de primeira, sem dica", "Four mysteries first try, no hints"),
      count(w, /^clean-/),
      4,
      { gems: 24, xp: 60 },
      "story",
    ),
    card(
      "w",
      "race",
      tr("Corra em 3 dias diferentes", "Race on 3 different days"),
      count(w, /^race-race/, true),
      3,
      { gems: 30, lenses: 3 },
      "race",
    ),
    card(
      "w",
      "podium",
      tr("Na mosca · corra sem erro em 2 dias", "Bullseye · race without misses on 2 days"),
      count(w, /^perfectrace$/, true),
      2,
      { gems: 35, xp: 90 },
      "race",
    ),
    card(
      "m",
      "podium",
      tr("Pódio · 2.900 pontos na corrida em 5 dias", "Podium · score 2,900 on 5 days"),
      count(m, /^gold$/, true),
      5,
      { gems: 90, xp: 180 },
      "race",
    ),
    card(
      "m",
      "episode",
      tr("Resolva o caso da temporada", "Solve the season case"),
      count(m, /^case-festival/),
      1,
      { item: "season" + cal.monthIndex, gems: 15 },
      "festival",
    ),
    card(
      "m",
      "racer",
      tr("Corra em 7 dias diferentes", "Race on 7 different days"),
      count(m, /^race-race/, true),
      7,
      { gems: 80, xp: 120 },
      "race",
    ),
    card(
      "m",
      "hard",
      tr("Resolva em Detetive ou Perito", "Solve on Detective or Expert"),
      count(m, /^hard-/),
      8,
      { gems: 50, xp: 150 },
      "level",
    ),
  ];
  if (f.active)
    list.unshift(
      card(
        "f",
        "signal",
        tr("Abra o correio-relâmpago", "Open the flash mail"),
        count(f.start, /^case-flash/),
        1,
        { item: "flash" + f.item, gems: 12 },
        "flash",
      ),
    );
  return list;
}
export function claim(p, cal, key) {
  const task = missions(p, cal, (pt) => pt).find((x) => x.key === key);
  if (!task || task.claimed || task.have < task.target) return null;
  p.claimed[key] = task.converted ? 2 : 1;
  return add(p, task.reward);
}
