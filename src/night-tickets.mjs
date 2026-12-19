// One melody per passenger. At every stop three passengers sing each
// pitch. A duet is an unordered chord, including two equal pitches.
const songs = [
  "ACCAAACBAAC",
  "CCACBAACBAB",
  "BAAABBBBCAA",
  "AABCCCABCBB",
  "BBCCBCCAABA",
  "BCBBACBCACB",
  "CACBABAABCA",
  "ABABCBCCBBC",
  "CBBACABACCC",
];
const seats = Object.freeze(songs.map((_, i) => i));
const solo = Object.freeze(songs.map((song) => Object.freeze([...song])));
const pitches = [null, ["A", "B", "C"], ["AA", "AB", "AC", "BB", "BC", "CC"]];
const stops = songs[0].length;
const roster = [null, [], []];
for (const i of seats) {
  roster[1].push({ ids: [i], song: solo[i] });
  for (let j = i + 1; j < seats.length; j++) {
    const song = solo[i].map((a, k) => {
      const b = solo[j][k];
      return a < b ? a + b : b + a;
    });
    roster[2].push({ ids: [i, j], song });
  }
}

// To correct L false statements, each pair of possible answers must
// disagree at 2L + 1 or more stops. For each pair, find when its 3rd,
// 5th and 7th disagreements occur. The last such stop sets the minimum.
function requiredStops(group) {
  const needed = [0, 0, 0, 0];
  for (let i = 0; i < group.length; i++) {
    for (let j = 0; j < i; j++) {
      let differences = 0;
      for (let k = 0; k < stops; k++) {
        if (group[i].song[k] === group[j].song[k]) continue;
        differences++;
        if (differences === 3 || differences === 5 || differences === 7) {
          const lies = (differences - 1) / 2;
          needed[lies] = Math.max(needed[lies], k + 1);
        }
      }
      if (differences < 7) throw Error("Ambiguous passenger list");
    }
  }
  return needed;
}
const lengths = [null, requiredStops(roster[1]), requiredStops(roster[2])];

function span(count, maxLies) {
  if (![1, 2].includes(count) || ![1, 2, 3].includes(maxLies)) throw Error("Invalid difficulty");
  return lengths[count][maxLies];
}

function notes(ids, size = span(ids?.length, 2)) {
  if (
    !Array.isArray(ids) ||
    ![1, 2].includes(ids.length) ||
    !seats.includes(ids[0]) ||
    (ids.length === 2 && (!seats.includes(ids[1]) || ids[0] === ids[1])) ||
    !Number.isInteger(size) ||
    size < 1 ||
    size > stops
  )
    throw Error("Invalid passenger selection or tape length");
  const entry = roster[ids.length].find((row) => row.ids.every((id) => ids.includes(id)));
  return entry.song.slice(0, size);
}

function solve(tape) {
  const count = tape?.[0]?.length;
  if (!Array.isArray(tape) || ![1, 2].includes(count) || tape.length > stops) throw Error("Invalid tape");
  for (const chord of tape) if (!pitches[count].includes(chord)) throw Error("Invalid chord");
  return roster[count].map(({ ids, song }) => {
    const wrong = [];
    for (let i = 0; i < tape.length; i++) if (song[i] !== tape[i]) wrong.push(i);
    return { ids: ids.slice(), wrong };
  });
}

// Invitation payloads carry just the lie count and altered sounds. The
// last digit catches typing mistakes. Anyone can solve a copied tape.
function check(body) {
  let n = 0;
  for (const ch of body) n = (n * 7 + ch.charCodeAt(0)) % 31;
  return n.toString(32);
}

function invite(ids, changes) {
  const tape = notes(ids);
  if (!changes || typeof changes !== "object" || Array.isArray(changes)) throw Error("Expected edits");
  const edits = Object.entries(changes);
  if (![1, 2].includes(edits.length)) throw Error("Choose one or two lies");
  const scale = pitches[ids.length];
  for (const [index, chord] of edits) {
    if (!/^[0-8]$/.test(index) || +index >= tape.length || !scale.includes(chord) || chord === tape[index])
      throw Error("A lie must replace one sound");
    tape[index] = chord;
  }
  const body = edits.length + "-" + tape.map((chord) => "abcdef"[scale.indexOf(chord)]).join("");
  return "trap-" + body + "-" + check(body);
}

function read(hash) {
  if (typeof hash !== "string" || hash.length > 18) return null;
  const parts = /^trap-([12])-([a-c]{7}|[a-f]{9})-([0-9a-u])$/.exec(hash);
  if (!parts || check(parts[1] + "-" + parts[2]) !== parts[3]) return null;
  const lies = Number(parts[1]);
  const count = parts[2].length === 7 ? 1 : 2;
  const tape = Array.from(parts[2], (ch) => pitches[count][ch.charCodeAt(0) - 97]);
  const solutions = solve(tape).filter((row) => row.wrong.length <= lies);
  if (solutions.length !== 1 || solutions[0].wrong.length !== lies) return null;
  return { tape, lies, count };
}

// The same UTC day gives everyone the same case, including after a
// reload offline. Each of the four invitation modes has its own rotation.
const mod = (n, m) => ((n % m) + m) % m;
function draw(seed) {
  let state = seed;
  return (size) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state * size) / 4294967296);
  };
}
function rotation(mode) {
  const order = roster[1 + (mode >> 1)].slice();
  const pick = draw(4061 + mode * 103);
  for (let i = order.length - 1; i > 0; i--) {
    const j = pick(i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}
const calendar = [0, 1, 2, 3].map(rotation);

function daily(date) {
  if (!Number.isInteger(date) || date < 10000101 || date > 99991231) throw Error("Expected YYYYMMDD");
  const time = Date.UTC(Math.floor(date / 10000), (Math.floor(date / 100) % 100) - 1, date % 100);
  if (new Date(time).toISOString().slice(0, 10).replaceAll("-", "") !== String(date))
    throw Error("Invalid calendar day");
  const day = time / 86400000;
  const mode = mod(day, 4);
  const count = 1 + (mode >> 1);
  const lies = 1 + (mode % 2);
  const order = calendar[mode];
  const tape = order[mod(Math.floor(day / 4), order.length)].song.slice(0, span(count, 2));
  const pick = draw(Math.imul(day, 94793));
  const free = [...tape.keys()];
  for (let i = 0; i < lies; i++) {
    const [index] = free.splice(pick(free.length), 1);
    const alternatives = pitches[count].filter((chord) => chord !== tape[index]);
    tape[index] = alternatives[pick(alternatives.length)];
  }
  return { tape, lies, count };
}

export function ticketBook() {
  return { solo, seats, span, notes, solve, invite, read, daily };
}
