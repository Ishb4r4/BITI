// One rule for every stop: exactly one passenger shows an object that isn't in their bag.
// All verdicts come from the visible pairs, including the first case.
export const stops = 5;
export const sizes = [1, 1, 2, 2, 3];
export const things = {
  cake: ["bolo", "cake"],
  apple: ["maçã", "apple"],
  ice: ["sorvete", "ice cream"],
  fish: ["peixe", "fish"],
  banana: ["banana", "banana"],
  donut: ["rosquinha", "doughnut"],
  key: ["chave", "key"],
  bell: ["sino", "bell"],
  flower: ["flor", "flower"],
  duck: ["pato", "duck"],
  rocket: ["foguete", "rocket"],
  star: ["estrela", "star"],
  melon: ["melancia", "watermelon"],
  mug: ["caneca", "mug"],
  bow: ["laço", "bow"],
  gem: ["diamante", "diamond"],
  ball: ["bola", "ball"],
  gift: ["presente", "gift"],
};
const deck = Object.keys(things);
export const rideKey = "biti.platform.1";
export const playedKey = "biti.platform.played.1";
export const recordKey = "biti.platform.sprint.1";
const validSeed = (s) => Number.isInteger(s) && s >= 0 && s <= 0xffffffff;
const seat = (x) => Number.isInteger(x) && x >= 0 && x < 3;
function dealer(seed) {
  // Repeatable, small local decks. No player or device identifiers.
  return (n) => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return Math.floor((((x ^ (x >>> 14)) >>> 0) / 4294967296) * n);
  };
}
function shuffle(cards, draw) {
  const a = cards.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = draw(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const different = ({ said, bag }) => said.findIndex((item, i) => item !== bag[i]);
export const guilty = (board) => board.findIndex((rider) => different(rider) !== -1);

export function deal(seed = 0) {
  if (!validSeed(seed)) throw RangeError("Invalid ride");
  const draw = dealer(seed || 763);
  const riders = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const pack = [];
  let last = -1,
    prior = -1;
  for (const [index, size] of sizes.entries()) {
    const cake = index === 0 && !seed;
    let liar = draw(3);
    if (last === prior && liar === last) liar = (liar + 1 + draw(2)) % 3;
    if (cake) liar = 0;
    const change = draw(size);
    const items = shuffle(deck, draw);
    const people = shuffle(riders, draw);
    if (cake) {
      items.splice(0, 4, "apple", "fish", "ice", "cake");
      people.splice(0, 3, 0, 1, 2);
    }
    const board = people.slice(0, 3).map((id, i) => {
      const said = items.slice(i * size, (i + 1) * size);
      const bag = said.slice();
      if (i === liar) bag[change] = items[3 * size];
      return { id, said, bag };
    });
    prior = last;
    last = liar;
    pack.push(board);
  }
  return pack;
}
export function freshRide(seed = 0) {
  return { seed, index: 0, attempts: [[]], hints: [-1], elapsed: 0, boards: deal(seed) };
}
export function inspectRide(ride) {
  const { boards, index, attempts } = ride;
  const board = boards[index],
    answer = guilty(board);
  const tried = attempts[index],
    solved = tried.includes(answer);
  const done = solved && index === stops - 1;
  const first = attempts.filter((turn, i) => turn.length === 1 && turn[0] === guilty(boards[i])).length;
  const helped = ride.hints[index];
  const assisted = ride.hints.some((n) => n !== -1);
  return { board, answer, tried, solved, done, first, helped, assisted };
}
// A hint shows a matching pair, never the changed object. Save it separately
// from guesses, so an example can't give or take away a first-try point.
export function showPair(ride) {
  const { solved, tried, answer, helped } = inspectRide(ride);
  if (solved || tried.length || helped !== -1) return ride;
  const other = [0, 1, 2].filter((n) => n !== answer)[(ride.seed + ride.index) % 2];
  return { ...ride, hints: [...ride.hints.slice(0, -1), other] };
}
export function point(ride, choice, ms = 0) {
  const { solved, tried, helped } = inspectRide(ride);
  if (solved || !seat(choice) || helped === choice || tried.includes(choice)) return ride;
  const time = Number.isFinite(ms) ? Math.round(Math.min(Math.max(0, ms), 86400000)) : 0;
  return {
    ...ride,
    attempts: [...ride.attempts.slice(0, -1), [...tried, choice]],
    elapsed: Math.min(86400000, ride.elapsed + time),
  };
}
export function forward(ride) {
  const { solved, done } = inspectRide(ride);
  if (!solved || done) return ride;
  return { ...ride, index: ride.index + 1, attempts: [...ride.attempts, []], hints: [...ride.hints, -1] };
}
export const serializeRide = ({ seed, attempts, hints, elapsed }) =>
  JSON.stringify({ seed, attempts, hints, elapsed });
export function readRide(raw) {
  // Reconstruct every choice, never load user-controlled labels or answers.
  if (!raw || typeof raw !== "string" || raw.length > 420) return null;
  try {
    const { seed, attempts, hints, elapsed } = JSON.parse(raw);
    if (
      !validSeed(seed) ||
      !Array.isArray(attempts) ||
      attempts.length < 1 ||
      attempts.length > stops ||
      !Number.isInteger(elapsed) ||
      elapsed < 0 ||
      elapsed > 86400000
    )
      return null;
    if (hints !== undefined && (!Array.isArray(hints) || hints.length !== attempts.length)) return null;
    let ride = freshRide(seed);
    for (const [i, turn] of attempts.entries()) {
      if (i) ride = forward(ride);
      if (i !== ride.index || !Array.isArray(turn) || turn.length > 3) return null;
      if (hints && hints[i] !== -1) {
        ride = showPair(ride);
        if (hints[i] !== ride.hints[i]) return null;
      }
      for (const choice of turn) {
        const next = point(ride, choice);
        if (ride === next) return null;
        ride = next;
      }
    }
    return { ...ride, elapsed };
  } catch {
    return null;
  }
}
export const readBest = (raw) =>
  typeof raw === "string" && /^[1-9]\d{0,7}$/.test(raw) && Number(raw) <= 86400000 ? Number(raw) : 0;
export function bestOf(ride, best) {
  const { done, first, assisted } = inspectRide(ride);
  if (!done || assisted || first !== stops || ride.elapsed <= 0) return best;
  // Display precision is deciseconds. Avoid declaring a new record that looks like a tie.
  const time = Math.max(100, Math.round(ride.elapsed / 100) * 100);
  return best ? Math.min(best, time) : time;
}
