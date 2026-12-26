import test from "node:test";
import assert from "node:assert/strict";
import { rooms } from "../scripts/rooms.mjs";
import { clockAnswer, circuit, points } from "../src/clockwork.mjs";
const zero = Date.parse("2026-12-25T18:30:00Z");
const player = { avatar: 3, name: 1, look: "1111" };
function lobby(team = false, shared = null) {
  let time = zero;
  const db = shared || rooms({ clock: () => time });
  const one = db.request({ action: "host", team, ...player });
  const two = db.request({ action: "join", code: one.code, ...player, look: "ABCD" });
  const data = [one, two];
  const req = (i, action, props = {}) => {
    const { code, seat, players } = data[i];
    const { stage, turn } = players[i];
    return (data[i] = db.request({ code, seat, stage, turn, action, ...props }));
  };
  const later = (n) => {
    time += n;
  };
  const begin = () => {
    req(0, "ready");
    req(1, "ready");
    later(3100);
    req(0, "poll");
    req(1, "poll");
  };
  return { data, one, two, req, begin, later, db };
}
test("Two seats, a shared countdown, distinct player aliases, no early puzzle, a time limit", () => {
  const { req, data, one, two, later, db } = lobby();
  assert.equal(one.players.length, 1);
  assert.equal(two.players.length, 2);
  assert.notEqual(two.players[1].name, two.players[0].name);
  assert.equal(two.players[0].look, "1111");
  assert.equal(two.players[1].look, "0000");
  assert.equal(two.players[0].turn, undefined);
  assert.equal(two.players[0].seat, undefined);
  assert.throws(() => db.request({ ...player, action: "join", code: one.code }), /occupied/);
  assert.equal(req(1, "ready").start, 0);
  assert.equal(req(0, "ready").start, zero + 3000);
  later(2999);
  assert.equal(req(0, "poll").puzzle, null);
  assert.throws(() => req(0, "answer", { pick: 2 }), /stale/);
  later(1);
  assert.ok(req(0, "poll").puzzle);
  later(9001);
  assert.equal(req(0, "poll").players[1].online, false);
  assert.equal(req(1, "poll").players[0].online, true);
  later(900001);
  assert.throws(() => req(1, "poll"), /expired/);
});
test("A wrong guess is counted once, finishing first does not override accuracy, all three boards match static play", () => {
  const { data, req, begin, later, one, db } = lobby();
  const expected = circuit(one.day, "race");
  begin();
  const pick = clockAnswer(expected[0]);
  req(0, "answer", { pick: (pick + 1) % 9 });
  assert.equal(data[0].players[0].misses, 1);
  assert.throws(
    () => db.request({ code: one.code, seat: one.seat, action: "answer", stage: 0, turn: 0, pick }),
    /stale/,
  );
  assert.equal(req(0, "poll").players[0].misses, 1);
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 3; j++) {
      assert.deepEqual(data[i].puzzle, expected[j]);
      later(i ? 15000 : 3800);
      req(i, "answer", { pick: clockAnswer(data[i].puzzle) });
    }
    assert.equal(data[i].puzzle, null);
    assert.equal(data[i].ranking.length, i ? 2 : 0);
  }
  const r = req(0, "poll"),
    [a, b] = r.ranking;
  assert.equal(a.name, r.players[1].name);
  assert.ok(a.ms > b.ms && points(a) > points(b));
  assert.equal(req(0, "poll").ranking.length, 2);
  assert.equal(req(1, "leave").closed, false);
});
test("Co-op reveals complementary clues only after sending, waits for agreement and ranks a duo as one", () => {
  const { data, req, begin, later, one } = lobby(true);
  const expected = circuit(one.day, "race");
  begin();
  for (let j = 0; j < 3; j++) {
    const pick = clockAnswer(expected[j]),
      bad = (pick + 2) % 9;
    req(0, "poll");
    req(1, "poll");
    expected[j].rules.forEach((rule, i) => {
      assert.deepEqual(data[i % 2].puzzle.rules[i], rule);
      assert.equal(data[1 - (i % 2)].puzzle.rules[i], null);
    });
    assert.throws(() => req(1, "answer", { pick }), /radio/);
    req(0, "radio");
    assert.ok(data[0].puzzle.rules.some((r) => !r));
    req(1, "radio");
    req(0, "poll");
    assert.deepEqual(data[0].puzzle, expected[j]);
    assert.deepEqual(data[1].puzzle, expected[j]);
    req(0, "answer", { pick: bad });
    req(1, "answer", { pick });
    assert.equal(data[1].players[1].stage, j);
    assert.equal(data[1].players[0].misses, j);
    req(1, "answer", { pick: bad });
    assert.equal(req(0, "poll").players[0].misses, j + 1);
    req(0, "answer", { pick });
    later(12500);
    req(1, "answer", { pick });
    for (const p of data[1].players) {
      assert.equal(p.stage, j + 1);
      assert.equal(p.misses, j + 1);
      assert.equal(p.sent, false);
    }
  }
  const r = req(0, "poll");
  assert.equal(r.players[0].ms, r.players[1].ms);
  assert.equal(r.ranking.length, 1);
  assert.equal(r.ranking[0].partner.name, r.players[1].name);
});
test("A partner can leave and capacity is recovered on expiry", () => {
  let now = zero;
  const db = rooms({ clock: () => now, maxRooms: 1 });
  const { req, one } = lobby(true, db);
  assert.throws(() => db.request({ ...player, action: "host" }), /busy/);
  assert.equal(req(1, "leave").closed, true);
  assert.throws(() => req(0, "poll"), /closed/);
  now += 905000;
  assert.ok(db.request({ ...player, action: "host" }).code);
});
