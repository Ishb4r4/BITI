// All evidence is generated from the same plain puzzle the verifier sees.
// Labels describe the visible information, including the order, without
// exposing hidden memory slots or a hidden solution to a screen reader.
import { stepsApart, countSteps } from "../src/afterparty.mjs";
import { canTap, target, powered, multi } from "../src/trail.mjs";
import { passenger } from "../src/night-cases.mjs";
import { nameOf, list, direction, spot, matchingPassenger, markName } from "./clues.js";
import { control } from "./atlas.js";
import { icon } from "./night-art.js";
import { pin } from "./luggage.js";
import { portrait } from "./night-faces.js";

const join = (a, fn) => a.map(fn).join("");
const chip = (x, cls = "", extra = "") =>
  `<span class="lx-chip ${cls}" aria-hidden="true">${x ? pin(x) : ""}${extra}</span>`;
const pins = (a) => join(a, (k) => chip(k));
// A nonvisual player still infers the object from its shape. A first hint
// describes both sides the same way, just as both rows turn into shadows.
const outline = {
  apple: ["redondo com uma folha no topo", "round with a leaf on top"],
  duck: ["cabeça redonda com bico e cauda curta", "round head with a beak and short tail"],
  key: ["aro com uma haste dentada", "ring with a toothed stem"],
  fish: ["oval com uma cauda aberta em leque", "oval with a fan-shaped tail"],
  bell: ["cúpula com uma bolinha embaixo", "dome with a small ball underneath"],
  ice: ["topo ondulado sobre um cone", "wavy top on a cone"],
  star: ["cinco pontas", "five points"],
  mug: ["copo com uma alça", "cup with a handle"],
  flower: ["pétalas em volta de um círculo e haste com folhas", "petals around a circle and a leafy stem"],
  rocket: ["ponta para o alto, duas asas e fogo na base", "pointed nose, two fins and a flame"],
  banana: ["meia-lua com cabo", "crescent with a short stem"],
  bow: ["duas voltas com duas fitas penduradas", "two loops with two ribbons hanging down"],
  gift: ["caixa com duas voltas de fita em cima", "box with two ribbon loops on top"],
  cake: ["fatia em camadas com uma fruta em cima", "layered slice with fruit on top"],
  gem: ["topo reto, cantos cortados e uma ponta embaixo", "flat top, cut corners and a point underneath"],
};
export const shapes = (items, tr) => items.map((k) => tr(...outline[k])).join(". ");
const rack = (body, label, extra = "") =>
  `<div class="lx-rack ${extra}" role="img" aria-label="${label}">${body}</div>`;
const bench = (body) => `<div class="lx-bench">${body}</div>`;
const counters = (n, body, label, type = "") =>
  `<div class="lx-matrix ${type}" style="--cols:${n}" role="group" aria-label="${label}">${body}</div>`;
const tick = icon("check"),
  cross = icon("x");
const hole = `<b>?</b>`;
function button(p, s, k, tr, body, label, cls = "") {
  const hot = s.help === 2 && k === target(p, s),
    miss = s.misses.includes(k);
  const hit =
    (multi(p) || p.kind === "film" || p.beam || s.solved) &&
    s.hits.includes(k) &&
    p.kind !== "grid" &&
    p.kind !== "echo";
  const result = hit ? "hit" : miss ? "miss" : hot ? "show" : "";
  const sign = hit ? tick : miss ? cross : hot ? icon("light") : "";
  const mark = sign ? `<i class="lx-sign">${sign}</i>` : "";
  const desc = hit
    ? tr("Correto. ", "Correct. ")
    : miss
      ? tr("Tente outro. ", "Try another. ")
      : hot
        ? tr("Dica, toque aqui. ", "Hint, tap here. ")
        : "";
  const shortcut = p.kind === "count" || p.kind === "scale" ? p.options[k] : k + 1;
  const attr = `data-result="${result}" ${canTap(p, s, k) ? "" : "disabled"} ${shortcut <= 9 ? 'aria-keyshortcuts="' + shortcut + '"' : ""}`;
  return control("pick-" + k, body + mark, "lx-choice " + cls, desc + label, attr);
}
// The postmark is a pinned fact, never another button. Both rows are
// readable on a silent phone, with a keyboard or with a screen reader.
export function postmark(value, tr) {
  return `<span class="dt-seal" role="img" aria-label="${markName(value, tr)}">${typeof value === "number" ? "<b>" + value + "</b>" : pin(value)}</span>`;
}
function beamSlots(p, s, values, active) {
  if (!p.beam) return pins(values);
  return join(values, (x, i) =>
    chip(
      x,
      active && i < s.hits.length
        ? "lx-lit"
        : (active || (!s.help && !s.hits.length && !s.misses.length)) && i === s.hits.length
          ? "lx-aim"
          : "",
    ),
  );
}
function found(p, s, x) {
  return p.twoLost && s.hits.some((k) => p.options[k] === x);
}
function lineDrawing(p, s, tr, values, active) {
  const guide = active && (s.solved || s.help);
  switch (p.kind) {
    case "shade":
      return [
        `<span class="dt-outline ${active && s.solved ? "open" : ""}">${beamSlots(p, s, values, active)}</span>`,
        active && s.solved ? list(values, tr) : shapes(values, tr),
      ];
    case "walk":
      return [
        join(values, (d) => `<b class="lx-direction" style="--turn:${(d - 1) * 90}deg">${icon("arrow")}</b>`),
        values.map((d) => direction(d, tr)).join(", "),
      ];
    case "mirror":
      return [
        join(values, (x, i) => chip(x, "", guide ? "<i>" + (values.length - i) + "</i>" : "")),
        list(values, tr),
      ];
    case "scale":
      return [
        join(values, (k) => chip(p.symbols[k], "", guide ? "<i>" + p.weights[k] + "</i>" : "")),
        list(
          values.map((k) => p.symbols[k]),
          tr,
        ),
      ];
    case "count":
      return [
        join(values, (k) =>
          chip(k, s.solved || s.help ? (active && p.wanted.includes(k) ? "counted" : "faded") : ""),
        ),
        list(values, tr),
      ];
    case "lost":
    case "pattern": {
      const gap = tr("espaço vazio", "blank");
      const shown =
        active && s.solved ? (p.kind === "lost" ? p.before : values.map((v) => v || p.find)) : values;
      return [
        join(shown, (k, i) => {
          if (!k) return chip(null, "lx-gap", hole);
          if (p.kind === "lost")
            return chip(
              k,
              s.solved && active && !p.after.includes(k)
                ? "recovered"
                : guide && p.after.includes(k)
                  ? "matched"
                  : "",
            );
          return chip(
            k,
            guide && i === p.missing - p.period ? "lit" : active && i === p.missing ? "recovered" : "",
          );
        }),
        shown.map((k) => (k ? nameOf(k, tr) : gap)).join(", "),
      ];
    }
    default:
      throw Error("No evidence row");
  }
}
function ledger(p, s, tr) {
  const bins = p.link.bins;
  const rows = bins || p.link.rows;
  const lesson = (p.id === 8 || p.id === 10 || p.id === 33) && !p.variant;
  const guided = lesson || s.help || s.solved || s.misses.length > 0 || s.hits.length > 0;
  const size = Math.max(p.before?.length || 0, ...rows.map((x) => (x.line || x.items).length));
  const emit = (mark, line, opening = false) => {
    const active = mark === p.link.key;
    const [data, label] = opening
      ? [
          join(line, (v) =>
            chip(v, found(p, s, v) ? "recovered" : s.help && p.after.includes(v) ? "matched" : ""),
          ),
          list(line, tr),
        ]
      : lineDrawing(p, s, tr, line, active);
    const stamp = opening ? `<small>${tr("Antes", "Before")}</small>` : postmark(mark, tr);
    const desc = opening ? tr("Antes. ", "Before. ") : tr("Selo ", "Stamp ") + markName(mark, tr) + ". ";
    const focus = opening ? " prior" : guided ? (active ? " selected" : " excluded") : "";
    return `<div class="dt-row${focus}" role="img" aria-label="${desc + label}"><span class="dt-label">${stamp}</span><span class="dt-print">${data}</span></div>`;
  };
  return `<div class="dt-ledger" style="--length:${size}">${p.before ? emit(null, p.before, true) : ""}${join(rows, (x) => emit(x.mark, x.line || x.items))}</div>`;
}
function missing(p, s, tr) {
  const lost = p.options[p.answers[0]];
  const after = s.solved ? p.before : p.rank < 3 ? p.before.map((x) => (x === lost ? null : x)) : p.after;
  const alpha = (x) =>
    found(p, s, x)
      ? "recovered"
      : s.help && p.after.includes(x)
        ? "matched"
        : s.solved && !p.after.includes(x)
          ? "recovered"
          : "";
  const strip = (items, label) =>
    rack(
      `<b>${label}</b><div>${join(items, (k) => (k ? chip(k, alpha(k)) : chip(null, "lx-gap", hole)))}</div>`,
      label + ". " + items.map((x) => (x ? nameOf(x, tr) : tr("espaço vazio", "blank"))).join(", "),
      "lx-strip",
    );
  return bench(
    strip(p.before, tr("Antes", "Before")) +
      strip(after, s.solved ? tr("Achou", "Found") : tr("Depois", "After")),
  );
}
function repeat(p, s, tr) {
  const line = p.chain.map((x) => x || (s.solved ? p.options[p.answers[0]] : null));
  const mark = s.help || s.solved;
  const label = line
    .map(
      (x, i) =>
        (x ? nameOf(x, tr) : tr("espaço vazio", "blank")) + (mark && (i + 1) % p.period === 0 ? "." : ","),
    )
    .join(" ")
    .slice(0, -1);
  return bench(
    rack(
      `<div style="--steps:${line.length}" class="${mark ? "grouped" : ""}">${join(line, (x, i) => {
        const lit = mark && i === p.missing - p.period;
        const cls = !x ? "lx-gap" : lit ? "lit" : i === p.missing ? "recovered" : "";
        const edge = i % p.period === 0 ? " first" : (i + 1) % p.period === 0 ? " last" : "";
        return chip(x, cls + edge, x ? "" : hole);
      })}</div>`,
      label,
      "lx-repeat",
    ),
  );
}
function count(p, s, tr) {
  const marked = s.solved || s.help;
  const field = join(p.grid, (k) => chip(k, !marked ? "" : p.wanted.includes(k) ? "counted" : "faded"));
  return (
    rack(pins(p.wanted), tr("Conte ", "Count ") + list(p.wanted, tr), "lx-wanted") +
    bench(counters(p.cols, field, tr("Caixa. ", "Box. ") + list(p.grid, tr), "lx-box"))
  );
}
function echo(p, s, tr) {
  const values = p.answers.map((k, i) =>
    s.preview || p.rank < 3 || i < s.hits.length ? p.options[k] : null,
  );
  const desc = values.map((x, i) => [i + 1, x ? nameOf(x, tr) : tr("oculto", "hidden")].join(" ")).join(", ");
  const line = join(values, (v, i) => {
    const complete = i < s.hits.length,
      here = !s.preview && i === s.hits.length;
    return chip(
      v,
      complete ? "heard" : here ? "hear" : "",
      complete ? `<i>${tick}</i>` : v ? "" : `<b>${i + 1}</b>`,
    );
  });
  return bench(rack(line, desc, "lx-echo"));
}
function footprints(p, s, tr) {
  const north = ["↑", "→", "↓", "←"];
  const moves = rack(
    join(p.moves, (d) => `<b class="lx-direction" style="--turn:${(d - 1) * 90}deg">${icon("arrow")}</b>`),
    p.moves.map((d) => north[d] + " " + direction(d, tr)).join(", "),
    "lx-route",
  );
  const buttons = join(p.cells, (item, k) => {
    const start = p.start === k,
      step = p.path.indexOf(k);
    const label = spot(k, p.n, tr) + ". " + (start ? "Biti" : nameOf(item, tr));
    if (start)
      return `<span class="lx-origin" role="img" aria-label="${label}">${portrait(9, s.solved ? "happy" : "idle")}</span>`;
    const part = (s.help || s.solved) && step > 0 && (step < p.moves.length || s.solved);
    return button(
      p,
      s,
      k,
      tr,
      chip(item, part ? "foot" : "", part ? `<i>${step}</i>` : ""),
      label + (part ? tr(". Passo ", ". Step ") + step : ""),
      "lx-step",
    );
  });
  return (
    (p.link ? ledger(p, s, tr) : moves) +
    bench(counters(p.n, buttons, tr("Comece no Biti", "Start at Biti"), "lx-land"))
  );
}
// Two strokes give the wire a brass jacket and a glowing inner filament.
// Each port ends at the cell boundary, so only matching ports really touch.
const ports = [
  [50, 0],
  [100, 50],
  [50, 100],
  [0, 50],
];
function trail(mask) {
  const ends = ports.filter((_, i) => mask & (1 << i));
  return ends.length === 1 ? "M" + ends[0] + " L50 50" : "M" + ends[0] + " Q50 50 " + ends[1];
}
function wires(p, s, tr) {
  const lit = powered(p, s.masks),
    key = target(p, s);
  const tiles = join(s.masks, (mask, k) => {
    if (!mask) return '<span class="lx-stud" aria-hidden="true"></span>';
    const start = k === p.start,
      end = k === p.end;
    const lines = trail(mask),
      glow = lit.includes(k);
    const next = s.help > 0 && k === key;
    const base = `<svg viewBox="0 0 100 100" class="lx-wire" aria-hidden="true"><path d="${lines}" stroke="#301b3b" stroke-width="30"/><path d="${lines}" stroke="${glow ? "#ed582b" : "#596483"}" stroke-width="22"/><path d="${lines}" stroke="${glow ? "#fff890" : "#b7cded"}" stroke-width="11"/>${next ? `<path d="${trail(p.reference[k])}" stroke="#552047" stroke-dasharray="7 6" stroke-width="6"/>` : ""}</svg>`;
    const label = spot(k, p.n, tr) + ". ";
    const suffix = glow ? tr(" Aceso.", " On.") : "";
    const conn = (v) => ports.flatMap((_, i) => (v & (1 << i) ? direction(i, tr) : [])).join(", ");
    const role = start ? tr("Raio. ", "Bolt. ") : end ? tr("Lâmpada. ", "Bulb. ") : "";
    const terminal = role ? `<i class="lx-power">${icon(start ? "bolt" : "light")}</i>` : "";
    const cls = glow ? " lit" : "";
    if (!p.editable.includes(k))
      return `<span role="img" aria-label="${label + role + conn(mask) + suffix}" class="lx-fixed${cls}">${base}${terminal}</span>`;
    return button(
      p,
      s,
      k,
      tr,
      base + `<b class="lx-rotate">${icon("retry")}</b>`,
      label +
        tr("Girar. ", "Turn. ") +
        conn(mask) +
        suffix +
        (next ? tr(" Alinhe com ", " Match ") + conn(p.reference[k]) : ""),
      "lx-rotor" + cls + (next ? " align" : ""),
    );
  });
  return bench(counters(p.n, tiles, tr("Do raio à lâmpada", "From bolt to bulb"), "lx-panel"));
}
function suspects(p, s, tr) {
  const double = p.kind === "double";
  const data = p.rows || p.options;
  const guide = double
    ? ""
    : rack(
        `<span><i>${tick}</i>${pins(p.want)}</span>` +
          (p.avoid.length ? `<span><i>${cross}</i>${pins(p.avoid)}</span>` : ""),
        tr("Tem ", "Has ") +
          list(p.want, tr) +
          (p.avoid.length ? tr(". Não tem ", ". Doesn't have ") + list(p.avoid, tr) : ""),
        "lx-search",
      );
  const cast = join(data, (item, k) => {
    const found = s.hits.includes(k);
    const label = passenger(item.id, tr);
    const info = double
      ? tr("Falou ", "Said ") + list(item.said, tr) + tr(". Levou ", ". Packed ") + list(item.bag, tr)
      : list(item.items, tr);
    const truth = double && s.help === 1 && k === matchingPassenger(p, s);
    const line = (a) =>
      join(a, (x, i) => {
        const mark =
          double && found && item.said[i] !== item.bag[i]
            ? "recovered"
            : truth
              ? "truth"
              : double || !s.help
                ? ""
                : p.avoid.includes(x)
                  ? "avoid"
                  : p.want.includes(x)
                    ? "wanted"
                    : "";
        return chip(x, mark);
      });
    const title = `<span class="lx-face">${portrait(item.id, found ? "caught" : s.misses.includes(k) ? "suspect" : "idle")}<b>${label}</b></span>`;
    const upper = double ? `<span class="lx-said">${line(item.said)}</span>` : "";
    const bag = `<span class="lx-packed">${line(item.items || item.bag)}</span>`;
    return button(p, s, k, tr, upper + title + bag, label + ". " + info, "lx-person");
  });
  return (
    guide + `<div class="lx-cast" style="--size:${data.length}" data-count="${data.length}">${cast}</div>`
  );
}
function blanks(p, s, tr) {
  const now = p.blanks[s.hits.length];
  const row = Math.floor(now / p.n);
  const crossCheck = p.rank === 4 && s.hits.length === 0;
  const visible = p.grid.map((x, i) => x || p.options[s.hits[p.blanks.indexOf(i)]]);
  const label = visible
    .map(
      (x, i) =>
        (i % p.n ? "" : tr("Fila ", "Row ") + (Math.floor(i / p.n) + 1) + ". ") +
        (x ? nameOf(x, tr) : i === now ? tr("interrogação", "question mark") : tr("vazio", "blank")),
    )
    .join(", ");
  const line = join(visible, (x, i) =>
    chip(
      x,
      i === now
        ? "lx-gap"
        : (crossCheck ? i % p.n === now % p.n : Math.floor(i / p.n) === row)
          ? "active-row"
          : !p.grid[i] && x
            ? "recovered"
            : "",
      !x && i === now ? hole : "",
    ),
  );
  return bench(counters(p.n, line, label, "lx-skygrid"));
}
function balance(p, s, tr) {
  const weights = join(p.symbols, (x, i) =>
    i === 1 && p.pair
      ? `<span>${chip(p.symbols[0])} + ${chip(x)} = ${p.weights[0] + p.weights[1]}</span>`
      : `<span>${chip(x)} = ${p.weights[i]}</span>`,
  );
  const objects = join(p.basket, (i) =>
    chip(p.symbols[i], "", s.help || s.solved ? `<i>${p.weights[i]}</i>` : ""),
  );
  const numbers = p.symbols
    .map((x, i) =>
      i === 1 && p.pair
        ? nameOf(p.symbols[0], tr) + " + " + nameOf(x, tr) + " = " + (p.weights[0] + p.weights[1])
        : nameOf(x, tr) + " = " + p.weights[i],
    )
    .join(". ");
  const legend = rack(weights, numbers, "lx-values");
  const tray = rack(
    `<div class="lx-pan">${objects}</div><b>${s.solved ? p.options[p.answers[0]] : "?"}</b>`,
    tr("Na balança. ", "On the scale. ") +
      list(
        p.basket.map((i) => p.symbols[i]),
        tr,
      ),
    "lx-scale",
  );
  return legend + (p.link ? ledger(p, s, tr) : tray);
}
// The three places beyond the party. Each board can be read in order,
// without color, motion or any prior knowledge of the eventual answer.
function mailbag(p, s, tr) {
  const wrong = s.misses.includes(s.last) ? p.options[s.last] : null;
  const rows = join(p.letters, (row, i) => {
    const absent = wrong && !row.includes(wrong);
    const line = join(row, (x) =>
      chip(
        x,
        s.solved && x === p.find ? "counted" : s.help && i > 0 && !p.letters[0].includes(x) ? "faded" : "",
      ),
    );
    const name = tr("Carta ", "Letter ") + (i + 1) + ". " + list(row, tr);
    return rack(`<i aria-hidden="true">${i + 1}</i>${line}`, name, "dt-letter" + (absent ? " dt-empty" : ""));
  });
  return `<div class="dt-mailbag" style="--letters:${p.letters.length}">${rows}</div>`;
}
const scallop = `<svg class="dt-valve" viewBox="0 0 80 76" aria-hidden="true">
<g stroke-linecap="round" stroke-linejoin="round">
<path d="M24 58Q-4 38 10 27Q5 14 22 15Q27 3 40 10Q54 3 59 15Q75 14 71 29Q84 40 55 59L58 67Q39 73 22 66Z" fill="url(#lite-pink)" stroke="#773555" stroke-width="3"/>
<path d="M24 56Q12 41 10 28M29 53L22 15M40 51V10M51 53L59 15M55 55L71 29" fill="none" stroke="#fff2bd" stroke-width="3"/>
<ellipse cx="40" cy="40" rx="22" ry="21" fill="#fff9db" stroke="#e77e62" stroke-width="2"/></g></svg>`;
function reef(p, s, tr) {
  const guide = p.buoys[0];
  const missed = s.misses.includes(s.last);
  const mismatch = missed && p.buoys.find((b) => stepsApart(b.at, s.last, p.n) !== b.distance);
  const tracing = mismatch || (p.buoys.length === 1 && (s.solved || s.help === 2) ? guide : null);
  const path = tracing ? countSteps(p, tracing.at, mismatch ? s.last : p.answers[0]) : [];
  const tiles = join(p.cells, (item, at) => {
    const step = path.indexOf(at) + 1;
    const hop = step
      ? '<i class="dt-hop" data-step="' + step + '" style="--i:' + step + '" aria-hidden="true"></i>'
      : "";
    const buoy = p.buoys.find((b) => b.at === at);
    const pos = spot(at, p.n, tr) + ". ";
    if (buoy) {
      const highlight =
        mismatch === buoy ? " wrong" : s.solved ? " matched" : s.help && buoy === guide ? " first" : "";
      const label =
        pos +
        tr("Boia ", "Buoy ") +
        buoy.distance +
        (mismatch === buoy ? tr(". Confira esta.", ". Check this one.") : "");
      return `<span class="dt-buoy${highlight}" role="img" aria-label="${label}"><b>${buoy.distance}</b>${hop}</span>`;
    }
    if (!p.shells.includes(at)) return `<span class="dt-water" aria-hidden="true">${hop}</span>`;
    const near = s.help && p.buoys.length > 1 && stepsApart(at, guide.at, p.n) === guide.distance;
    const pearl = s.solved && s.hits.includes(at);
    return button(
      p,
      s,
      at,
      tr,
      scallop + chip(item) + hop,
      pos +
        tr("Concha, ", "Shell, ") +
        nameOf(item, tr) +
        (near ? tr(". Serve para a primeira boia.", ". Fits the first buoy.") : ""),
      "dt-shell" + (near ? " dt-near" : "") + (pearl ? " dt-pearl" : ""),
    );
  });
  return `<div class="dt-reef" style="--cols:${p.n}" role="group" aria-label="${tr("Conchas e boias. Conte na vertical ou horizontal.", "Shells and buoys. Count vertically or horizontally.")}">${tiles}</div>`;
}
function splice(p, s, tr) {
  const made = s.hits.map((k) => p.options[k]);
  const tail = made.at(-1);
  const cuts = join(p.cuts, ([a, b]) => {
    const matched = made.includes(b);
    const clue = s.help === 1 && a === tail;
    const label = nameOf(a, tr) + tr(" vem antes de ", " comes before ") + nameOf(b, tr);
    return rack(
      chip(a) + icon("arrow") + chip(b),
      label,
      "dt-cut" + (matched ? " fitted" : clue ? " guided" : ""),
    );
  });
  const slots = join(p.options, (_, i) =>
    made[i]
      ? chip(made[i], "spliced")
      : chip(null, i === made.length ? "lx-gap" : "", i === made.length ? hole : ""),
  );
  const label = made.length
    ? tr("Seu filme. ", "Your movie. ") + list(made, tr)
    : tr("Filme vazio", "Empty film");
  return `<div class="dt-studio"><div class="dt-cuts" data-cuts="${p.cuts.length}">${cuts}</div>${rack(slots, label, "dt-filmstrip")}</div>`;
}
function options(p, s, tr) {
  const reverse = p.kind === "mirror",
    shade = p.kind === "shade";
  const rows = reverse || (shade && !p.beam && p.wanted.length > 1);
  const n = p.options.length;
  const stretch = rows && p.options[0].length > 3;
  const bodies = join(p.options, (x, k) => {
    const number = typeof x === "number";
    const a = Array.isArray(x) ? x : [x];
    const excluded = p.kind === "grid" && s.help > 0 && target(p, s) !== k;
    const art = number ? `<strong>${x}</strong>` : pins(a);
    const label = number ? String(x) : shade && s.help && !s.solved ? shapes(a, tr) : list(a, tr);
    return button(p, s, k, tr, art, label, "lx-option" + (excluded ? " crossed" : ""));
  });
  return `<div class="lx-options ${rows ? "rows" : ""} ${stretch ? "long" : ""} ${shade && s.help && !s.solved ? "shadows" : ""}" style="--size:${n};--items:${rows ? p.options[0].length : 1}" data-count="${n}">${bodies}</div>`;
}
export function evidence(p, s, tr) {
  if (p.link && !["walk", "scale", "alibi"].includes(p.kind)) return ledger(p, s, tr) + options(p, s, tr);
  let clue = "";
  switch (p.kind) {
    case "mail":
      clue = mailbag(p, s, tr);
      break;
    case "sonar":
      return reef(p, s, tr);
    case "film":
      clue = splice(p, s, tr);
      break;
    case "lost":
      clue = missing(p, s, tr);
      break;
    case "pattern":
      clue = repeat(p, s, tr);
      break;
    case "count":
      clue = count(p, s, tr);
      break;
    case "walk":
      return footprints(p, s, tr);
    case "wire":
      return wires(p, s, tr);
    case "shade":
      clue = bench(
        rack(
          beamSlots(p, s, p.wanted, true),
          s.solved ? list(p.wanted, tr) : tr("Sombras. ", "Shadows. ") + shapes(p.wanted, tr),
          "lx-shadow" + (s.solved ? " matched" : ""),
        ),
      );
      break;
    case "mirror":
      clue = bench(
        rack(
          join(p.line, (x, i) => chip(x, "", s.help || s.solved ? `<i>${p.line.length - i}</i>` : "")),
          list(p.line, tr),
          "lx-mirror" + (s.help ? " flipped" : ""),
        ),
      );
      break;
    case "echo":
      clue = echo(p, s, tr);
      break;
    case "grid":
      clue = blanks(p, s, tr);
      break;
    case "scale":
      clue = balance(p, s, tr);
      break;
    case "alibi":
    case "double":
      return suspects(p, s, tr);
  }
  return (
    clue +
    (s.preview ? control("study", tr("Pronto", "Ready") + icon("play"), "lx-go lx-ready") : options(p, s, tr))
  );
}
