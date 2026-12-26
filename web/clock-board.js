import { icon } from "./night-art.js";
import { portrait } from "./night-faces.js";
import { btn, burst, disabled, wrap, label, pressed, gifts, dialArt } from "./club-art.js";
import {
  clockThemes,
  liesAt,
  positions,
  timeString,
  grade,
  starsFor,
  thresholds,
  clockAnswer,
} from "../src/clockwork.mjs";
import { fragment } from "../src/express-story.mjs";
import { nick } from "../src/wardrobe.mjs";
import { unlocked, totalStars } from "../src/club.mjs";

export function itemName(id, tr) {
  return {
    moon: tr("Lua", "Moon"),
    cake: tr("Bolo", "Cake"),
    key: tr("Chave", "Key"),
    bell: tr("Sino", "Bell"),
    crown: tr("Coroa", "Crown"),
    gem: tr("Joia", "Gem"),
    star: tr("Estrela", "Star"),
    bolt: tr("Raio", "Bolt"),
    heart: tr("Coração", "Heart"),
    clock: tr("Relógio", "Clock"),
    whistle: tr("Nota", "Note"),
  }[id];
}
const lineName = (i, tr) =>
  [tr("Em cima", "Top row"), tr("Linha do meio", "Middle row"), tr("Embaixo", "Bottom row")][i];
const colName = (i, tr) =>
  [tr("À esquerda", "Left column"), tr("Coluna central", "Middle column"), tr("À direita", "Right column")][
    i
  ];
export const report = (r, tr) =>
  r
    ? tr(r === 1 ? "1 pista falsa" : r + " pistas falsas", r === 1 ? "1 false clue" : r + " false clues")
    : tr("Todas as pistas são verdadeiras", "Every clue is true");
const axisIcon = (row, index) => {
  const cells = Array.from(
    { length: 3 },
    (_, n) =>
      `<rect x="2" y="${2 + 7 * n}" width="20" height="5" fill="currentColor" rx="1" opacity="${n === index ? 1 : 0.24}"/>`,
  ).join("");
  return `<svg class="ic axis-icon" aria-hidden="true" viewBox="0 0 24 24"><g transform="rotate(${row ? 0 : -90} 12 12)">${cells}</g></svg>`;
};
export const clueText = (rule, pz, tr) => {
  if (!rule) return tr("Seu par tem esta pista", "Your partner has this clue");
  const [axis, x, neg] = rule;
  const text = [
    itemName(clockThemes[pz.theme][x], tr),
    tr("Hora ", "Hour ") + (x + 1),
    lineName(x, tr),
    colName(x, tr),
  ][axis];
  if (!neg) return text;
  return [
    tr("Não é ", "Not ") + itemName(clockThemes[pz.theme][x], tr).toLowerCase(),
    tr("Não é ", "Not ") + (x + 1) + "h",
    [
      tr("Fora do topo", "Not top row"),
      tr("Fora da linha 2", "Not middle row"),
      tr("Fora da base", "Not bottom row"),
    ][x],
    [
      tr("Não à esquerda", "Not on left"),
      tr("Fora da coluna 2", "Not middle column"),
      tr("Não à direita", "Not on right"),
    ][x],
  ][axis];
};
export const watchName = (pz, i, tr) => {
  const f = pz.faces[i];
  return (
    itemName(clockThemes[pz.theme][Math.floor(f / 3)], tr) + " · " + tr("hora ", "hour ") + (1 + (f % 3))
  );
};
export const blankBoard = (pz) => ({
  pz,
  choice: -1,
  pins: [],
  tried: [],
  hints: 0,
  lens: false,
  errors: 0,
  miss: false,
  tip: "",
  hinted: [],
  lights: [],
});
// Honest clues can be intersected. With lies in play, test one statement
// at a time so the light never silently rules out the correct watch.
export function illuminated(s) {
  if (s.timed || s.mode !== 0 || !s.lights?.length) return null;
  return positions.filter((i) => {
    const falseClues = liesAt(s.pz, i);
    return (
      !s.tried.includes(i) && !s.hinted.includes(i) && !s.lights.some((clue) => falseClues.includes(clue))
    );
  });
}
export function firstWatch(s) {
  return s.kind === "chapter" && s.index === 0 && s.mode === 0 && !s.timed;
}
function followClues(s, beam, tr) {
  const n = beam.length;
  if (s.pz.lies)
    return tr(
      `${n} combinam com esta pista. Ela pode ser falsa!`,
      `${n} match this clue. It might be a lie!`,
    );
  if (n === 1) return tr("Sobrou um! Toque no relógio aceso.", "One left! Tap the glowing watch.");
  const next = s.pz.rules.findIndex((_, i) => !s.lights.includes(i));
  const hint = clueText(s.pz.rules[next], s.pz, tr);
  return tr(`Restam ${n}. Toque também em “${hint}”.`, `${n} left. Now tap “${hint}” too.`);
}
function watchCell(state, i, tr, canTap, beam) {
  const { pz, choice, tried, hinted, mate } = state;
  const v = pz.faces[i],
    sym = clockThemes[pz.theme][Math.floor(v / 3)],
    hour = (v % 3) + 1;
  const blocked = tried.includes(i) || hinted.includes(i);
  const friend = mate === i;
  const lit = beam?.includes(i);
  const cls =
    "watch-cell" +
    (beam ? (lit ? " match-beam" : " out-beam") : "") +
    (blocked ? " sealed" : "") +
    (friend ? " partner-choice" : "");
  const description =
    i +
    1 +
    ", " +
    (beam ? (lit ? tr("combina, ", "matches, ") : tr("não combina, ", "doesn’t match, ")) : "") +
    watchName(pz, i, tr) +
    ", " +
    lineName(Math.floor(i / 3), tr) +
    ", " +
    colName(i % 3, tr) +
    (blocked ? tr(", eliminado", ", eliminated") : "") +
    (friend ? tr(", voto da dupla", ", partner’s choice") : "");
  return btn(
    "watch:" + i,
    dialArt(sym, hour) + (blocked ? icon("x") : "") + (friend ? icon("duo") : ""),
    cls,
    label(description) + " " + pressed(choice === i) + " " + disabled(blocked || !canTap),
  );
}
export const accuracy = (wrong, tr) =>
  wrong === 0
    ? tr("Sem erros", "No misses")
    : wrong + " " + tr(wrong === 1 ? "erro" : "erros", wrong === 1 ? "miss" : "misses");
export function clockRoom(s, o) {
  const { p, tr } = o;
  const { pz, choice, pins, mode, miss, hints, lens, tip, live, timed, errors, pending } = s;
  const hidden = pz.rules.some((r) => !r);
  const manual = !timed && mode > 0 && pz.lies > 0;
  const interactive = !timed && mode === 0;
  const guided = interactive && choice !== -1;
  const beam = illuminated(s);
  const mismatches = guided ? liesAt(pz, choice) : [];
  const wait = manual && pins.length !== pz.lies;
  if (s.delivery && !s.opened) return relayLock(s, tr);
  const told = live?.team && !live.players[live.me].sent;
  const rival = live?.players[1 - live.me];
  const running = !!live && live.team;
  const disabledWatch = hidden || told || pending;
  const mine = live?.players[live.me];
  const status = beam
    ? followClues(s, beam, tr)
    : told
      ? tr("Vocês têm pistas diferentes. Transmita as suas.", "You have different clues. Send yours.")
      : hidden
        ? tr("Enviado. Aguardando as pistas do seu par.", "Sent. Waiting for your partner’s clues.")
        : running && mine.choice !== -1
          ? rival.choice === -1
            ? tr("Seu voto foi enviado. Aguarde a outra escolha.", "Vote sent. Waiting for your partner.")
            : tr("Votos diferentes. Escolham o mesmo relógio.", "Votes differ. Agree on one watch.")
          : miss
            ? manual
              ? tr("Revise o relógio e as pistas marcadas.", "Check the watch and your marked clues.")
              : tr("Esse relógio não bateu. Teste outro.", "That didn’t chime. Try again.")
            : tip ||
              (choice < 0
                ? interactive
                  ? pz.lies
                    ? tr("Teste um relógio. Conte as pistas com ×.", "Try a watch. Count the clues marked ×.")
                    : tr("Toque em “", "Tap “") +
                      clueText(pz.rules[0], pz, tr) +
                      tr("” para iluminar os relógios que combinam.", "” to light up the matching watches.")
                  : tr("Toque em um relógio para investigar.", "Tap a watch to investigate.")
                : wait
                  ? tr("Marque as pistas falsas", "Mark the false clues") +
                    " · " +
                    pins.length +
                    "/" +
                    pz.lies
                  : guided
                    ? mismatches.length === pz.lies
                      ? tr("As pistas batem! Toque em Abrir.", "It fits! Tap Open.")
                      : report(mismatches.length, tr) +
                        ". " +
                        tr("Tente outro relógio.", "Try another watch.")
                    : watchName(pz, choice, tr));
  const verdict = told
    ? btn("radio", icon("share") + tr("Trocar pistas", "Send clues"), "sun", disabled(pending))
    : btn(
        "solve",
        running ? tr("Votar", "Vote") : tr("Abrir", "Open"),
        "sun",
        disabled(
          disabledWatch ||
            wait ||
            choice < 0 ||
            (firstWatch(s) && mismatches.length > 0) ||
            (running && mine.choice === choice),
        ),
      );
  const help =
    timed || mode === 2
      ? ""
      : btn("clue", icon("light") + tr("Dica", "Hint"), "soft", disabled(hints >= 2)) +
        (lens || (!p.lenses && !p.vip)
          ? ""
          : btn(
              "clocklens",
              icon("search") + (p.vip ? "∞" : p.lenses),
              "soft lens-hit",
              label(
                tr(
                  "Usar lente extra para eliminar opções. Conta como dica.",
                  "Use a lens to rule out options. Counts as a hint.",
                ),
              ),
            ));
  const summary = tr("Procure o relógio que combina com a regra.", "Find the watch that fits the rule.");
  return `<div class="investigation${timed ? " racing" : ""}">
 <div class="row-head round-status">
 <b>${s.label}</b>
 ${timed ? `<span class="stop-time">${icon("clock")}<span id="timer">${timeString(s.elapsed || 0)}</span></span>` : `<small>${o.levels[s.mode]}</small>`}
 </div>
 ${
   live
     ? `<div class="pair-line">${icon("duo")}<span>${nick(rival.name, tr)} · ${!rival.online ? tr("reconectando", "reconnecting") : live.team ? (rival.sent ? tr("pistas enviadas", "clues sent") : tr("lendo pistas", "reading clues")) : rival.ms ? tr("chegou", "finished") : rival.stage + "/3"}</span>
 <small>${accuracy(mine.misses, tr)}</small></div>`
     : ""
 }
 <div class="clock-table">
 <div class="panel-clocks" aria-label="${summary}">${wrap(positions, (i) => watchCell(s, i, tr, !disabledWatch, beam))}</div>
 <div class="written">
 <div class="clock-goal">${icon(pz.lies ? "eye" : "search")}<strong>${report(pz.lies, tr)}</strong></div>
 <div class="clock-clues">${wrap(pz.rules, (r, i) => {
   const marked = manual && pins.includes(i);
   const cls =
     "rule" +
     (interactive && s.lights.includes(i) ? " lit-rule" : "") +
     (!r ? " tucked" : marked ? " pinned" : guided ? (mismatches.includes(i) ? " off" : " ok") : "");
   const text = `<span>${!r ? icon("duo") : r[0] === 0 ? icon(clockThemes[pz.theme][r[1]]) : r[0] === 1 ? icon("clock") : axisIcon(r[0] === 2, r[1])}</span><b>${clueText(r, pz, tr)}</b>${marked ? icon("x") : guided ? icon(mismatches.includes(i) ? "x" : "check") : manual ? "○" : interactive ? icon("light") : ""}`;
   if (interactive)
     return btn(
       "trace:" + i,
       text,
       cls,
       pressed(s.lights.includes(i)) +
         " " +
         label(
           tr("Iluminar · ", "Light up · ") +
             clueText(r, pz, tr) +
             (guided
               ? mismatches.includes(i)
                 ? tr(", falsa", ", false")
                 : tr(", verdadeira", ", true")
               : ""),
         ),
     );
   return manual ? btn("false:" + i, text, cls, pressed(marked)) : `<div class="${cls}">${text}</div>`;
 })}</div>
 <div class="hot-status" role="status" tabindex="-1">${status}</div>
 <div class="clock-tools">${help}${verdict}</div>
 </div></div>
 ${timed && !live ? `<span class="footnote">${accuracy(errors, tr)} · ${tr("Sem limite de tempo", "No time limit")}</span>` : ""}
 </div>`;
}
export function startClock(s, o) {
  const { tr, levels, p, stars } = o;
  const { plot, mode, kind, index, pz } = s;
  const example = clockThemes[pz.theme][0];
  const instructions =
    mode === 0
      ? pz.lies
        ? tr(
            "Toque numa pista de cada vez. Escolha o relógio com o número certo de pistas falsas.",
            "Light one clue at a time. Find the watch with the right number of false clues.",
          )
        : tr(
            "Toque nas pistas, uma após a outra. Escolha o único relógio que ficar aceso.",
            "Tap the clues one after another. Pick the only watch still glowing.",
          )
      : !pz.lies
        ? tr(
            "Todas as pistas são verdadeiras. Escolha o relógio que combina com todas e toque em Abrir.",
            "All clues are true. Pick the watch that matches them all and tap Open.",
          )
        : mode === 1
          ? tr("Escolha o relógio e marque as pistas falsas.", "Pick the watch and tag any false clues.")
          : tr(
              "Marque as falsas. Sem dicas e a seleção zera se errar.",
              "Tag false clues. No hints and a miss clears your picks.",
            );
  return `<div class="brief">
 <div class="overline">${s.label}</div>
 <h3>${plot.title}</h3><div class="friendly">${burst("idle", plot.actor)}
 <p class="narration">${plot.open}</p>${btn("read", icon("sound"), "read-aloud", label(tr("Ouvir história", "Listen to the story")) + ' aria-pressed="false"')}</div>
 <div class="clue-preview">${dialArt(example, 2)}
 <div><b>${tr("Leia assim", "Read it like this")}</b><p>${itemName(example, tr)} · ${tr("hora 2. Observe também o lugar de cada relógio.", "hour 2. Watch where it sits, too.")}</p></div></div>
 <p>${tr("Só um relógio respeita a regra.", "Only one watch fits the rule.")} <b>${report(pz.lies, tr)}.</b></p>
 <div class="trio">${wrap(levels, (level, i) => btn("difficulty:" + i, level + `<span class="mode-tag">${[tr("Com luzes", "With lights"), tr("Você confere", "You check"), tr("Sem dicas", "No hints")][i]}</span>` + stars(3 + i, 3 + i), "difficulty", pressed(mode === i)))}</div>
 <p class="small-help" role="status">${instructions}${mode === 2 && !pz.lies ? tr(" Sem dicas. Se errar, escolha de novo.", " No hints. A miss clears your pick.") : ""}</p>
 ${mode < 2 ? `<p class="clock-cost">${tr("Dica ou lente limita a tentativa a 2 estrelas.", "A hint or lens caps this attempt at 2 stars.")}</p>` : ""}
 ${btn("clockstart", tr("Ver os relógios", "See the watches") + icon("arrow"), "sun wide")}</div>`;
}
export function closeClock(s, o) {
  const { p, tr, stars } = o,
    { plot, kind, index, pz } = s;
  const narrative = kind === "chapter";
  const cap = starsFor(3, s.mode);
  const last = narrative && index === 7;
  const next = narrative && !last && unlocked(p, o.score, index + 1);
  const gap = narrative && !last ? thresholds[index + 1] - totalStars(p, o.score) : 0;
  const falseRules = liesAt(pz, s.choice);
  const album = p.chapter[0].map((_, i) => (p.chapter.some((r) => r[i]) ? fragment(i, tr) : "·")).join("");
  const collected = !album.includes("·");
  const proof = wrap(
    pz.rules,
    (rule, i) =>
      `<span class="${falseRules.includes(i) ? "untrue" : "verified"}">${icon(falseRules.includes(i) ? "x" : "check")}<i class="sr">${falseRules.includes(i) ? tr("Falsa. ", "False. ") : tr("Verdadeira. ", "True. ")}</i>${clueText(rule, pz, tr)}</span>`,
  );
  return `<div class="resolved">
 <div class="final-dial">${narrative ? `<span class="letter-piece">${fragment(index, tr)}</span>` : dialArt(clockThemes[pz.theme][Math.floor(pz.faces[s.choice] / 3)], 1 + (pz.faces[s.choice] % 3))}${portrait(plot.actor, "happy")}</div>
 <div class="overline">${s.mark === cap ? tr("Perfeito", "Perfect") : grade(s.mark, tr)} · ${o.levels[s.mode]} · ${s.mark}/${cap}</div>
 <h3>${last && collected ? album + "!" : watchName(pz, s.choice, tr)}</h3>
 ${stars(s.mark, cap)}${gifts(s.reward, tr)}
 <p class="narration">${plot.end}</p>
 <details><summary>${tr("Como a resposta se encaixa", "How it fits")} · ${watchName(pz, s.choice, tr)}</summary><div class="explain-watch">${proof}</div></details>
 ${narrative ? `<div class="letters">${wrap([...album], (s) => `<i class="${s === "·" ? "" : "stamped"}">${s}</i>`)}</div>` : ""}
 ${narrative && index === 3 ? `<p>${tr("Onde vai ser a festa?", "Where should the party be?")}</p><div class="duet">${btn("venue:1", tr("No teto", "On the roof"), "soft", pressed(p.choice === 1))}${btn("venue:2", tr("Na estação", "At the station"), "soft", pressed(p.choice === 2))}</div>` : ""}
 ${last && collected ? `<p>${tr("Era o aniversário do Biti. Um minuto inteiro só pra ele. Você tem um lugar à mesa.", "It was Biti’s birthday. A whole minute just for him. There’s a place for you at the table.")}</p>` : ""}
 <div class="duet">${btn("again", icon("retry") + tr("Repetir", "Replay"))}
 ${btn(
   last && collected
     ? "party"
     : next
       ? "nextletter"
       : narrative && gap > 0
         ? "story"
         : narrative
           ? "express"
           : "tasks",
   (last && collected
     ? tr("Ir à festa", "Join the party")
     : next
       ? tr("Próxima carta", "Next letter")
       : narrative && gap > 0
         ? tr("Ganhar estrelas", "Earn stars")
         : narrative
           ? tr("Ver cartas", "See letters")
           : tr("Ver missões", "Missions")) + icon("arrow"),
   "sun",
 )}</div>
 ${narrative && gap > 0 ? `<small class="footnote">${tr("Mais ", "Earn ")}${gap}${tr(" ★ para abrir a carta seguinte.", " ★ for your next letter.")}</small>` : ""}
 ${narrative ? btn("express", icon("book") + tr("Ver cartas", "See letters"), "text-link") : ""}
 ${btn("read", icon("sound") + tr("Ouvir desfecho", "Listen to the ending"), "text-link", 'aria-pressed="false"')}
 </div>`;
}

// The sender's two solved watches are the seals for a different leg.
// Each seal gates an actual puzzle. Never include the receiver's answer.
export function relaySeal(sent) {
  const i = clockAnswer(sent),
    f = sent.faces[i];
  const decoys = [(f + 3) % 9, 3 * Math.floor(f / 3) + ((f + 1) % 3)];
  decoys.splice((i + f) % 3, 0, f);
  return { sent, slot: i, answer: f, options: decoys };
}
function relayLock(s, tr) {
  const { sent, slot, options } = s.delivery;
  return `<div class="mail-lock"><div class="row-head round-status"><b>${s.label}</b>
 <span class="stop-time">${icon("clock")}<span id="timer">${timeString(s.elapsed || 0)}</span></span></div>
 <div class="mail-fold">${icon("ticket")}<div class="overline">${tr("Carta do seu par", "From your partner")}</div>
 <h3>${watchName(sent, slot, tr)}</h3><p>${tr("Foi este o relógio que achei. Use o selo igual para abrir seu caso.", "This is the watch I found. Match the seal to open your case.")}</p></div>
 <div class="seal-options">${wrap(options, (id) => btn("unseal:" + id, dialArt(clockThemes[sent.theme][Math.floor(id / 3)], 1 + (id % 3)), "watch-cell", label(watchName(sent, sent.faces.indexOf(id), tr))))}</div>
 <p role="status">${s.sealError ? tr("Quase! Compare o símbolo e o número.", "Almost! Check both symbol and number.") : tr("Escolha um selo.", "Choose a seal.")}</p></div>`;
}

export const goal = (tr) => tr("Responda de 1 a 9", "Reply with 1 to 9");
const co = (tr) => tr("Use o número da etiqueta.", "Use the tag number.");
export function cardText({ sender, pz }, tr) {
  return [
    "BITI · " +
      nick(sender.name, tr) +
      tr(" escondeu um minuto em um dos nove relógios.", " hid a minute in one of nine watches."),
    report(pz.lies, tr) +
      ". " +
      tr("Pistas", "Clues") +
      " — " +
      pz.rules.map((r) => clueText(r, pz, tr)).join(", ") +
      ".",
    tr("Da esquerda para a direita, de cima para baixo.", "Read left to right, top to bottom."),
    positions.map((i) => i + 1 + ". " + watchName(pz, i, tr)).join(". ") + ".",
    goal(tr) + ". " + co(tr),
  ].join("\n");
}
