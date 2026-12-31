// Each sticker is something the player just found. A subsequent question
// uses it as the postmark, never as a hidden password. Regenerating the same
// case reconstructs every postmark without saving answers or instructions.
import { shuffled } from "./close-up.mjs";
import { things, different } from "./platform.mjs";
const stamps = Object.keys(things);
const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const exchange = (a, b) => (x) => (x === a ? b : x === b ? a : x);
const without = (list, ...items) => list.filter((x) => !items.includes(x));
const answer = (p) => p.options?.[p.answers?.[0]];
export function souvenir(p) {
  switch (p.kind) {
    case "bag":
    case "double": {
      const row = p.rows[p.answers[0]];
      return row.bag[different(row)];
    }
    case "shade":
      return p.wanted[0];
    case "mail":
    case "pattern":
    case "lost":
    case "count":
    case "scale":
      return answer(p);
    case "sonar":
    case "walk":
      return p.cells[p.answers[0]];
    case "wire":
      return p.lamp;
    case "film":
    case "echo":
    case "grid":
      return p.options[p.answers.at(-1)];
    case "alibi":
      return answer(p).items.find((x) => !p.want.includes(x)) || p.want.at(-1);
    case "mirror":
      return answer(p)[0];
    default:
      throw new Error("No clue to carry");
  }
}

// When two discoveries are needed, the first stays pinned while the
// player finds the second. The very same rule feeds art, prompts and logic.
export function reserveFor(p, later) {
  if (!later?.linked || typeof p.find !== "string") return "";
  if (later.kind === "alibi" && [2, 4].includes(later.rank)) return "alibi";
  return later.kind === "count" ? "order" : "";
}

// A sticker used for the stall must not ALSO signify the thing to buy.
// On the second clue a simple symbol exchange preserves every equation,
// permutation and route. Never use it to change a previous clue retroactively.
export function distinguish(p, prev, next, mix, silhouettes) {
  if (!prev || !next?.linked || prev.find !== p.find || typeof p.find !== "string") return;
  if (!reserveFor(prev, next)) return;
  if (p.kind === "wire") {
    p.lamp = mix(without(stamps, prev.find))[0];
  } else if (p.kind === "walk" || p.kind === "sonar") {
    const dest = p.answers[0],
      free = mix(p.cells.map((_, k) => k).filter((k) => k !== dest && k !== p.start))[0];
    [p.cells[free], p.cells[dest]] = [p.cells[dest], p.cells[free]];
  } else if (["grid", "echo", "pattern", "shade", "mail", "film"].includes(p.kind)) {
    const pool = p.kind === "shade" ? silhouettes : stamps;
    const substitute = mix(without(pool, ...p.options.flat(), ...(p.letters?.flat() || [])))[0];
    const update = exchange(p.find, substitute);
    for (const f of ["options", "grid", "chain", "wanted", "letters", "cuts"]) {
      if (p[f]) p[f] = p[f].map((x) => (Array.isArray(x) ? x.map(update) : update(x)));
    }
    if (p.link?.rows) for (const row of p.link.rows) row.line = row.line.map(update);
  } else throw Error("Unplanned twin marks");
  p.find = souvenir(p);
}

function labelOther(p, key, rng) {
  if (typeof key === "number") return key === 1 ? 2 : key - 1 + rng.draw(2) * 2;
  const inUse = [key, ...(p.before || p.line || p.wanted || p.symbols || p.chain || [])];
  return rng.mix(without(stamps, ...inUse))[0];
}
// Walk two plausible routes from the *same* start. One forged direction
// strip leads somewhere else, never off the board or back to the detective.
function falseTrail(p, { mix }) {
  const n = p.n;
  const route = [p.start];
  const arrows = [];
  function walk(k) {
    if (arrows.length === p.moves.length) return k !== p.path.at(-1);
    const next = [k - n, k % n === n - 1 ? -1 : k + 1, k + n, k % n === 0 ? -1 : k - 1];
    for (const d of mix([0, 1, 2, 3])) {
      const j = next[d];
      if (j < 0 || j >= n * n || route.includes(j)) continue;
      arrows.push(d);
      route.push(j);
      if (walk(j)) return true;
      route.pop();
      arrows.pop();
    }
    return false;
  }
  if (!walk(p.start)) throw Error("Missing safe alternate route");
  return arrows;
}
function assignBags(p, mark, other) {
  // Bring the discovered mark into the witness's inventory using a one to
  // one permutation, so the number of possible witnesses cannot change.
  const swap = (from, to) => {
    const update = exchange(from, to);
    p.want = p.want.map(update);
    p.avoid = p.avoid.map(update);
    for (const q of p.options) q.items = q.items.map(update);
  };
  swap(p.want[0], mark);
  if (typeof other === "string" && p.want.length === 2 && other !== mark) swap(p.want[1], other);
}

function receipt(p, prev, older, { mix, draw }) {
  // Two conditions are visible on a single receipt. Count ONLY the right
  // product in boxes from the right stall. Each tempting total has a cause.
  const first = p.id === 35 && !p.variant;
  const canUseBoth = older && older.find !== prev.find && typeof prev.find === "string";
  const stall = canUseBoth ? older.find : prev.find;
  const stock = mix(without(stamps, stall, prev.find));
  const product = canUseBoth ? prev.find : stock.pop();
  const alt = first ? "star" : stock.pop();
  const spare = first ? "apple" : stock.pop();
  const market = { 33: [1, 1], 35: [1, 2], 36: [2, 2], 37: [2, 3], 38: [3, 1], 40: [3, 3] };
  const amounts = (!p.variant && market[p.id]) || [
    1 + draw(p.rank === 4 ? 3 : 2),
    1 + draw(p.rank >= 3 ? 3 : 2),
  ];
  const total = amounts[0] + amounts[1];
  // The introductory market has a single decoy. Later, both matching
  // boxes contain something to ignore. The last tier uses two different
  // decoys, so merely dropping every copy of one shape no longer works.
  // Keep the misleading counts distinct, and each box within four slots.
  const advanced = p.rank >= 3;
  const otherSpare = p.rank === 4 ? stock.pop() : spare;
  const others = advanced ? 2 : 1;
  const outsiders = advanced ? 3 : 2 + draw(first ? 1 : 2);
  const row = (mark, n, extra) => ({
    mark,
    items: mix([...Array(n).fill(product), ...(extra ? [extra] : [])]),
  });
  const bins = mix([
    row(stall, amounts[0], spare),
    row(stall, amounts[1], advanced && otherSpare),
    row(alt, outsiders, draw(2) && spare),
  ]);
  const one = Math.max(...amounts);
  const numbers = mix([one, total, total + others, total + outsiders]);
  p.link = {
    key: stall,
    fromBoth: Boolean(canUseBoth),
    bins,
    one,
    all: total + outsiders,
    bulk: total + others,
  };
  p.grid = bins.flatMap((x) => x.items);
  p.cols = Math.max(...bins.map((b) => b.items.length));
  p.wanted = [product];
  p.options = numbers;
  p.answers = [numbers.indexOf(total)];
}

// The fixed first journey is also a sequence of gestures. Direct a few
// opening layouts so the same slot cannot answer both first lessons or
// three single-answer questions in a row. The regression test checks the
// whole route. Keep the passenger, stamp, decoys and remixes unchanged.
const openingSlot = { 7: 0, 9: 0, 40: 1, 44: 2, 82: 0, 104: 3, 106: 1, 122: 2 };

function authored(p, { mix }, silhouettes) {
  // This market case is the first true two-stamp deduction. The first
  // journey is about banana ice cream. Replays change both facts.
  if (p.id === 35) {
    if (p.part === 0) {
      const wanted = p.variant ? mix(without(silhouettes, "ice", "apple", "banana", "cake"))[0] : "ice";
      p.wanted = [wanted];
      p.options = mix([wanted, ...mix(without(silhouettes, wanted)).slice(0, 2)]).map((v) => [v]);
      p.answers = [p.options.findIndex((x) => x[0] === wanted)];
    }
    if (p.part === 1) {
      const [a, b, c] = p.variant
        ? mix(["melon", "cake", "donut", "apple", "banana"])
        : ["banana", "apple", "gift"];
      const group = p.variant ? mix([a, b, b]) : [a, b, b];
      const hole = p.variant ? mix([3, 4, 5])[0] : 3;
      const target = group[hole % 3];
      p.chain = [...group, ...group, group[0]];
      p.period = 3;
      p.missing = hole;
      p.chain[hole] = null;
      p.options = mix([a, b, c]);
      p.answers = [p.options.indexOf(target)];
    }
  }
  if (p.variant) return;
  // The first three two-object searches should not teach a motor
  // shortcut. Each pair is disjoint from the preceding one.
  if (p.twoLost) {
    const pair = { 10: [0, 3], 17: [1, 4], 20: [2, 0] }[p.id];
    if (pair) {
      const options = p.options.slice();
      const extras = options.filter((x) => p.after.includes(x));
      p.options = options.map((_, i) =>
        pair.includes(i) ? options[p.answers[pair.indexOf(i)]] : extras.shift(),
      );
      p.answers = pair;
    }
  }
  const seat =
    p.part === 0
      ? openingSlot[p.id]
      : p.id === 128 && p.part === 5
        ? 1
        : p.id === 135 && p.part === 2
          ? 2
          : undefined;
  if (seat !== undefined) {
    const choices = p.rows || p.options;
    const [prior] = p.answers;
    [choices[prior], choices[seat]] = [choices[seat], choices[prior]];
    p.answers = [seat];
  }
  if (p.id === 32) {
    p.wanted = ["duck"];
    p.grid = ["duck", "ball", "apple", "duck", "mug", "duck", "apple", "bell"];
    p.options = [3, 4, 2, 5];
    p.answers = [0];
  }
  if (p.id === 34 && p.kind === "count") {
    p.wanted = ["ball", "rocket"];
    p.grid = mix([
      "ball",
      "rocket",
      "ball",
      "ball",
      "rocket",
      "key",
      "ice",
      "apple",
      "flower",
      "duck",
      "ice",
      "key",
    ]);
    p.options = [6, 4, 7, 5];
    p.answers = [3];
  }
  if (p.id === 52) {
    // A straight tile can only be turned once. A corner lets the second
    // lesson introduce two quarter turns, in the same three-cell space.
    const i = p.editable[0];
    if ([5, 10].includes(p.reference[i])) return;
    p.initial[i] = ((p.reference[i] << 2) & 15) | (p.reference[i] >> 2);
  }
}

export function connect(p, linked, prev, older, rng, silhouettes) {
  const { draw, mix } = rng;
  if (p.kind === "wire") p.lamp = mix(["star", "flower", "gift", "key", "bell", "gem"])[0];
  authored(p, rng, silhouettes);
  if (!linked) return;
  const key = prev.find;
  if (p.kind === "count") return receipt(p, prev, older, rng);
  if (p.kind === "alibi") {
    assignBags(p, key, older?.find);
    p.link = { key };
    return;
  }
  // Keep the label distinct from the symbols printed on an envelope.
  // Otherwise a child could simply tap their last answer again.
  const pool = p.kind === "shade" ? silhouettes : stamps;
  if (typeof key === "string" && ["lost", "pattern", "shade", "mirror", "scale"].includes(p.kind)) {
    const taken = [key, ...(p.before || p.line || p.symbols || p.chain || []), ...p.options.flat()];
    const symbol = mix(without(pool, ...taken))[0];
    const update = (x) => (x === key ? symbol : x);
    for (const field of ["before", "after", "options", "line", "symbols", "chain", "wanted"]) {
      if (p[field]) p[field] = p[field].map((x) => (Array.isArray(x) ? x.map(update) : update(x)));
    }
  }
  const mark = labelOther(p, key, rng);
  let real, other;
  switch (p.kind) {
    case "lost": {
      if (p.twoLost) {
        const [a, b] = mix(p.options.filter((x) => p.after.includes(x)));
        real = p.after;
        other = shuffled(without(p.before, a, b), mix);
        break;
      }
      const distractor = mix(without(p.options, answer(p)))[0];
      const line = (x) =>
        p.rank < 3 ? p.before.map((k) => (k === x ? null : k)) : shuffled(without(p.before, x), mix);
      real = p.rank < 3 ? line(answer(p)) : p.after;
      other = line(distractor);
      break;
    }
    case "shade":
      real = p.wanted;
      if (p.beam) {
        // Both strips are feasible. The seal is needed on the very first tap.
        const [u, v] = mix(without(p.options, ...p.wanted));
        other = draw(2) ? [u, p.wanted[2], v] : [v, u, p.wanted[0]];
      } else other = mix(p.options.filter((a) => a !== answer(p)))[0];
      break;
    case "pattern": {
      real = p.chain;
      const wrong = mix(without(p.options, answer(p)))[0];
      other = p.chain.map(exchange(answer(p), wrong));
      break;
    }
    case "walk":
      real = p.moves;
      other = falseTrail(p, rng);
      break;
    case "mirror":
      real = p.line;
      other = mix(p.options.filter((a) => a !== answer(p)))[0]
        .slice()
        .reverse();
      break;
    case "scale": {
      real = p.basket;
      const value = answer(p);
      const candidates = [];
      for (let n = 1; n <= 4; n++) {
        for (let j = 0; j <= (p.symbols.length === 1 ? 0 : n); j++) {
          const value2 = (n - j) * p.weights[0] + j * (p.weights[1] || 0);
          if (value2 !== value && value2 <= 9)
            candidates.push({ basket: times(n, (i) => (i < j ? 1 : 0)), value: value2 });
        }
      }
      const choices = mix(candidates).sort(
        (a, b) =>
          Number(p.options.includes(b.value)) - Number(p.options.includes(a.value)) ||
          Math.abs(a.basket.length - real.length) - Math.abs(b.basket.length - real.length),
      );
      other = mix(choices[0].basket);
      if (!p.options.includes(choices[0].value)) {
        const pos = (p.answers[0] + 1 + draw(p.options.length - 1)) % p.options.length;
        p.options[pos] = choices[0].value;
      }
      break;
    }
    default:
      throw Error("Unsupported linked clue " + p.kind);
  }
  p.link = {
    key,
    rows: mix([
      { mark: key, line: real },
      { mark, line: other },
    ]),
  };
}
