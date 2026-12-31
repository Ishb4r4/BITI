// A letter can be opened in any order. In later packs, every two
// letters agree on at least one tempting wrong stamp.
const cells = (n) => Array.from({ length: n * n }, (_, i) => i);
export function postage(rank, deck, mix) {
  const [a, b, c, d, e] = deck;
  const plans = [
    [
      [a, b],
      [a, c],
    ],
    [
      [a, b, c],
      [a, d, e],
    ],
    [
      [a, b, c],
      [a, c, d],
      [a, b, d],
    ],
    [
      [a, b, c, d],
      [a, c, d, e],
      [a, b, d, e],
      [a, b, c, e],
    ],
  ];
  const letters = mix(plans[rank - 1]).map(mix);
  const options = mix(deck.slice(0, [3, 4, 4, 5][rank - 1]));
  return { letters, options, answers: [options.indexOf(a)] };
}

// Each cut joins the next two frames. There is one head, one tail and
// no forks. The order of the loose frames never gives the whole chain away.
export function cuttingRoom(rank, deck, mix) {
  const line = deck.slice(0, rank + 1);
  const cuts = mix(line.slice(1).map((x, i) => [line[i], x]));
  if (rank >= 3 && cuts.every(([x], i) => x === line[i])) cuts.unshift(cuts.pop());
  const options = mix(line);
  if (rank > 1 && options.every((v, i) => v === line[i])) options.push(options.shift());
  return { cuts, options, answers: line.map((x) => options.indexOf(x)) };
}

// Waves travel through other buoys and water. Every extra reading is
// necessary: leaving out ANY buoy must allow at least two shells.
export function stepsApart(a, b, n) {
  return Math.abs((a % n) - (b % n)) + Math.abs(Math.floor(a / n) - Math.floor(b / n));
}
// A counting trail never leaves the grid or cuts diagonally. Prefer an
// equally short route through open water, then shells, then other buoys.
export function countSteps(p, start, end) {
  const { n, buoys, shells } = p;
  const cost = cells(n).map((i) => (buoys.some((b) => b.at === i) ? 10 : shells.includes(i) ? 1 : 0));
  const visit = (at) => {
    if (at === end) return { route: [], weight: 0 };
    const dx = Math.sign((end % n) - (at % n)),
      dy = Math.sign(Math.floor(end / n) - Math.floor(at / n));
    let best;
    for (const delta of [dx, dy * n]) {
      if (!delta) continue;
      const next = at + delta,
        nextPath = visit(next);
      const weight = cost[next] + nextPath.weight;
      if (!best || weight < best.weight) best = { route: [next, ...nextPath.route], weight };
    }
    return best;
  };
  return visit(start).route;
}
const reefs = new Map();
function layouts(n, k) {
  const key = n * 10 + k;
  if (reefs.has(key)) return reefs.get(key);
  const pool = [],
    all = cells(n);
  const distances = all.map((i) => all.map((j) => stepsApart(i, j, n)));
  function add(anchors, from) {
    if (anchors.length < k) {
      for (let i = from; i <= all.length - (k - anchors.length); i++) add([...anchors, i], i + 1);
      return;
    }
    const shells = all.filter((i) => !anchors.includes(i));
    for (const goal of shells) {
      const rings = anchors.map((i) => distances[i][goal]);
      if (Math.max(...rings) > 4) continue;
      const missing = new Set();
      let unique = true;
      for (const j of shells) {
        if (j === goal) continue;
        let mismatches = 0,
          which;
        for (let t = 0; t < k; t++)
          if (distances[anchors[t]][j] !== rings[t]) {
            mismatches++;
            which = t;
          }
        if (!mismatches) {
          unique = false;
          break;
        }
        if (mismatches === 1) missing.add(which);
      }
      if (unique && missing.size === k) pool.push({ anchors, shells, goal });
    }
  }
  add([], 0);
  reefs.set(key, pool);
  return pool;
}
export function sounding(rank, deck, draw, mix) {
  const n = rank === 4 ? 4 : 3;
  let anchors, shells, goal;
  if (rank < 3) {
    // Start with a single step, then teach counting around a turn.
    const all = cells(n);
    const source = rank === 1 ? all[draw(9)] : 4;
    anchors = [source];
    const ring = all.filter((i) => stepsApart(source, i, n) === rank);
    goal = ring[draw(ring.length)];
    const others = mix(all.filter((i) => i !== source && !ring.includes(i)));
    shells = [goal, ...others.slice(0, rank * 2)].sort((a, b) => a - b);
  } else {
    const pool = layouts(n, rank - 1);
    const layout = pool[draw(pool.length)];
    anchors = layout.anchors;
    shells = layout.shells.slice();
    goal = layout.goal;
  }
  const buoys = anchors.map((at) => ({ at, distance: stepsApart(at, goal, n) }));
  return { n, buoys, shells, cells: deck.slice(0, n * n), answers: [goal] };
}
