import { explainMove } from "./deductions.js";
import { stars, starLabel, improve } from "./rewards.js";
import { firstLook } from "./coach.js";
import { scoreOf, afterHelp } from "../src/fieldbook.mjs";
import { levels, target, total, actFor, settingOf, changesAct } from "../src/trail.mjs";
import { places } from "../src/lanterns.mjs";
import { pin, pins } from "./luggage.js";
import { portrait } from "./night-faces.js";
import { scene, seal, icon } from "./night-art.js";
import { stationArt } from "./journey.js";
import { train, seats, markSeat } from "./carriage.js";
import { backdrop } from "./landscape.js";
import { enamel } from "./miniatures.js";
import { control } from "./atlas.js";
import { promptFor, lastPart, matchingPassenger, sendsMark, markName } from "./clues.js";
import { evidence, postmark } from "./evidence.js";

const nameLevel = (id, tr) => tr("Fase ", "Level ") + id;
const nameClue = (part, tr) => tr("Pista ", "Clue ") + (part + 1);
function step(p, tr) {
  const count = levels[p.id - 1].length;
  const place = tr(...places[p.world].name);
  const segment = actFor(p);
  const act = segment ? tr(segment[1], segment[2]) + " · " + ((p.part % 4) + 1) + "/4" : "";
  return `<span class="q-rail"><span class="q-score">${nameLevel(p.id, tr)}</span>${act ? '<small class="dt-act">' + act + "</small>" : count > 1 ? `<small>${nameClue(p.part, tr)}/${count}</small>` : `<small class="lx-landname">${place}</small>`}</span>`;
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
const question = `<div class="lx-question"><div class="dt-task"><h1 id="lx-title" tabindex="-1"></h1><span class="dt-product"></span></div><div class="dt-brief"><p id="lx-sub"></p><span class="dt-order"></span></div></div>`;
const footer = `<div class="q-dock"><div class="q-note"><span class="q-buddy"></span><span class="lx-comment"></span></div><div class="q-act"></div></div>`;
function mapLink(tr, cls = "") {
  return control("map", icon("map") + tr("Mapa", "Map"), cls, tr("Mapa das fases", "Level map"));
}
function shell(root, p, tr) {
  const isTrain = p.kind === "bag";
  const brand = isTrain && levels[p.id - 1].length === 1;
  const cap = `<div class="q-cap">${brand ? `<span class="q-brand">${seal}<b>BITI</b></span>` : mapLink(tr, "lx-leave")}${step(p, tr)}${audioRow(tr)}</div>`;
  root.dataset.kind = p.kind;
  root.dataset.chain = p.link ? "yes" : "no";
  const set = settingOf(p);
  root.dataset.room = String(set);
  root.dataset.stamped = String(p.id % 10 || 10);
  root.dataset.finished = "no";
  root.dataset.level = p.id;
  root.dataset.part = p.part;
  root.dataset.rank = p.rank;
  root.dataset.line = p.world % 4;
  root.dataset.size = isTrain ? p.rows[0].bag.length : "";
  root.dataset.stop = p.id - 1;
  if (isTrain) {
    root.innerHTML = `${pins}${enamel}<div class="q-console${brand ? "" : " dt-through"}">
    ${cap}<div class="q-titlebox"><h1 id="q-title" tabindex="-1"></h1><p id="q-sub"></p></div>
    ${train}${footer}<div class="q-bottom">${brand ? control("map", icon("map") + tr("Mapa das fases", "Level map")) : ""}</div>
  </div>`;
    const sky = root.querySelector(".q-sky");
    if (set === 0) {
      const view = stationArt(set);
      sky.style.setProperty("--view", view.colors);
      sky.innerHTML = scene(view, set);
    } else {
      sky.classList.add("lx-distant");
      sky.innerHTML = backdrop(set);
    }
    root.querySelector(".lx-comment").id = "q-comment";
    root.querySelector(".q-train").setAttribute("aria-label", tr("Passageiros", "Passengers"));
    root.querySelector(".q-seats").innerHTML = p.rows
      .map(seats(tr, (k, body, attr) => `<button type="button" data-lx="pick-${k}" ${attr}>${body}</button>`))
      .join("");
  } else {
    root.innerHTML = `${pins}${enamel}<div class="lx-stage">
   ${backdrop(set)}${cap}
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
      ? changesAct(p)
        ? tr("Avançar", "Next")
        : p.save
          ? tr("Guardar", "Keep clue")
          : p.kept
            ? tr("Juntar", "Combine")
            : sendsMark(p)
              ? tr("Usar pista", "Use clue")
              : nameClue(p.part + 1, tr)
      : run.bonus
        ? tr("Outro", "Another")
        : revisit
          ? run.reel
            ? tr("Cena", "Scene")
            : tr("Mapa", "Map")
          : p.id === total
            ? tr("A estreia", "Premiere")
            : nameLevel(p.id + 1, tr);
    const retry = lastPart(p) && scoreOf(run) < 3 && run.best !== 3 && (revisit || p.id !== 1);
    return (
      (retry
        ? control(
            "retry",
            tr("Repetir", "Retry"),
            "q-hint dt-retry",
            tr("Repetir esta fase e tentar mais estrelas", "Replay this level for more stars"),
          )
        : p.id === 5 && !revisit && !run.bonus
          ? control(
              "postcards",
              tr("Bônus", "Bonus"),
              "q-hint dt-retry pc-play",
              tr("Jogar o bônus Figurinha fugitiva", "Play the Stowaway bonus"),
            )
          : "") + control("next", destination + icon("arrow"), "q-next")
    );
  }
  if (s.preview) return "";
  // Say what the level will still be worth before the player asks for help.
  function assist(key, title, label = "") {
    const n = afterHelp(run, key);
    const value = tr("até ", "up to ") + n;
    const detail =
      tr("Com esta ajuda, a fase vale até ", "With this help you can earn up to ") + starLabel(n, tr) + ".";
    return control(
      key,
      title + `<span class="dt-max" aria-hidden="true">${value} ★</span>`,
      "q-hint dt-assist",
      label || title,
      `aria-description="${detail}"`,
    );
  }
  const peek =
    p.kind === "echo" && p.rank >= 3
      ? assist(
          "look",
          tr("Rever", "Peek"),
          tr("Rever a fila. Conta como dica.", "Peek at the row. Counts as a hint."),
        )
      : "";
  const hint = s.help === 2 ? "" : assist("hint", s.help ? tr("Mostrar", "Show") : tr("Dica", "Hint"));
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
  const data = promptFor(run, tr);
  const { title, sub } = data;
  const earned = s.solved && lastPart(p) ? scoreOf(run) : 0;
  const note = run.encore
    ? tr("30 estrelas! Veja a cena no álbum.", "30 stars! Watch the scene in your album.")
    : (earned && improve(earned, run.best, tr)) || data.note;
  if (earned) {
    const small = root.querySelector(".q-rail small");
    small.className = "dt-scoreline";
    small.innerHTML = stars(earned, tr);
    root.dataset.earned = earned;
  } else delete root.dataset.earned;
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
  else {
    select(".lx-play").innerHTML = evidence(p, s, tr);
    const order = select(".dt-order");
    order.innerHTML = p.link && !s.solved && p.kind !== "alibi" ? postmark(p.link.key, tr) : "";
    select(".dt-product").innerHTML =
      p.link && p.kind === "count" && !s.solved ? postmark(p.wanted[0], tr) : "";
  }
  root.dataset.finished = s.solved && p.id % 10 === 0 && lastPart(p) ? "yes" : "no";
  const stage = select(train ? ".q-console" : ".lx-stage");
  stage.dataset.lamp =
    root.dataset.finished === "yes" || revisit || (actFor(p) && settingOf(p) !== p.world) ? "lit" : "off";
  stage.dataset.breeze =
    p.id % 10 === 0 || p.id % 10 >= 3 || (p.id % 10 === 2 && s.solved) || revisit ? "on" : "off";
  stage.style.setProperty(
    "--sunrise",
    stage.dataset.lamp === "lit" ? 1 : (Number(root.dataset.stamped) - 1) / 10,
  );

  const giving = s.solved && sendsMark(p);
  const buddy = select(".q-buddy");
  const pair = missed && train && p.rows[s.last];
  buddy.classList.toggle("q-pair", !!pair);
  const keep = p.kept && (giving || p.link?.key !== p.kept);
  root.dataset.carry = giving || keep ? "yes" : "no";
  buddy.classList.toggle("dt-pair", Boolean(keep && giving));
  buddy.classList.toggle(
    "dt-shopping",
    Boolean(keep && giving && levels[p.id - 1][p.part + 1]?.kind === "count"),
  );
  const saved = keep
    ? '<span class="dt-held" role="img" aria-label="' +
      tr("Pista guardada. ", "Saved clue. ") +
      markName(p.kept, tr) +
      '">' +
      postmark(p.kept, tr) +
      "</span>"
    : "";
  buddy.innerHTML =
    saved +
    (giving
      ? postmark(p.find, tr)
      : keep
        ? ""
        : pair
          ? `<span aria-hidden="true">${pin(pair.said[0])}<b>=</b>${pin(pair.bag[0])}</span>`
          : portrait(9, s.solved ? "happy" : missed ? "suspect" : "idle"));
  const text = select(".lx-comment");
  text.textContent = note;
  if (first) {
    const by = document.createElement("strong");
    by.className = "q-speaker";
    by.textContent = tr("Biti, detetive do trem", "Biti, train detective");
    text.prepend(by);
  }
  select(".q-act").innerHTML = action(run, tr, revisit);
  firstLook(root, run, fresh);
  return { title, sub, note: earned ? starLabel(earned, tr) + ". " + note : note };
}

// Read the departing positions once before the next scene replaces them.
// Use the existing stamps and their real destinations, without ghost buttons,
// a dismissible overlay or a timer blocking the next move.
export function carryOver(root) {
  if (!root.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bounds = (sel) => root.querySelector(sel)?.getBoundingClientRect();
  const latest = bounds(".q-buddy > .dt-seal");
  if (!latest?.width) return;
  const saved = bounds(".dt-held");
  return (p) => {
    function land(a, selector, delay = 0) {
      const el = root.querySelector(selector);
      const b = el?.getBoundingClientRect();
      if (!a?.width || !b?.width) return;
      const dx = a.x + a.width / 2 - b.x - b.width / 2,
        dy = a.y + a.height / 2 - b.y - b.height / 2;
      const scale = Math.min(1.3, a.width / b.width);
      el.animate(
        [
          { transform: `translate(${dx}px,${dy}px) scale(${scale}) rotate(-11deg)`, opacity: 0.36 },
          {
            transform: `translate(${dx * 0.38}px,${dy * 0.42}px) scale(.91) rotate(6deg)`,
            opacity: 0.92,
            offset: 0.52,
          },
          { transform: "scale(1.09)", opacity: 1, offset: 0.83 },
          { transform: "scale(1)" },
        ],
        { id: "biti-file", duration: 320, delay, easing: "ease-out" },
      );
    }
    if (p.kind === "alibi" && p.link) {
      land(latest, ".lx-search > span:first-child .lx-chip:first-of-type");
      if (saved) land(saved, ".lx-search > span:first-child .lx-chip:last-of-type", 60);
    } else if (p.link?.fromBoth) {
      land(saved, ".dt-order .dt-seal");
      land(latest, ".dt-product .dt-seal", 60);
    } else land(latest, p.link ? ".dt-order .dt-seal" : ".dt-held .dt-seal");
  };
}

// Feedback is tied to the visible pieces. Only a newly rotated wire spins,
// and each footprint and arrow light up together, in the order of the walk.
export function showMotion(root, run, key) {
  if (!Number.isInteger(key) || matchMedia("(prefers-reduced-motion: reduce)").matches || !root.animate)
    return;
  const { p, s } = run;
  const box = root.querySelector(`[data-lx="pick-${key}"]`);
  if (!box) return;
  explainMove(root, p, s, key, box);
  if (s.solved && sendsMark(p)) {
    const emblem = root.querySelector(".q-buddy > .dt-seal");
    if (emblem?.getBoundingClientRect().width) {
      const a = box.getBoundingClientRect(),
        b = emblem.getBoundingClientRect();
      const dx = a.left + a.width / 2 - b.left - b.width / 2,
        dy = a.top + a.height / 2 - b.top - b.height / 2;
      emblem.animate(
        [
          { transform: "translate(" + dx + "px," + dy + "px) rotate(-24deg) scale(.6)", opacity: 0.15 },
          {
            transform: "translate(" + dx * 0.53 + "px," + (dy * 0.6 - 26) + "px) rotate(9deg) scale(1.12)",
            opacity: 1,
            offset: 0.5,
          },
          { transform: "translate(0,0) scale(.91)", offset: 0.86 },
          { transform: "translate(0,0) scale(1)" },
        ],
        { duration: 430, easing: "cubic-bezier(.23,.68,.26,1)" },
      );
    }
  }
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
    const steps = root.querySelectorAll(p.link ? ".dt-row.selected .lx-direction" : ".lx-direction");
    p.path.forEach((cell, i) => {
      pulse(board.children[cell].querySelector(i === 0 ? ".nt-face" : ".lx-chip"), i * 160);
      if (i) pulse(steps[i - 1], i * 160);
    });
  } else if (p.kind === "mail" && s.solved) {
    root.querySelectorAll(".dt-letter .counted").forEach((el, i) => pulse(el, 120 * i));
  } else if (p.kind === "sonar" && s.solved) {
    root.querySelectorAll(".dt-buoy b").forEach((el, i) => pulse(el, 120 * i));
    pulse(box, 120 * p.buoys.length);
  } else if (p.kind === "film" && !s.misses.includes(key)) {
    pulse(root.querySelectorAll(".dt-filmstrip .spliced")[s.hits.length - 1]);
  } else if (p.kind === "echo" && !s.misses.includes(key)) {
    pulse(root.querySelectorAll(".lx-echo .lx-chip")[s.hits.length - 1]);
  } else if (s.solved && p.kind === "count") {
    const group = root.querySelectorAll(".lx-chip.counted");
    group.forEach((el, i) => pulse(el, i * Math.min(115, 1160 / group.length)));
  } else if (p.kind === "grid" && !s.misses.includes(key)) {
    pulse(root.querySelector(".lx-skygrid").children[p.blanks[s.hits.length - 1]]);
  } else if (s.solved && p.kind !== "bag") pulse(box);
}
