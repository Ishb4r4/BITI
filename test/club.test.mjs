import test from "node:test";
import assert from "node:assert/strict";
import {
  calendar,
  freshProfile,
  readProfile,
  migrate,
  missions,
  finishCase,
  recordRun,
  leaders,
  claim,
  spin,
  odds,
  spinGifts,
  offer,
  boxes,
  purchase,
  equip,
  useLens,
  totalStars,
  unlocked,
  available,
  nextStop,
  add,
  compact,
  allLetters,
  playConcert,
  levelInfo,
} from "../src/club.mjs";
import { freshScore } from "../src/detective.mjs";
import {
  closet,
  gear,
  wearing,
  free,
  outfitCode,
  decodeLook,
  validLook,
  trophies,
} from "../src/wardrobe.mjs";
import { portrait } from "../web/night-faces.js";
import { nightCue } from "../web/night-audio.js";
const cal = (s) => calendar(new Date(s + "T18:50:00Z"));
const stamp = (s) =>
  Date.parse(s.slice(0, 4) + "-" + s.slice(4, 6) + "-" + s.slice(6) + "T00:00:00Z") / 86400000;
const now = cal("2026-12-25");
const tr = (a) => a;
const cycle = (p) => readProfile(JSON.stringify(p));
const play = (p, kind, mode = 0, base = 3, index = 0, date = now) =>
  finishCase(p, date, { kind, index, mode, base, tag: date.day });
const lap = (props = {}) => ({
  day: now.day,
  mode: "race",
  avatar: 9,
  name: 2,
  ms: 45230,
  misses: 0,
  ...props,
});

test("The first star opens Car 13, letters come in order and the full track totals exactly 100", () => {
  const p = freshProfile(),
    s = freshScore();
  assert.equal(totalStars(p, s), 0);
  assert.equal(available(p, s), -1);
  assert.equal(unlocked(p, s, 0), false);
  assert.equal(playConcert(p), null);
  s.stars[0][0] = 1;
  assert.equal(unlocked(p, s, 0), true);
  for (const r of s.stars) r.fill(3);
  migrate(p, s);
  const prior = JSON.stringify(p);
  migrate(p, s);
  assert.equal(JSON.stringify(p), prior);
  assert.equal(totalStars(p, s), 60);
  for (let i = 0; i < 8; i++) {
    assert.equal(available(p, s), i);
    assert.ok(unlocked(p, s, i));
    assert.equal(unlocked(p, s, i + 1), false);
    const r = play(p, "chapter", 2, 3, i);
    assert.equal(r.gems, 17);
    assert.equal(play(p, "chapter", 2, 3, i), null);
    assert.equal(totalStars(p, s), 60 + 5 * (i + 1));
  }
  assert.equal(available(p, s), -1);
  assert.ok(allLetters(p));
  assert.equal(playConcert(p).item, "maestro");
  assert.equal(playConcert(p), null);
  assert.ok(cycle(p).owned.includes("maestro"));
  assert.equal(totalStars(cycle(p), s), 100);
});
test("Base improvements pay only the new delta, a harder first clear pays more, and a one-day case remembers Master stars", () => {
  const p = freshProfile();
  const a = play(p, "story", 0, 1),
    b = play(p, "story", 0, 3);
  const q = freshProfile(),
    c = play(q, "story", 0, 3);
  assert.equal(a.gems + b.gems, c.gems);
  assert.equal(a.xp + b.xp, c.xp);
  const d = play(p, "story", 1, 3),
    e = play(p, "story", 2, 3);
  assert.ok(d.xp > c.xp && e.xp > d.xp);
  assert.ok(d.gems > c.gems && e.gems > d.gems);
  assert.equal(play(p, "story", 2, 1), null);
  const prev = cal("2026-12-24");
  const before = Object.keys(p.marks).length;
  assert.equal(finishCase(p, now, { kind: "day", tag: prev.day, mode: 2, base: 3 }), null);
  assert.equal(Object.keys(p.marks).length, before);
  play(p, "day", 2);
  assert.deepEqual(cycle(p).daily, { day: now.day, stars: 5 });
  assert.equal(play(p, "day"), null);
  assert.equal(p.daily.stars, 5);
  play(p, "day", 0, 3, 0, cal("2026-12-26"));
  assert.equal(p.daily.stars, 3);
});
test("Every wardrobe item works for all ten characters, looks travel without unlocking someone else's gear", () => {
  const p = freshProfile(),
    seen = new Set(),
    looks = new Map();
  assert.equal(closet.length, 90);
  for (const item of closet) {
    assert.equal(seen.has(item.slot + "-" + item.i), false);
    seen.add(item.slot + "-" + item.i);
    if (!p.owned.includes(item.id)) assert.ok(!equip(p, item.id));
    add(p, { item: item.id });
    for (let id = 0; id < 10; id++) {
      p.avatar = id;
      assert.ok(equip(p, item.id));
      const bag = wearing(p),
        code = outfitCode(p);
      assert.ok(validLook(code));
      assert.equal(bag[item.slot].id, item.id);
      if (item.slot !== "voice") assert.equal(decodeLook(code)[item.slot].id, item.id);
      const svg = portrait(id, "happy", bag);
      assert.ok(svg.includes("<svg"));
      assert.doesNotMatch(svg, /NaN|undefined|null|Infinity/);
      if (item.slot === "voice") continue;
      const fingerprint = svg.replace(/ntp[a-z0-9]+-/g, "id-");
      const key = id + "." + item.slot + "." + fingerprint;
      assert.equal(looks.has(key), false, item.id + " duplicated " + looks.get(key));
      looks.set(key, item.id);
    }
  }
  for (const invalid of ["....", "zzzz", [], false, "000", "11-3", "99999"])
    assert.equal(validLook(invalid), false);
  assert.equal(decodeLook("999z"), undefined);
  const q = freshProfile();
  q.avatar = 2;
  add(q, { item: "hat4" });
  assert.ok(equip(q, "hat4"));
  q.avatar = 3;
  assert.equal(wearing(q).hat.id, "hat0");
  assert.equal(wearing(cycle(q), 2).hat.id, "hat4");
  assert.equal(cycle(q).owned.length, free.length + 1);
});
test("The six voice signatures are distinct finite stereo clips, under the audio ceiling", () => {
  const tags = new Set();
  for (let i = 0; i < 6; i++) {
    const clip = nightCue("voice", i);
    assert.equal(clip.length, 2);
    for (const channel of clip) {
      let power = 0,
        max = 0;
      for (const x of channel) {
        assert.ok(Number.isFinite(x));
        power += x * x;
        max = Math.max(max, Math.abs(x));
      }
      assert.ok(max < 0.95 && max > 0.01);
      if (channel === clip[0]) tags.add(power.toFixed(4));
    }
  }
  assert.equal(tags.size, 6);
});
test("Rewards cannot go negative. Price and exact contents remain consistent until exchange", () => {
  const p = freshProfile();
  assert.equal(purchase(p, "vip"), null);
  assert.equal(offer(p, "maestro"), null);
  assert.equal(purchase(p, "season4"), null);
  assert.ok(useLens(p));
  assert.ok(useLens(p));
  assert.equal(useLens(p), false);
  assert.equal(p.lenses, 0);
  const zero = p.gems;
  p.gems = 0;
  assert.equal(purchase(p, "lens"), null);
  assert.equal(p.gems, 0);
  p.gems = zero;
  const start = p.gems;
  assert.deepEqual(purchase(p, "lens"), { lenses: 3 });
  assert.equal(p.gems, start - 8);
  const one = purchase(p, "eyes3");
  assert.equal(one.item, "eyes3");
  assert.equal(purchase(p, "eyes3"), null);
  p.gems = 5500;
  let n = 0;
  for (let i = 0; i < 60; i++) {
    const items = boxes(p).filter(Boolean);
    if (!items.length) break;
    const box = items[i % items.length];
    const prev = p.gems;
    assert.deepEqual(offer(cycle(p), box.id), box);
    assert.ok(!p.owned.includes(box.reward.item));
    const got = purchase(p, box.id);
    for (const k of Object.keys(box.reward)) assert.equal(got[k], box.reward[k]);
    assert.equal(p.gems, prev - box.cost + box.reward.gems);
    assert.equal(purchase(p, box.id), null);
    n++;
  }
  assert.equal(n, closet.filter((x) => x.cost).length - 1);
  assert.ok(boxes(p).every((x) => x === null));
  assert.equal(purchase(p, "vip").item, "royal");
  assert.ok(cycle(p).vip);
  assert.equal(purchase(p, "vip"), null);
  const prev = p.lenses;
  for (let i = 0; i < 50; i++) assert.ok(useLens(p));
  assert.equal(p.lenses, prev);
});
test("XP grants level accessories at the exact threshold and never repeats them", () => {
  const p = freshProfile();
  for (const medal of trophies.filter((t) => t.level)) {
    const needed = (medal.level - 1) * 120;
    add(p, { xp: needed - p.xp - 1 });
    assert.ok(!p.owned.includes(medal.id));
    const award = add(p, { xp: 1 });
    assert.equal(levelInfo(p).level, medal.level);
    assert.deepEqual(award.bonuses, [medal.id]);
    assert.equal(award.level, medal.level);
    assert.equal(add(p, { xp: 1 }).bonuses, undefined);
    assert.equal(cycle(p).owned.filter((x) => x === medal.id).length, 1);
  }
});
test("One free spin per UTC date. Exhaust all hundred outcomes against the published weights", () => {
  const counts = Array(odds.length).fill(0);
  for (let i = 0; i < 100; i++) {
    const p = freshProfile(),
      gems = p.gems,
      r = spin(p, now, i);
    counts[p.spinSlot]++;
    for (const [field, n] of Object.entries(spinGifts[p.spinSlot])) assert.equal(r[field], n);
    assert.equal(p.gems, gems + (r.gems || 0));
    assert.equal(spin(cycle(p), now, 1), null);
    assert.equal(spin(p, cal("2026-12-24"), 2), null);
    assert.ok(spin(p, cal("2026-12-26"), 22));
  }
  assert.deepEqual(counts, [28, 22, 16, 12, 9, 7, 4, 2]);
  for (const i of [-1, 100, 2.4, NaN]) assert.equal(spin(freshProfile(), now, i), null);
});

test("500 consecutive 15-day windows have one shared stop of 2–3 consecutive days each, including leap dates", () => {
  const base = 15 * Math.floor(Date.UTC(2024, 0, 1) / (86400000 * 15));
  const seasons = new Set(),
    items = new Set(),
    lengths = new Set();
  for (let n = 0; n < 500; n++) {
    const active = [];
    for (let j = 0; j < 15; j++) {
      const day = base + n * 15 + j;
      const x = calendar(new Date(day * 86400000)),
        end = calendar(new Date((day + 1) * 86400000 - 1));
      assert.deepEqual(x, end);
      seasons.add(x.monthIndex);
      items.add(x.flash.item);
      lengths.add(x.flash.duration);
      assert.equal(new Date(stamp(x.week) * 86400000).getUTCDay(), 1);
      assert.ok(stamp(x.week) <= day && day - stamp(x.week) < 7);
      if (x.flash.active) active.push(x);
    }
    assert.ok([2, 3].includes(active.length));
    assert.equal(active.length, active[0].flash.duration);
    assert.equal(active.at(-1).day, active[0].flash.end);
    assert.equal(active[0].day, active[0].flash.start);
  }
  assert.equal(seasons.size, 12);
  assert.equal(items.size, 12);
  assert.equal(lengths.size, 2);
  assert.equal(calendar(new Date("2024-02-29T23:59:59.999Z")).month, "202402");
  assert.equal(calendar(new Date("2024-03-01T00:00:00Z")).day, "20240301");
});
test("Challenge progress, co-op and ranked medals can all be earned in a season, independently of imported results", () => {
  let p = freshProfile();
  const tasks = (c) => missions(p, c, tr),
    current = cal("2026-06-01");
  assert.equal(recordRun(p, current, lap({ day: current.day }), "friend"), null);
  assert.ok(tasks(current).every((x) => x.have === 0));
  assert.equal(claim(p, current, tasks(current)[0].key), null);
  let flashRewards = 0;
  for (let i = 1; i <= 30; i++) {
    const c = cal("2026-06-" + String(i).padStart(2, "0"));
    compact(p, c);
    play(p, "story", 2, 3, i % 12, c);
    play(p, "chapter", 2, 3, i % 8, c);
    play(p, "day", 0, 3, 0, c);
    play(p, "festival", 0, 3, 0, c);
    if (c.flash.active) play(p, "flash", 0, 3, 0, c);
    for (const mode of ["race", "pair"]) {
      assert.ok(recordRun(p, c, lap({ mode, day: c.day, ms: 15012 })));
      assert.equal(recordRun(p, c, lap({ mode, day: c.day, ms: 15012 })), null);
    }
    for (const t of tasks(c)) {
      if (t.period === "d") assert.equal(t.have, t.target, t.title);
      if (t.have === t.target && !t.claimed) {
        const gift = claim(p, c, t.key);
        assert.ok(gift, t.key);
        if (t.period === "f") flashRewards++;
        assert.equal(claim(cycle(p), c, t.key), null);
      }
    }
    if (i === 7 || i === 14 || i === 28)
      assert.ok(
        tasks(c).every((x) => x.claimed),
        c.day,
      );
    p = cycle(p);
  }
  assert.ok(flashRewards >= 1);
  assert.ok(p.owned.includes("season5"));
  assert.ok(
    tasks(cal("2026-07-01"))
      .filter((x) => x.period === "m")
      .every((x) => !x.claimed),
  );
  assert.equal(claim(p, cal("2026-07-01"), tasks(current)[0].key), null);
});
test("Leaderboards keep best scores, unique profiles, and separate dates, routes and legs", () => {
  const p = freshProfile();
  for (const ms of [50000, 20000, 40000]) recordRun(p, now, lap({ ms }));
  recordRun(p, now, lap({ name: 7, ms: 18000 }), "friend");
  recordRun(p, now, lap({ name: 9, day: "20261124", ms: 5000 }), "friend");
  recordRun(p, now, lap({ mode: "pair" }), "local", true);
  assert.deepEqual(
    leaders(p, now.day).map((x) => x.ms),
    [18000, 20000],
  );
  assert.equal(leaders(p, now.day, "pair").length, 0);
  assert.equal(leaders(p, now.day, "pair", true).length, 1);
  assert.deepEqual(leaders(p, now.day), leaders(cycle(p), now.day));
});
test("An unreadable or partially corrupt local profile cannot poison a new trip", () => {
  for (const raw of ["", null, "{}", "[]", "bad JSON", "1", "null"]) {
    const p = readProfile(raw);
    assert.equal(p.gems, 36);
    assert.equal(p.vip, false);
    assert.equal(totalStars(p, freshScore()), 0);
  }
  const p = readProfile(
    JSON.stringify({
      xp: -4,
      avatar: 80,
      name: 22.2,
      gems: 999999999,
      lenses: "hi",
      vip: 1,
      owned: ["x", "toString", "hat1", "hat1"],
      looks: { 9: { coat: "hat1", eyes: "eyes44" } },
      boxes: [{}, NaN, -1],
      chapter: [[-20, "3", 5]],
      races: [{}, null, lap({ ms: 42 })],
      spin: "20259977",
      marks: { broken: "x" },
      daily: { day: "20261225", stars: 9 },
    }),
  );
  assert.equal(p.avatar, 9);
  assert.equal(p.xp, 0);
  assert.equal(p.gems, 36);
  assert.equal(p.vip, false);
  assert.equal(p.races.length, 0);
  assert.equal(p.spin, "");
  assert.deepEqual(p.marks, {});
  assert.equal(p.owned.length, free.length + 1);
  assert.equal(p.daily.stars, 0);
  assert.equal(outfitCode(p), "0000");
  assert.equal(totalStars(p, freshScore()), 0);
  assert.equal(purchase(p, "constructor"), null);
});

import { pairs, pairResult } from "../src/club.mjs";
import { blankTicket, readTicket, exportTicket, collectTicket, maxBytes } from "../src/passport.mjs";
test("Pairs combine both legs, keep the best actual pair and exclude other days", () => {
  const p = freshProfile();
  const a = lap({ mode: "pair", ms: 12199 }),
    b = lap({ mode: "pair", avatar: 0, ms: 7334 });
  assert.equal(pairResult(p, a, b), true);
  assert.equal(pairResult(p, a, b), false);
  assert.equal(pairResult(p, a, lap({ name: 11 })), false);
  assert.equal(pairResult(p, a, { ...b, day: "20200101" }), false);
  pairResult(p, b, { ...a, ms: 14120 });
  pairResult(p, a, { ...b, name: 8, misses: 1 });
  const res = pairs(cycle(p), now.day);
  assert.equal(res.length, 2);
  assert.equal(res[0].ms, 19533);
  assert.equal(res[0].score, 4579);
  assert.ok(res[0].score > res[1].score);
  assert.equal(pairs(p, "20210101").length, 0);
});
test("The portable ticket only carries progression. An existing wallet is never overwritten or combined", () => {
  const s = freshScore(),
    p = freshProfile();
  s.stars[1][0] = 3;
  s.last = 5;
  s.end = "stay";
  s.language = "pt";
  s.level = 1;
  migrate(p, s);
  p.name = 14;
  p.avatar = 4;
  play(p, "chapter");
  play(p, "day", 2);
  spin(p, now, 10);
  recordRun(p, now, lap(), "friend");
  pairResult(p, lap({ mode: "pair" }), lap({ mode: "pair", name: 3 }));
  purchase(p, "eyes3");
  equip(p, "eyes3");
  p.note = "do not transfer";
  const raw = exportTicket(s, p);
  assert.ok(raw.length < maxBytes);
  assert.doesNotMatch(raw, /races|teams|language|intro|http|note|player|do not transfer/);
  const pack = readTicket(raw);
  assert.ok(pack);
  const q = freshProfile(),
    t = freshScore();
  q.mute = true;
  q.intro = true;
  t.language = "en";
  assert.ok(blankTicket(q, t));
  assert.ok(collectTicket(q, t, pack));
  assert.equal(exportTicket(t, q), raw);
  assert.ok(q.mute && q.intro);
  assert.equal(t.language, "en");
  assert.equal(q.races.length + q.teams.length, 0);
  assert.ok(!blankTicket(q, t));
  assert.equal(collectTicket(q, t, pack), false);
  assert.equal(migrate(q, t).gems, p.gems);
  assert.equal(spin(q, now, 0), null);
  assert.equal(collectTicket(p, s, pack), false);
  for (const wrong of [
    null,
    "",
    "a".repeat(maxBytes + 1),
    raw.slice(0, -3),
    raw.replace("BITI-2", "OTHER"),
    raw.replace('"avatar":4', '"avatar":99'),
    raw.replace('"looks":', '"raw":'),
    raw.replace('"vip":false', '"vip":"true"'),
  ])
    assert.equal(readTicket(wrong), null);
});

test("An opening Monday keeps daily, weekly and monthly objectives distinct, even after a claim", () => {
  const p = freshProfile();
  const c = cal("2026-06-01");
  const run = lap({ day: c.day });
  recordRun(p, c, run);
  const list = missions(p, c, tr);
  assert.equal(new Set(list.map((t) => t.key)).size, list.length);
  for (const t of list.filter((t) => t.period === "d" && t.have === t.target)) assert.ok(claim(p, c, t.key));
  assert.ok(
    missions(cycle(p), c, tr)
      .filter((t) => t.period !== "d")
      .every((t) => !t.claimed),
  );
  for (let i = 0; i < 3700; i++) {
    const day = calendar(new Date(Date.UTC(2026, 0, 1 + i)));
    const tasks = missions(p, day, tr);
    assert.equal(new Set(tasks.map((t) => t.key)).size, tasks.length, day.day);
  }
});
test("The next ticket leads a struggling detective from one star per case to both endings and full mastery", () => {
  const p = freshProfile(),
    s = freshScore();
  s.last = 5;
  assert.deepEqual(nextStop(p, s), { kind: "continue", index: 5 });
  let party = 0,
    ending = 0,
    legs = 0;
  const gains = [];
  for (; legs < 100; legs++) {
    const next = nextStop(p, s);
    if (next.kind === "press") break;
    if (next.kind === "party") {
      assert.equal(allLetters(p), true);
      p.concert = true;
      party++;
      continue;
    }
    if (next.kind === "ending") {
      assert.equal(s.stars[0].every(Boolean), true);
      s.end = "stay";
      ending++;
      continue;
    }
    const { index: i, target } = next;
    const before = totalStars(p, s);
    if (next.kind === "episode") assert.equal(unlocked(p, s, i), true);
    else assert.equal(next.kind, "continue");
    const row = next.kind === "episode" ? p.chapter : s.stars;
    if (target) {
      row[target - 3][i] = 3;
      gains.push(target);
    } else row[0][i] = 1;
    assert.ok(totalStars(p, s) > before);
  }
  assert.equal(legs, 82);
  assert.equal(party, 1);
  assert.equal(ending, 1);
  assert.equal(totalStars(p, s), 100);
  for (const grade of [3, 4, 5]) assert.equal(gains.filter((x) => x === grade).length, 20);
  assert.equal(nextStop(p, s).kind, "press");
});
test("First and recurring wardrobe rewards match the receipt after claim, reload and passport transfer", () => {
  const player = freshProfile();
  const check = (kind, period, c, repeat) => {
    play(player, kind, 0, 3, 0, c);
    const read = (p) => missions(p, c, tr).find((x) => x.key.startsWith(period));
    const t = read(player);
    assert.equal(t.claimed, false);
    assert.equal(t.converted, repeat);
    if (repeat) assert.equal(t.reward.xp, 120);
    else assert.ok(t.reward.item);
    const result = claim(player, c, t.key);
    for (const [k, v] of Object.entries(t.reward)) assert.equal(result[k], v);
    const ticket = readTicket(exportTicket(freshScore(), player));
    for (const p of [player, cycle(player), readProfile(JSON.stringify(ticket.club))]) {
      const receipt = read(p);
      assert.equal(receipt.claimed, true);
      assert.deepEqual(receipt.reward, t.reward);
      assert.equal(claim(p, c, t.key), null);
    }
  };
  check("festival", "m-episode", now, false);
  check("festival", "m-episode", cal("2027-12-20"), true);
  for (let days = 0; days < 15; days++) {
    const c = calendar(new Date(Date.UTC(2028, 0, 1 + days)));
    if (c.flash.active) {
      check("flash", "f-signal", c, false);
      return;
    }
  }
  assert.fail("Expected an active stop");
});
test("Long sessions keep the fastest solo and combined times even after many slower runs", () => {
  let p = freshProfile();
  const first = lap({ mode: "pair", ms: 12000 });
  const friend = lap({ mode: "pair", ms: 12000, name: 11 });
  for (let n = 0; n < 260; n++) {
    recordRun(p, now, lap({ ms: 10000 + n }));
    pairResult(p, { ...first, ms: 12000 + n }, { ...friend, ms: 12000 + n });
  }
  p = cycle(p);
  assert.equal(leaders(p, now.day)[0].ms, 10000);
  assert.equal(pairs(p, now.day)[0].ms, 24000);
  assert.equal(p.races.length, 1);
  assert.equal(p.teams.length, 1);
  for (let i = 0; i < 220; i++) {
    const day = calendar(new Date(Date.UTC(2025, 0, i + 1))).day;
    recordRun(p, now, lap({ day }), "friend");
    pairResult(p, { ...first, day }, { ...friend, day });
  }
  p = cycle(p);
  assert.equal(leaders(p, now.day)[0].ms, 10000);
  assert.equal(pairs(p, now.day)[0].ms, 24000);
  assert.ok(p.races.length <= 180 && p.teams.length <= 64);
});

test("Opening a friend's scorecard does not prevent a first passport. Local leaderboards never cross devices", () => {
  const guest = freshProfile(),
    own = freshProfile(),
    s = freshScore();
  const a = lap({ mode: "pair" }),
    b = lap({ mode: "pair", name: 4 });
  recordRun(guest, now, a, "friend");
  recordRun(guest, now, b, "friend", true);
  pairResult(guest, a, b);
  const spectator = cycle(guest);
  assert.ok(blankTicket(spectator, s));
  play(own, "chapter", 0, 3, 0);
  const incoming = readTicket(exportTicket(freshScore(), own));
  const board = JSON.stringify([spectator.races, spectator.teams]);
  assert.equal(collectTicket(spectator, s, incoming), true);
  assert.equal(JSON.stringify([spectator.races, spectator.teams]), board);
  assert.equal(exportTicket(s, spectator), exportTicket(freshScore(), own));
  assert.equal(collectTicket(spectator, s, incoming), false);
  for (const source of ["room", "local"]) {
    const played = freshProfile();
    recordRun(played, now, lap({ day: "20261224" }), source);
    assert.equal(blankTicket(played, freshScore()), false);
  }
});

test("A live race across UTC midnight pays once on completion and keeps its original board date", () => {
  for (const [from, to] of [
    ["20261228", "2026-12-29"],
    ["20261231", "2027-01-01"],
    ["20280229", "2028-03-01"],
  ]) {
    const today = calendar(new Date(to + "T00:00:02Z"));
    assert.equal(today.yesterday, from);
    for (const mode of ["race", "pair"]) {
      const player = freshProfile();
      const run = lap({ day: from, mode });
      // Different participants must keep separate rows on the daily podium.
      for (const [name, source] of ["friend", "local"].entries())
        assert.equal(recordRun(player, today, { ...run, name }, source), null);
      assert.equal(recordRun(player, today, lap({ day: "20210101", mode }), "room"), null);
      assert.equal(player.xp, 0);
      assert.ok(recordRun(player, today, run, "room"));
      assert.ok(player.xp > 0);
      const xp = player.xp;
      assert.equal(player.marks[today.day + ".pay-rank-" + mode], 1);
      assert.equal(player.marks[from + ".pay-rank-" + mode], undefined);
      assert.equal(recordRun(player, today, run, "room"), null);
      assert.equal(recordRun(player, today, { ...run, day: today.day }, "local"), null);
      assert.equal(player.xp, xp);
      for (const source of ["friend", "local", "room"])
        assert.ok(player.races.some((x) => x.day === from && x.source === source));
    }
  }
});
