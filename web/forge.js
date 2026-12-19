import { plots, toggle } from "../src/detective.mjs";
import { testimony, writeMystery } from "../src/whodunit.mjs";

// The author can be a culprit, a liar, both, or neither. Every edit
// regenerates a verified set of statements, never the player's guess.
const groups = [
  [0, 1, 2, 3, 4, 5],
  [2, 3, 4, 5, 6, 7],
  [6, 7, 8, 0, 1, 2],
  [8, 2, 6, 1, 4, 7],
];
export function newPlot() {
  return { title: 0, guilty: [], lies: [], evidence: null };
}
export function pickPlot(plan, what, i) {
  if (what === "topic") {
    if (i !== plan.title) Object.assign(plan, newPlot(), { title: i });
  } else {
    const group = what === "culprit" ? "guilty" : "lies";
    plan[group] = toggle(plan[group], i, 2);
  }
  const { title, guilty, lies } = plan;
  plan.evidence = guilty.length && lies.length ? testimony(groups[title], guilty, lies, title) : null;
}
export function showPlot(plan, { act, portrait, tr, name, pressed, icon, copyArea }) {
  const { title, guilty, lies, evidence } = plan;
  const choices = (which, ids) =>
    groups[title]
      .map((id) =>
        act(
          which + "-" + id,
          portrait(id, ids.includes(id) ? "suspect" : "idle") + `<span>${name(id)}</span>`,
          "castpick",
          pressed(ids.includes(id)),
        ),
      )
      .join("");
  return `<div class="ink-form">
 <div class="ink-topics">${plots(tr)
   .map(([label, sign], i) => act("topic-" + i, icon(sign) + label, "topic", pressed(title === i)))
   .join("")}</div>
 <h3>${tr("1. Escolha um ou dois culpados", "1. Pick one or two culprits")}</h3>
 <div class="ink-cast">${choices("culprit", guilty)}</div>
 <h3>${tr("2. Escolha quem vai mentir", "2. Choose who lies")}</h3>
 <p class="aside">${tr("Um ou dois. Inocentes também podem mentir.", "One or two. Innocent passengers can lie too.")}</p>
 <div class="ink-cast">${choices("liar", lies)}</div>
 ${
   evidence
     ? `<div class="hand-off">${act("pass", icon("duo") + tr("Passar o celular", "Pass the phone"), "primary")}</div>
 ${copyArea(writeMystery(evidence))}`
     : `<p class="aside">${tr("O Biti vai inventar as falas e montar um caso com uma única solução.", "Biti will write the statements and make a mystery with a single solution.")}</p>`
 }
 </div>`;
}

// A fresh case in one tap. Small finite fall-back even for deterministic test draws.
export function surprise(previous = "", random = Math.random) {
  const pick = (values) => values[Math.floor(random() * values.length)];
  function team(cast) {
    const a = pick(cast);
    return random() < 0.5 ? [a] : [a, pick(cast.filter((id) => id !== a))];
  }
  const topic = pick([0, 1, 2, 3]);
  const cast = groups[topic];
  const code = writeMystery(testimony(cast, team(cast), team(cast), topic));
  if (previous !== code) return code;
  const other = (topic + 1) % 4;
  return writeMystery(testimony(groups[other], team(groups[other]), team(groups[other]), other));
}
