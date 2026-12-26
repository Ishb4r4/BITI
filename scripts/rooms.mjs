// Optional in-memory, two-seat live service. A static build never contacts
// this service. Only an explicit room action starts the exchange.
import { randomInt, randomUUID } from "node:crypto";
import { validLook } from "../src/wardrobe.mjs";
import { utcDay } from "../src/detective.mjs";
import { checkWatch, circuit, rankCompare } from "../src/clockwork.mjs";
const alphabet = "BCDFGHJKMNPQRSTVWXYZ23456789";
const code = () => Array.from({ length: 6 }, () => alphabet[randomInt(alphabet.length)]).join("");
const valid = (n, top) => Number.isInteger(n) && n >= 0 && n <= top;
class RoomError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
const fail = (status, message) => {
  throw new RoomError(status, message);
};
function player(body, now) {
  if (!valid(body.avatar, 9) || !valid(body.name, 23)) fail(400, "identity");
  return {
    id: randomUUID(),
    avatar: body.avatar,
    name: body.name,
    look: validLook(body.look) ? body.look : "0000",
    ready: false,
    last: now,
    stage: 0,
    misses: 0,
    ms: 0,
    sent: false,
    choice: -1,
    wrong: -1,
    turn: 0,
  };
}
export function rooms({ clock = Date.now, maxRooms = 300 } = {}) {
  const db = new Map(),
    daily = new Map();
  let swept = 0;
  function prune(now) {
    if (now - swept < 60000) return;
    swept = now;
    for (const [k, r] of db) if (now - r.last > 900000 || now - r.birth > 3600000) db.delete(k);
    const today = utcDay(new Date(now));
    for (const day of daily.keys()) if (day !== today) daily.delete(day);
  }
  function remember(room) {
    if (room.ranked || !room.players.every((p) => p.ms)) return;
    room.ranked = true;
    const ranking = daily.get(room.day) || [];
    // Preset character names only. Team rounds are never compared to solo times.
    const entrants = room.players.map(({ avatar, name, look, ms, misses }) => ({
      avatar,
      name,
      look,
      ms,
      misses,
      day: room.day,
      mode: "race",
      team: room.team,
    }));
    if (room.team) ranking.push({ ...entrants[0], partner: entrants[1] });
    else ranking.push(...entrants);
    const identity = (p) => p.avatar * 24 + p.name;
    const key = (p) => (p.team ? [identity(p), identity(p.partner)].sort().join(".") : String(identity(p)));
    daily.set(
      room.day,
      [true, false].flatMap((team) => {
        const rows = ranking.filter((e) => e.team === team).sort(rankCompare);
        return rows.filter((x, i) => rows.findIndex((v) => key(v) === key(x)) === i).slice(0, 20);
      }),
    );
  }
  function play(room, self, body, now) {
    const { players, start, team, boards } = room;
    if (body.action === "leave") {
      if (!players.every((p) => p.ms)) room.closed = true;
      return;
    }
    if (room.closed) fail(410, "closed");
    if (body.action === "poll") return;
    if (body.action === "ready") {
      self.ready = true;
      if (!start && players.length === 2 && players.every((p) => p.ready)) room.start = now + 3000;
      return;
    }
    if (!start || now < start || self.ms || self.stage !== body.stage || self.turn !== body.turn)
      fail(409, "stale");
    if (body.action === "radio" && team) {
      self.sent = true;
      return;
    }
    if (body.action !== "answer" || !valid(body.pick, 8)) fail(400, "move");
    if (team && !players.every((p) => p.sent)) fail(409, "radio");
    self.choice = body.pick;
    self.wrong = -1;
    self.turn++;
    if (team && !players.every((p) => p.choice === body.pick)) return;
    const right = checkWatch(boards[self.stage], body.pick);
    for (const p of team ? players : [self]) {
      p.choice = -1;
      p.wrong = right ? -1 : body.pick;
      if (!right) {
        p.misses++;
        continue;
      }
      p.stage++;
      p.sent = false;
      if (p.stage === boards.length) p.ms = Math.max(100, now - start);
    }
    remember(room);
  }
  function request(body) {
    const now = clock();
    prune(now);
    if (!body || typeof body !== "object") fail(400, "data");
    let room, seat;
    if (body.action === "host") {
      if (db.size >= maxRooms) fail(429, "busy");
      const p = player(body, now),
        day = utcDay(new Date(now));
      let id;
      do {
        id = code();
      } while (db.has(id));
      room = {
        id,
        team: body.team === true,
        players: [p],
        birth: now,
        last: now,
        start: 0,
        day,
        boards: circuit(day, "race"),
      };
      db.set(id, room);
      seat = 0;
    } else {
      room = db.get(body.code);
      if (!room || now - room.last > 900000 || now - room.birth > 3600000) fail(404, "expired");
      if (body.action === "join") {
        if (room.closed || room.players.length !== 1) fail(409, "occupied");
        const guest = player(body, now);
        if (guest.name === room.players[0].name) guest.name = (guest.name + 1) % 24;
        room.players.push(guest);
        seat = 1;
      } else {
        seat = room.players.findIndex((p) => p.id === body.seat);
        if (seat === -1) fail(403, "seat");
        play(room, room.players[seat], body, now);
      }
    }
    const self = room.players[seat],
      other = room.players[1 - seat];
    self.last = room.last = now;
    const started = !!room.start && room.start <= now;
    let puzzle = null;
    if (started && !self.ms && !room.closed) {
      const p = room.boards[self.stage];
      puzzle = {
        ...p,
        rules: p.rules.map((r, i) => (room.team && !other?.sent && i % 2 !== seat ? null : r)),
      };
    }
    return {
      code: room.id,
      seat: self.id,
      me: seat,
      closed: !!room.closed,
      now,
      day: room.day,
      start: room.start,
      team: room.team,
      puzzle,
      players: room.players.map((p) => ({
        avatar: p.avatar,
        name: p.name,
        look: p.look,
        ready: p.ready,
        online: now - p.last < 9000,
        stage: p.stage,
        misses: p.misses,
        ms: p.ms,
        sent: p.sent,
        choice: room.team ? p.choice : -1,
        turn: p === self ? p.turn : undefined,
        wrong: p === self ? p.wrong : -1,
      })),
      ranking: room.ranked ? (daily.get(room.day) || []).filter((x) => x.team === room.team).slice(0, 5) : [],
    };
  }
  return { request };
}
export function roomHandler(opts) {
  const service = rooms(opts);
  return async function handler(req, res) {
    const send = (status, data) => {
      res.writeHead(status, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      });
      res.end(JSON.stringify(data));
    };
    try {
      if (req.method !== "POST" || req.headers["content-type"]?.split(";")[0] !== "application/json")
        return send(405, { error: "method" });
      if (req.headers["sec-fetch-site"] && !["same-origin", "none"].includes(req.headers["sec-fetch-site"]))
        return send(403, { error: "origin" });
      let body = "";
      for await (const chunk of req) {
        body += chunk.toString();
        if (body.length > 1024) fail(413, "length");
      }
      let data;
      try {
        data = JSON.parse(body);
      } catch {
        fail(400, "data");
      }
      send(200, service.request(data));
    } catch (e) {
      send(e.status || 500, { error: e instanceof RoomError ? e.message : "server" });
    }
  };
}
