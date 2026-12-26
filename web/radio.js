// Never probe the network on startup. Only the bundled room server sets
// this same-origin marker, and only a player's Join/Host click can connect.
export const liveAllowed = () =>
  !!document.querySelector('meta[name="biti-live"][content="api/room"]') &&
  /^https?:$/.test(location.protocol);
export function radio({ show, issue }) {
  let room = null,
    waiting = 0,
    obsolete = false,
    seq = 0,
    pending,
    failures = 0;
  const later = (ms) => {
    clearTimeout(waiting);
    if (!obsolete) waiting = setTimeout(() => send("poll"), ms);
  };
  async function send(action, params = {}) {
    if (obsolete || !liveAllowed()) return;
    clearTimeout(waiting);
    const ticket = ++seq;
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    const abort = setTimeout(() => controller.abort(), 6500);
    const me = room?.players[room.me];
    const body = { action, seat: room?.seat, code: room?.code, stage: me?.stage, turn: me?.turn, ...params };
    try {
      const res = await fetch("api/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        cache: "no-store",
        signal: pending.signal,
        redirect: "error",
      });
      const next = await res.json();
      if (ticket !== seq || obsolete) return;
      if (!res.ok) {
        if (room && res.status === 409 && next.error === "stale") {
          later(50);
          return;
        }
        issue(next.error || "network", true);
        return;
      }
      if (next.closed) {
        issue("closed", true);
        return;
      }
      room = next;
      failures = 0;
    } catch {
      if (ticket !== seq || obsolete) return;
      failures++;
      issue("network", !room || failures >= 5);
      if (room && failures < 5) later(700 * failures);
      return;
    } finally {
      clearTimeout(abort);
    }
    show(room);
    if (!room.players.every((p) => p.ms))
      later(document.hidden ? 2650 : room.start && room.now < room.start ? 220 : room.start ? 670 : 1150);
  }
  function dispose() {
    if (obsolete) return;
    obsolete = true;
    clearTimeout(waiting);
    pending?.abort();
    if (room && !room.closed && !room.players[room.me].ms) {
      fetch("api/room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "leave", seat: room.seat, code: room.code }),
        cache: "no-store",
        keepalive: true,
        redirect: "error",
      }).catch(() => {});
    }
  }
  return { send, dispose };
}
