import { levels, target, total } from "../src/trail.mjs";
import { places } from "../src/lanterns.mjs";
import { pin, pins } from "./luggage.js";
import { portrait } from "./night-faces.js";
import { scene, seal, icon } from "./night-art.js";
import { stationArt } from "./journey.js";
import { train, seats, markSeat } from "./carriage.js";
import { backdrop } from "./landscape.js";
import { enamel } from "./miniatures.js";
import { control } from "./atlas.js";
import { promptFor, lastPart, matchingPassenger } from "./clues.js";
import { evidence } from "./evidence.js";

const nameLevel = (id, tr) => tr("Fase ", "Level ") + id;
const nameClue = (part, tr) => tr("Pista ", "Clue ") + (part + 1);
function step(p, tr) {
  const count = levels[p.id - 1].length;
  const place = tr(...places[p.world].name);
  return `<span class="q-rail"><span class="q-score">${nameLevel(p.id, tr)}</span>${count > 1 ? `<small>${nameClue(p.part, tr)}/${count}</small>` : `<small class="lx-landname">${place}</small>`}</span>`;
}
export function soundLabel(root, muted, tr) {
  const b = root.querySelector('[data-lx="sound"]');
  if (!b) return;
  b.setAttribute("aria-pressed", String(!muted));
  b.setAttribute("aria-label", muted ? tr("Ligar som", "Turn sound on") : tr("Desligar som", "Mute sound"));
  b.innerHTML = icon(muted ? "mute" : "sound");
}
function audioRow(tr) {
  return `<div class="q-controls">${control("sound", "")}${control("language", tr("EN", "PT"), "", tr("Play in English", "Jogar em português"))}</div>`;
}
const question = `<div class="lx-question"><h1 id="lx-title" tabindex="-1"></h1><p id="lx-sub"></p></div>`;
const footer = `<div class="q-dock"><div class="q-note"><span class="q-buddy"></span><span class="lx-comment"></span></div><div class="q-act"></div></div>`;
function mapLink(tr, cls = "") {
  return control("map", icon("map") + tr("Mapa", "Map"), cls, tr("Mapa das fases", "Level map"));
}
function shell(root, p, tr) {
  const isTrain = p.kind === "bag";
  const cap = `<div class="q-cap">${isTrain ? `<span class="q-brand">${seal}<b>BITI</b></span>` : mapLink(tr, "lx-leave")}${step(p, tr)}${audioRow(tr)}</div>`;
  root.dataset.kind = p.kind;
  root.dataset.level = p.id;
  root.dataset.part = p.part;
  root.dataset.rank = p.rank;
  root.dataset.line = p.world % 4;
  root.dataset.size = isTrain ? p.rows[0].bag.length : "";
  root.dataset.stop = p.id - 1;
  if (isTrain) {
    root.innerHTML = `${pins}${enamel}<div class="q-console">
    ${cap}<div class="q-titlebox"><h1 id="q-title" tabindex="-1"></h1><p id="q-sub"></p></div>
    ${train}${footer}<div class="q-bottom">${control("map", icon("map") + tr("Mapa das fases", "Level map"))}</div>
  </div>`;
    const sky = root.querySelector(".q-sky");
    if (p.world === 0) {
      const view = stationArt(p.world);
      sky.style.setProperty("--view", view.colors);
      sky.innerHTML = scene(view, p.world);
    } else {
      sky.classList.add("lx-distant");
      sky.innerHTML = backdrop(p.world);
    }
    root.querySelector(".lx-comment").id = "q-comment";
    root.querySelector(".q-train").setAttribute("aria-label", tr("Passageiros", "Passengers"));
    root.querySelector(".q-seats").innerHTML = p.rows
      .map(seats(tr, (k, body, attr) => `<button type="button" data-lx="pick-${k}" ${attr}>${body}</button>`))
      .join("");
  } else {
    root.innerHTML = `${pins}${enamel}<div class="lx-stage">
   ${backdrop(p.world)}${cap}
   ${question}
   <section class="lx-play" aria-labelledby="lx-title" aria-describedby="lx-sub"></section>
   ${footer}</div>`;
  }
  root.setAttribute("aria-labelledby", isTrain ? "q-title" : "lx-title");
}
function showTrain(root, p, s, tr) {
  const hot = s.help > 0 && target(p, s);
  root.querySelectorAll(".q-seat").forEach((el, k) => {
    const result = s.solved ? (s.hits.includes(k) ? "hit" : "other") : s.misses.includes(k) ? "same" : "";
    markSeat(el, p.rows[k], result);
    el.classList.toggle("lx-see", s.help === 2 && k === hot);
    el.classList.toggle("lx-compare", s.help === 1 && k === matchingPassenger(p, s));
    if (!el.dataset.speech) el.dataset.speech = el.getAttribute("aria-label");
    el.setAttribute(
      "aria-label",
      (s.help === 2 && k === hot ? tr("Dica, toque aqui. ", "Hint, tap here. ") : "") + el.dataset.speech,
    );
  });
}
function action(run, tr, revisit) {
  const { p, s } = run;
  if (s.solved) {
    const destination = !lastPart(p)
      ? nameClue(p.part + 1, tr)
      : run.bonus
        ? tr("Outro", "Another")
        : revisit
          ? tr("Mapa", "Map")
          : p.id === total
            ? tr("A festa", "Party")
            : nameLevel(p.id + 1, tr);
    return control("next", destination + icon("arrow"), "q-next");
  }
  if (s.preview) return "";
  const study = p.kind === "echo" && p.rank >= 3;
  const peek = study ? control("look", icon("eye") + tr("Rever", "Peek"), "q-hint") : "";
  const hint =
    s.help === 2
      ? ""
      : control("hint", icon("light") + (s.help ? tr("Mostrar", "Show") : tr("Dica", "Hint")), "q-hint");
  return peek + hint;
}
// Leave the scenery and the selected seat alone during feedback. In particular
// a quick series of clues must never replay the entrance of the whole screen.
export function investigate(root, run, tr, muted, revisit, fresh = true) {
  const { p, s } = run;
  if (fresh) {
    shell(root, p, tr);
    soundLabel(root, muted, tr);
  }
  const { title, sub, note } = promptFor(run, tr);
  const train = p.kind === "bag";
  const missed = s.misses.includes(s.last);
  const first = train && p.id === 1 && !p.variant && !s.solved && !s.help && !missed;
  root.dataset.state = s.solved
    ? "hit"
    : s.preview
      ? "preview"
      : s.help === 2
        ? "show"
        : missed
          ? "miss"
          : s.help
            ? "help"
            : "ask";
  const select = (x) => root.querySelector(x);
  select("h1").textContent = title;
  select(train ? "#q-sub" : "#lx-sub").textContent = sub;
  if (train) showTrain(root, p, s, tr);
  else select(".lx-play").innerHTML = evidence(p, s, tr);
  const buddy = select(".q-buddy");
  const pair = missed && train && p.rows[s.last];
  buddy.classList.toggle("q-pair", !!pair);
  buddy.innerHTML = pair
    ? `<span aria-hidden="true">${pin(pair.said[0])}<b>=</b>${pin(pair.bag[0])}</span>`
    : portrait(9, s.solved ? "happy" : missed ? "suspect" : "idle");
  const text = select(".lx-comment");
  text.textContent = note;
  if (first) {
    const by = document.createElement("strong");
    by.className = "q-speaker";
    by.textContent = tr("Biti, detetive do trem", "Biti, train detective");
    text.prepend(by);
  }
  select(".q-act").innerHTML = action(run, tr, revisit);
  return { title, sub, note };
}

// Feedback is tied to the visible pieces. Only a newly rotated wire spins,
// and each footprint and arrow light up together, in the order of the walk.
export function showMotion(root, run, key) {
  if (!Number.isInteger(key) || matchMedia("(prefers-reduced-motion: reduce)").matches || !root.animate)
    return;
  const { p, s } = run;
  const box = root.querySelector(`[data-lx="pick-${key}"]`);
  if (!box) return;
  const pulse = (el, delay = 0) =>
    el?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(1.13)", filter: "brightness(1.28)" },
        { transform: "scale(1)" },
      ],
      { duration: 280, delay, easing: "ease-out" },
    );
  if (p.kind === "wire") {
    const trace = box.querySelector(".lx-wire");
    trace?.animate([{ transform: "rotate(-90deg)" }, { transform: "rotate(0deg)" }], {
      duration: 180,
      easing: "ease-out",
    });
    if (s.solved) {
      const board = root.querySelector(".lx-panel");
      p.path.forEach((cell, i) => {
        const tile = board.children[cell];
        tile.animate(
          [{ filter: "brightness(1)" }, { filter: "brightness(1.6)" }, { filter: "brightness(1)" }],
          { duration: 340, delay: 130 + i * 70 },
        );
      });
      pulse(root.querySelector(".lx-panel .i-light"), 200 + p.path.length * 70);
    }
  } else if (p.kind === "walk" && s.solved) {
    const board = root.querySelector(".lx-land");
    const steps = root.querySelectorAll(".lx-direction");
    p.path.forEach((cell, i) => {
      pulse(board.children[cell].querySelector(i === 0 ? ".nt-face" : ".lx-chip"), i * 160);
      if (i) pulse(steps[i - 1], i * 160);
    });
  } else if (p.kind === "echo" && !s.misses.includes(key)) {
    pulse(root.querySelectorAll(".lx-echo .lx-chip")[s.hits.length - 1]);
  } else if (s.solved && p.kind === "count") {
    const group = root.querySelectorAll(".lx-chip.counted");
    group.forEach((el, i) => pulse(el, i * Math.min(115, 1160 / group.length)));
  } else if (p.kind === "grid" && !s.misses.includes(key)) {
    pulse(root.querySelector(".lx-skygrid").children[p.blanks[s.hits.length - 1]]);
  } else if (s.solved && p.kind !== "bag") pulse(box);
}
