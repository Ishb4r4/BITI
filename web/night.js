import { platform } from "./platform.js";
import { expedition } from "./expedition.js";
import { clubhouse } from "./clubhouse.js";
import { narrator } from "./narrator.js";
import { gifts, diamond, esc } from "./club-art.js";
import { available, edition } from "../src/club.mjs";
import { createPocket } from "./pocket.js";
import { openCurtain } from "./opening.js";
import {
  lessonRule,
  examplePick,
  coaching,
  explainTrial,
  directions,
  checkMyPick,
  moveLabel,
} from "./first-steps.js";
import { wearing } from "../src/wardrobe.mjs";
import { school, studyButton } from "./school.js";
import { caseLessons, reversal } from "../src/notebook.mjs";
import { levelInfo, totalStars, finishCase, useLens } from "../src/club.mjs";
import { chapterStars, starsFor, grade } from "../src/clockwork.mjs";
import { campaign, solution, statement, passenger, num, deckIds } from "../src/night-cases.mjs";
import { ticketBook } from "../src/night-tickets.mjs";
import {
  accuse,
  best,
  bonus,
  clue,
  inspect,
  loadScore,
  mergeWins,
  newGuess,
  rating,
  readRoute,
  record,
  toggle,
  utcDay,
} from "../src/detective.mjs";
import { nightAudio } from "./night-audio.js";
import { portrait } from "./night-faces.js";
import { icon, lamp, seal, scene, curtain, cake } from "./night-art.js";
import { stationArt } from "./journey.js";
import { newPlot, pickPlot, showPlot, surprise } from "./forge.js";
import { writeMystery } from "../src/whodunit.mjs";
import { saveTicket } from "./postcard.js";
import { startRepair } from "./repair.js";
import { startBluff } from "./bluff.js";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => [...document.querySelectorAll(selector)];
const book = ticketBook(),
  audio = nightAudio();
const board = $("#main"),
  modal = $("#sheet"),
  storeKey = "biti.midnight.1";
const query = new URLSearchParams(location.search);
let persistent = true;
function load() {
  try {
    return loadScore(localStorage.getItem(storeKey));
  } catch {
    persistent = false;
    return loadScore("");
  }
}
const score = load();
const pocket = createPocket(score, () => keepFocus(topbar));
const hero = (mood = "idle") => portrait(pocket.user.avatar, mood, wearing(pocket.user));
// Tabs may play at different levels and in different languages. A turn
// merges achievements, but only an explicit choice can change a preference.
function save(...changed) {
  if (!persistent) return;
  try {
    const stored = loadScore(localStorage.getItem(storeKey));
    const next = { ...mergeWins(score, stored) };
    for (const field of ["language", "level", "last", "end"]) {
      if (!changed.includes(field)) next[field] = stored[field];
    }
    localStorage.setItem(storeKey, JSON.stringify(next));
  } catch {
    persistent = false;
  }
}
let language = ["pt", "en"].includes(query.get("lang"))
  ? query.get("lang")
  : score.language || (/^pt/i.test(navigator.language) ? "pt" : "en");
const tr = (pt, en) => (language === "pt" ? pt : en);
const voice = narrator(audio, tr);
const name = (id) => passenger(id, tr);
const join = (ids) => ids.map(name).join(tr(" e ", " & "));
const line = () => tr("Linha da Meia-Noite", "The Midnight Line");
const levels = () => [tr("Guiado", "Guided"), tr("Detetive", "Detective"), tr("Perito", "Expert")];
// Maps compare all modes. A single win only shows the stars possible in that mode.
export const stars = (n, cap = 5) =>
  `<span class="stars" role="img" aria-label="${n} / ${cap}">${Array.from({ length: cap }, (_, i) => `<i class="${i < n ? (i < 3 ? "won" : "master") : ""}">${icon("star")}</i>`).join("")}</span>`;
const lbl = (v) => `aria-label="${v}" title="${v}"`;
function act(key, text, classes = "", attrs = "") {
  return `<button type="button" data-act="${key}" class="${classes}" ${attrs}>${text}</button>`;
}
const pressed = (bool) => `aria-pressed="${!!bool}"`;
const disable = (bool) => (bool ? "disabled" : "");
const say = (message) => {
  $("#announcer").textContent = message;
};
const tagNames = () => ({
  moon: tr("Lua", "Moon"),
  star: tr("Estrela", "Star"),
  key: tr("Chave", "Key"),
  cake: tr("Bolo", "Cake"),
  heart: tr("Coração", "Heart"),
  bolt: tr("Raio", "Bolt"),
  bell: tr("Sino", "Bell"),
  crown: tr("Coroa", "Crown"),
  gem: tr("Joia", "Gem"),
});
const tag = (s) => `<span class="tag tag-${s}" role="img" aria-label="${tagNames()[s]}">${icon(s)}</span>`;
const routeKey = () =>
  route.mode === "story"
    ? route.index === 0
      ? "story-1"
      : "case-" + (route.index + 1)
    : route.mode === "day"
      ? "day-" + route.day
      : location.hash.slice(1);
const makeLink = (hash) => __PUBLIC_URL__ + "?lang=" + language + (hash ? "#" + hash : "");
let route,
  cases,
  c,
  guess,
  view = "",
  playing = "",
  currentBeat = -1,
  stopSide = () => {},
  maker = null,
  savedTrigger = null,
  explicitMute = pocket.user.mute,
  locationSeen = "";
function translate() {
  document.documentElement.lang = tr("pt-BR", "en");
  document.title = "BITI · " + tr("O Vagão 13", "Car 13");
  cases = campaign(tr, book);
  c = route.mode === "story" ? cases[route.index] : bonus(route, tr);
}
function keepFocus(fn) {
  const was = document.activeElement;
  const key = was?.dataset.act;
  const index = key ? all('[data-act="' + key + '"]').indexOf(was) : -1;
  fn();
  if (key && !was.isConnected) {
    const next = all('[data-act="' + key + '"]')[index];
    if (next && !next.disabled) next.focus({ preventScroll: true });
  }
}
const focusMain = () => {
  window.scrollTo(0, 0);
  $("h1").focus({ preventScroll: true });
};
// A direct invitation waits for the curtain. The live panel then starts
// with the chosen language and sound, even on a first visit.
let waitingToBoard = !pocket.user.intro;
let afterBoarding;
const guide = school({
  tr,
  audio,
  voice,
  silence,
  sound: audioSwitch,
  muted: () => explicitMute,
  translate: swapLanguage,
  canTranslate: () => !modal.open,
  level: () => score.level,
  cases: () => cases,
  solved: (i) => score.stars.some((row) => row[i] > 0),
  mood: () => (modal.dataset.view === "party" ? 2 : null),
  taught: () => update(),
  objective: () => {
    if (modal.open && modal.dataset.view === "clock" && $(".clock-goal") && $(".hot-status")) {
      return {
        title: esc($(".round-status b").textContent.trim()),
        goal: esc($(".clock-goal").textContent.trim()) + ".",
        detail: esc($(".hot-status").textContent.trim()),
      };
    }
    if (modal.open && view !== "help") return null;
    const detail = guess.solved ? c.next : speak(inspect(c, book, guess, score.level));
    return { title: c.title, goal: guess.solved ? tr("Caso resolvido", "Case closed") : caseRule(), detail };
  },
  away: () => route.mode !== "story",
  ending: () =>
    score.end === "share"
      ? tr(
          "A meia-noite chegou. Rita dividiu a última fatia.",
          "Midnight arrived. Rita shared the last slice.",
        )
      : score.end === "stay"
        ? tr("Chegou a meia-noite. Você ficou ao lado do Biti.", "Midnight arrived. You stayed with Biti.")
        : cases[11].next,
});
// The platform owns no campaign state. Opening the public link must never reset
// the saved case, announce a difficulty, or award points in the older game.
let viaStoryButton = false;
const basic = {
  tr,
  audio,
  say,
  muted: () => explicitMute,
  sound: audioSwitch,
  language: swapLanguage,
  story: () => {
    viaStoryButton = true;
    location.hash = score.last > 0 ? "story" : "story-1";
  },
};
const sprint = platform({
  ...basic,
  last: () => score.last,
  map: () => {
    location.hash = "map";
  },
});
const trail = expedition({
  ...basic,
  short: () => {
    location.hash = "quick";
  },
  entering() {
    // #map is a bookmark for the atlas. Once a level is open, Reload should
    // resume it. Keep the public #case-1 entry and the browser history intact.
    if (location.hash !== "#map") return;
    try {
      history.replaceState(history.state, "", "#trail");
      locationSeen = location.href;
    } catch {
      /* File viewers may not permit editing the URL. */
    }
  },
});
let quick = trail;
let homeHash = "map";
const training = () => caseLessons(route, c, score.level);
function welcome() {
  if (guess.solved || modal.open) return;
  guide.begin(training(), {
    caseNo: route.mode === "story" ? route.index + 1 : 0,
    away: route.mode !== "story",
    last: "Abrir o caso|Open the case",
    change(level) {
      if (score.level !== level) {
        score.level = level;
        save("level");
        guess.practice = beginnerCase() && !score.stars.some((row) => row[route.index]);
        update();
      }
      return training();
    },
  });
}
function restore(hash, initial = false) {
  guide.abort();
  locationSeen = location.href;
  silence();
  const deep = hash.replace(/^#/, "");
  const link = /^(?:run-|room-|p1-)/.test(deep);
  const stop = [
    "travel",
    "express",
    "tasks",
    "arena",
    "leaders",
    "shop",
    "mail",
    "suggest",
    "wheel",
    "live",
  ].includes(deep);
  const direct = hash === "#bluff" || hash === "#write" || link || stop;
  route = readRoute(direct ? "" : hash, book, score.last);
  guess = newGuess();
  // Take a snapshot for this visit. A win in another tab must never
  // switch the rules in the middle of somebody's first attempt.
  guess.practice = beginnerCase() && !score.stars.some((row) => row[route.index]);
  translate();
  if (route.mode === "story" && !route.invalid) {
    score.last = route.index;
    save("last");
  }
  audio.score(route.index, 0);
  showPage();
  if (!initial) focusMain();
  function showDestination() {
    if (link) club("arena", deep);
    else if (stop) club(deep);
    else if (direct) hash === "#bluff" ? bluff() : trap("ink");
    else welcome();
  }
  if (waitingToBoard) afterBoarding = showDestination;
  else showDestination();
}
function go(hash) {
  if (hash === "case-1") hash = "story-1";
  closePanel();
  const url = "#" + hash;
  if (location.hash === url) {
    restore(hash);
    return;
  }
  try {
    if (!location.hash || location.hash === "#story")
      history.replaceState({ biti: language }, "", "#" + routeKey());
    history.pushState({ biti: language }, "", url);
    restore(hash);
  } catch {
    location.hash = hash;
  }
}
function swapLanguage() {
  silence();
  language = tr("en", "pt");
  score.language = language;
  save("language");
  try {
    const url = new URL(location.href);
    url.searchParams.set("lang", language);
    history.replaceState({ biti: language }, "", url);
    locationSeen = location.href;
  } catch {}
  if (quick.active) {
    quick.translate();
    return;
  }
  translate();
  keepFocus(showPage);
}
function audioSwitch(muted = !explicitMute) {
  pocket.change((p) => (p.mute = muted));
  if (muted) {
    explicitMute = true;
    silence();
    audio.disable();
  } else {
    explicitMute = false;
    if (audio.enable()) audio.cue("switch");
    else
      say(
        tr(
          "Sem áudio neste aparelho. As luzes continuam funcionando.",
          "Audio unavailable. The lights still work.",
        ),
      );
  }
  keepFocus(topbar);
  stopSide.syncSound?.();
}
function topbar() {
  if (quick.active) return;
  document.body.classList.toggle("music-on", audio.enabled);
  const total = totalStars(pocket.user, score);
  const p = pocket.user,
    info = levelInfo(p);
  const player = `<span class="profile-symbol">${hero("idle")}${p.seen === edition ? "" : "<i></i>"}</span><span class="club-caption"><strong>BITI</strong><small>${tr("Clube · Nv. ", "Club · Lv. ")}${info.level} ${icon("down")}</small></span>`;
  $("#top").innerHTML = `<div class="top-inner">
 ${act("club-travel", player, "brand my-club", lbl(tr("Clube do Biti, nível ", "Biti’s club, level ") + info.level))}
  <nav aria-label="${tr("Controles", "Controls")}">
 ${act("club-arena", icon("duo") + tr("Jogar junto", "Play together"), "metal quick-race")}
 ${act("club-tasks", diamond(p.gems), "metal quick-loot", lbl(tr("Ver missões", "See missions")))}
 ${studyButton(tr)}

 ${act("map", icon("ticket") + `<span>${tr("Casos", "Cases")}</span><i>${icon("star")}${total}</i>`, "metal navmap")}
 ${act("audio", icon(!explicitMute ? "sound" : "mute"), "metal", lbl(!explicitMute ? tr("Desligar som", "Mute sound") : tr("Ligar som", "Turn sound on")) + " " + pressed(!explicitMute))}
 ${act("lang", tr("EN", "PT"), "metal language", lbl(tr("Play in English", "Jogar em português")))}
 </nav></div>`;
}
const beginnerCase = () => route.mode === "story" && route.index < 3 && score.level === 0;
const caseRule = () => (beginnerCase() && !guess.solved ? lessonRule(c.kind, tr) : c.hook);
function showPage() {
  const stage = route.mode === "ink" ? [5, 7, 8, 9][c.prompt] : route.index;
  if ($("#scenery").dataset.place !== String(stage)) {
    const view = stationArt(stage);
    $("#scenery").innerHTML = scene(view, stage);
    $("#scenery").style.setProperty("--sky", view.colors);
    $("#scenery").dataset.place = String(stage);
    document.body.dataset.place = String(stage);
    document.body.style.setProperty("--rhythm", 120 / (101 + route.index * 1.45) + "s");
  }

  document.body.dataset.kind = c.kind;
  document.body.dataset.count = c.cast.length;
  document.body.classList.toggle("dawn", guess.solved && route.mode === "story" && route.index === 11);
  topbar();
  const prefix =
    route.mode === "story"
      ? tr("Caso ", "Case ") + num(route.index + 1) + " / 12"
      : route.mode === "day"
        ? tr("Diário", "Daily")
        : tr("Desafio", "Challenge");
  board.innerHTML = `<section class="intro" aria-labelledby="title">
 ${route.invalid ? `<p class="notice">${tr("Esse bilhete está incompleto. Abrimos o caso 1.", "That ticket is incomplete. Here’s case 1.")}</p>` : ""}
 <div class="fine"><span>${icon(c.prop)}${prefix}</span><b>✦</b>${c.station}</div>
 <h1 id="title" tabindex="-1">${c.title}</h1><p class="hook" id="case-rule">${caseRule()}</p></section>
 <section class="carriage" aria-label="${tr("Passageiros", "Passengers")}">
 <div class="roof"></div>
 <div class="car-body">
 <div class="cast n${c.cast.length}" style="--count:${c.cast.length}">${lamp}${c.cast.map((id, k) => `<button class="rider" type="button" data-act="seat-${id}" aria-keyshortcuts="${k + 1}"></button>`).join("")}${lamp}</div>
 </div><div class="trim"></div></section>
 <section id="desk" class="desk" aria-label="${tr("Caderno de pistas", "Clue book")}"></section>`;
  update();
  $("#extras").innerHTML = `<div class="club-rail">
 ${act("club-express", icon("clock") + tr("Vagão 13", "Car 13"), "car-link")}
 ${act("club-arena", icon("duo") + tr("Duelo e dupla", "Race & team"), "car-link")}
 ${act("club-tasks", icon("star") + tr("Missões", "Missions"), "car-link")}
 ${act("club-shop", icon("crown") + tr("Ateliê", "Wardrobe"), "car-link")}
 </div>
 <nav class="extras" aria-label="${tr("Mais formas de jogar", "More ways to play")}">
 ${act("bluff", icon("eye") + tr("Engane o Biti", "Bluff Biti"), "side bluff-link")}
 ${act("create", icon("duo") + tr("Desafiar alguém", "Challenge a friend"), "side")}
 ${act("day", icon("calendar") + tr("Caso do dia", "Daily case"), "side")}
 ${act("help", icon("question") + tr("Como jogar", "How to play"), "side")}
 </nav>
 <button type="button" class="q-home" data-act="home">${homeHash === "quick" ? icon("train") + tr("Partida rápida", "Quick play") : icon("map") + tr("Mapa das fases", "Level map")}</button>
 <div class="news-line">${act("club-mail", icon("bell") + tr("Novidades", "What’s new") + " · " + edition)}
 ${act("club-suggest", tr("Sugestões", "Feedback"))}</div>`;
}
function riderMarkup(id, i) {
  const picked = guess.ids.includes(id),
    closed = guess.solved;
  const notes = c.kind === "tape" ? book.solo[id].slice(0, c.tape.length) : null;
  const label = name(id) + (notes ? ", " + notes.join(" ") : "");
  const seatscore = closed && !picked;
  const btn = $('[data-act="seat-' + id + '"]');
  const excluded = guess.out?.includes(id);
  const key = [picked, closed, excluded, language, c.kind, route.index, c.tape?.length].join(":");
  if (btn.dataset.paint === key) return;
  const face = portrait(id, closed ? (picked ? "caught" : "happy") : picked ? "suspect" : "idle");
  btn.setAttribute("aria-describedby", "case-rule");
  btn.dataset.paint = key;
  btn.style.setProperty("--blink-delay", String(((id * 13 + 7) % 26) / 5) + "s");
  btn.classList.toggle("cleared", seatscore);
  btn.setAttribute("aria-pressed", String(picked));
  btn.setAttribute("aria-label", label);
  btn.classList.toggle("excluded", !!excluded);
  btn.disabled = closed || !!excluded;
  if (excluded) btn.setAttribute("aria-label", label + tr(", inocente", ", cleared"));
  btn.innerHTML = `<span class="frame"><span class="pane">${curtain}${face}<span class="glass"></span></span>
 <span class="check">${picked ? icon("check") : i + 1}</span></span>
 <span class="plaque">${name(id)}</span>
 ${notes ? `<span class="seat-notes">${notes.map((n, j) => `<b data-beat="${j}" data-tone="${n}">${n}</b>`).join("")}</span>` : ""}`;
}
function update(announce = false) {
  const v = inspect(c, book, guess, score.level);
  const learning = beginnerCase() && !guess.solved;
  keepFocus(() => {
    c.cast.forEach(riderMarkup);
    document.body.classList.toggle("closed", guess.solved);
    const desk = $("#desk");
    document.body.classList.toggle("first-steps", learning);
    $("#case-rule").textContent = caseRule();
    desk.className = "desk " + (guess.solved && !guess.review ? "case-closed" : "desk-" + c.kind);
    desk.innerHTML =
      guess.solved && !guess.review
        ? verdict()
        : `<article class="ledger">
 <div class="ledger-cap"><h2>${icon({ talk: "quote", photo: "camera", tape: "soundwave" }[c.kind])}${!score.level ? { talk: tr("Falas", "Claims"), photo: tr("Malas", "Bags"), tape: tr("Notas", "Notes") }[c.kind] : { talk: tr("Depoimentos", "Statements"), photo: tr("Etiquetas", "Luggage tags"), tape: tr("Gravação", "Recording") }[c.kind]}</h2>
 ${learning ? act("example", icon(v.full ? "question" : "play") + (v.full ? tr("Por quê?", "Why?") : tr("Ver exemplo", "Show me")), "free-example") : !guess.solved && score.level === 0 ? act("steps", icon("question") + tr("Como jogar", "How to play"), "free-example") : ""}
 ${v.manual && !guess.solved ? `<span class="pin-count">${tr("Marque as falsas", "Mark the lies")} · ${guess.marks.length}/${c.lies}</span>` : ""}
 ${act("level", levels()[score.level] + icon("down"), "level", lbl(tr("Mudar dificuldade", "Change difficulty")) + " " + disable(guess.solved))}</div>
 ${c.kind === "talk" ? talk(v) : c.kind === "photo" ? photos() : tape(v)}
 </article>${control(v)}`;
  });
  if (announce) {
    const status = $("#advice")?.textContent;
    if (status) say(status);
  }
}
function talk(v) {
  const auto = v.full && (!v.manual || guess.solved);
  return `<div class="statements">${c.claims
    .map((claim, i) => {
      const lie = auto && v.rows[i].bad,
        marked = guess.marks.includes(i);
      const mark = v.manual && !guess.solved && marked;
      const cls = "claim " + (auto ? (lie ? "wrong" : "right") : mark ? "marked" : "");
      const body = `<span class="speech">${name(claim[0])}</span><span class="quote">${statement(claim, tr, c.count)}</span>
 <span class="tick">${auto ? icon(lie ? "x" : "check") + `<small>${lie ? tr("Mentira", "Lie") : tr("Verdade", "True")}</small>` : mark ? icon("x") : v.manual ? "○" : "· · ·"}</span>`;
      return v.manual && !guess.solved
        ? act("pin-" + i, body, cls, pressed(mark))
        : `<div class="${cls}">${body}</div>`;
    })
    .join("")}</div>`;
}
function photos() {
  const tab = guess.photo,
    separate = score.level > 0 && !guess.solved;
  const pair = !separate;
  const labels = [tr("Antes", "Before"), tr("Depois", "After")];
  return `<div class="photo-bar">${pair ? `<span class="photo-rule">${labels[0]} ${icon("arrow")} ${labels[1]}</span>` : labels.map((s, i) => act("photo-" + i, s, "tab", pressed(i === tab))).join("")}</div>
 <div class="photos p${c.cast.length}">${c.cast
   .map((id, i) => {
     const mixed = c.before[i] !== c.after[i];
     return act(
       "seat-" + id,
       `<span class="stickers">${pair ? tag(c.before[i]) + icon("arrow") + tag(c.after[i]) : tag((tab === 0 ? c.before : c.after)[i])}</span><span>${name(id)}</span>`,
       "photo" + (guess.solved && mixed ? " right" : ""),
       pressed(guess.ids.includes(id)) + " " + disable(guess.solved || guess.out?.includes(id)),
     );
   })
   .join("")}</div>`;
}
function playButton(key, label, disabled = false) {
  const active = playing === key;
  return act(
    "play-" + key,
    icon(active ? "stop" : "play") + label,
    "play-btn",
    pressed(active) + " " + disable(disabled),
  );
}
function tape(v) {
  const auto = v.full && (!v.manual || guess.solved),
    manual = v.manual && !guess.solved;
  const note = (token, i) =>
    `<b data-tone="${token?.length === 1 ? token : "pair"}" class="note" data-beat="${i}">${token ?? "·"}</b>`;
  return `<div class="matrix" style="--length:${c.tape.length}">
 <div class="players">${playButton("tape", tr("Fita", "Tape"))}${playButton("pass", c.count === 1 ? tr("Passe", "Pass") : tr("Dupla", "Pair"), !v.full)}</div>
 <div class="pulses">${c.tape
   .map((n, i) => {
     const hit = auto && v.rows[i].bad,
       mark = manual && guess.marks.includes(i);
     const value = `<small>${i + 1}</small>${note(n, i)}${note(v.rows[i]?.actual, i)}<i>${auto ? icon(hit ? "x" : "check") : mark ? icon("x") : manual ? "○" : ""}</i>`;
     const classes = "beat " + (auto ? (hit ? "wrong" : "right") : mark ? "marked" : "");
     const label =
       tr("Tempo ", "Beat ") +
       (i + 1) +
       tr(", fita ", ", tape ") +
       n.split("").join(" ") +
       (v.full ? tr(", passe ", ", pass ") + v.rows[i].actual.split("").join(" ") : "") +
       (auto ? (hit ? tr(", diferente", ", mismatch") : tr(", igual", ", match")) : "");
     return manual
       ? act("pin-" + i, value, classes, pressed(mark) + " " + lbl(label))
       : `<div role="img" aria-label="${label}" class="${classes}">${value}</div>`;
   })
   .join("")}</div></div>`;
}

function missing(v) {
  if (!v.full)
    return c.count === 1
      ? tr("Escolha alguém", "Pick a suspect")
      : guess.ids.length
        ? tr("Escolha mais um", "Choose one more")
        : tr("Escolha a dupla", "Pick two");
  return (
    tr("Marque ", "Mark ") + (c.lies === 1 ? tr("a mentira", "the lie") : tr("as duas mentiras", "both lies"))
  );
}
function speak(v) {
  const count = guess.ids.length;
  if (beginnerCase()) return coaching(c, guess, v, tr);
  if (guess.fail) {
    if (score.level === 2)
      return tr(
        "No Perito, um erro desmarca tudo. Escolha os rostos de novo.",
        "In Expert, a miss clears your picks. Choose faces again.",
      );
    if (guess.fail === "pins")
      return tr(
        "Você achou quem foi. Confira onde estão as mentiras.",
        "Right pick. Check which clues are false.",
      );
    if (c.kind === "photo")
      return tr(
        "Uma das suas malas ficou igual. Compare os símbolos.",
        "One of those bags stayed the same. Check the symbols.",
      );
    if (v.manual)
      return tr("Ainda não bate. Teste outra hipótese.", "The clues don’t fit. Try a different guess.");
  }
  if (!v.full) {
    if (c.count === 2 && count === 1)
      return (
        tr("Você escolheu ", "You picked ") +
        name(guess.ids[0]) +
        tr(". Toque em mais uma pessoa.", ". Pick one more passenger.")
      );
    if (c.kind === "photo")
      return score.level
        ? tr(
            "Alterne as fotos. Toque em quem mudou de etiqueta.",
            "Switch photos. Pick the passengers whose tags changed.",
          )
        : tr(
            "Escolha as duas pessoas cujas etiquetas mudaram.",
            "Choose both passengers whose tags changed.",
          );
    if (c.kind === "tape")
      return c.count === 2
        ? tr(
            "Escolha dois. Cada coluna diferente vale uma mentira.",
            "Pick two. Each different column counts as one lie.",
          )
        : tr(
            "Compare as letras do passe com as da fita. O som é opcional.",
            "Compare the pass letters to the tape. Sound is optional.",
          );
    return v.manual
      ? c.count === 2
        ? tr("Escolha dois rostos e marque as falas falsas.", "Pick two faces and tap the false statements.")
        : tr("Escolha um rosto e marque as falas falsas.", "Pick one face and tap the false statements.")
      : c.count === 2
        ? tr("Toque em dois passageiros para testar uma dupla.", "Tap two passengers to test a pair.")
        : tr("Toque em um passageiro para testar sua ideia.", "Tap a passenger to test your hunch.");
  }
  if (c.kind === "photo")
    return tr(
      "As etiquetas de quem você escolheu mudaram? Confira antes de confirmar.",
      "Did the tags change for your picks? Check before you confirm.",
    );
  if (v.manual) {
    if (v.ready)
      return tr(
        "Hora do veredito. Ainda dá para trocar.",
        "Ready for a verdict. You can still change your mind.",
      );
    return c.kind === "talk"
      ? tr("Agora toque nas falas que seriam mentira.", "Now tap the statements that would be lies.")
      : tr("Marque na fita os tempos que não batem.", "Mark the beats that don’t match.");
  }
  const n = v.clashes.length;
  if (n === c.lies)
    return (
      tr("Pode confirmar! ", "Confirm your pick! ") +
      (c.lies === 1
        ? tr("Só uma mentira.", "Just one lie.")
        : tr("Exatamente duas mentiras.", "Exactly two lies."))
    );
  return (
    n +
    (n === 1 ? tr(" mentira.", " lie.") : tr(" mentiras.", " lies.")) +
    tr(" Procure ", " Look for ") +
    c.lies +
    tr(". Troque a escolha.", ". Change your pick.")
  );
}
function tryExample() {
  if (!beginnerCase() || guess.solved) return;
  if (guess.ids.length === 0) {
    const id = examplePick(c, book, guess);
    if (id === undefined) return;
    guess.practice = true;
    choose("seat", id);
    return;
  }
  const v = inspect(c, book, guess, score.level);
  explainPanel(explainTrial(c, guess, v, tagNames(), tr));
}
function explainPanel(detail) {
  if (!detail) return;
  const rows = detail.rows
    .map(
      ({ label, text, result, mismatch, reason }) =>
        `<li><b>${label}</b><span>${text}${reason ? `<small class="my-reason">${reason}</small>` : ""}</span>${result ? `<strong class="${mismatch ? "differ" : "agree"}">${icon(mismatch ? "x" : "check")}${result}</strong>` : ""}</li>`,
    )
    .join("");
  openPanel(
    "example",
    icon("search") + detail.title,
    `<div class="example-story"><p>${detail.tip}</p><ul>${rows}</ul>
    <p>${detail.note}</p></div>${act("close", tr("Voltar ao caso", "Back to the case") + icon("arrow"), "primary")}`,
  );
}

function offerHelp() {
  const cap = starsFor(3, score.level);
  const free = beginnerCase()
    ? tr(
        "Você pode trocar de palpite e ver o exemplo de graça.",
        "Changing your guess and trying the example are free.",
      )
    : tr("Você pode treinar pelo Guia de graça.", "You can practice in the Guide for free.");
  openPanel(
    "coach",
    icon("light") + tr("Uma ajuda?", "Need help?"),
    `<div class="instructions"><p>${free} ${tr(
      `Com uma dica ou lente, você pode ganhar até 2 das ${cap} estrelas nesta tentativa. As que você já ganhou ficam com você.`,
      `A hint or lens limits this try to 2 of the ${cap} stars. You keep the stars you already earned.`,
    )}</p></div>
      ${act("close", tr("Continuar sem dica", "Keep playing without a hint"), "primary")}
      <div class="practice-tools">${act("takehint", icon("light") + tr("Usar dica", "Use hint"), "hint")}
      ${!guess.out?.length && (pocket.user.lenses || pocket.user.vip) ? act("lens", icon("search") + tr("Ver lente", "View lens"), "hint") : ""}</div>`,
  );
}
function hint() {
  const h = clue(c, book, guess);
  if (h.kind === "exclude")
    return (
      name(h.excluded) +
      tr(" está fora da lista. Tente outra pista.", " is in the clear. Try a different clue.")
    );
  if (h.kind === "answer") {
    return (
      tr("Teste ", "Try ") +
      join(h.truth.ids) +
      (c.kind === "photo"
        ? "."
        : tr(". Confira a pista ", ". Check clue ") +
          h.truth.wrong.map((i) => i + 1).join(tr(" e ", " and ")) +
          ".")
    );
  }
  if (h.kind === "talk")
    return route.index === 0
      ? tr(
          "Rita e Olívia dizem coisas opostas. Uma delas mente. E Nino?",
          "Rita and Olivia contradict each other. One must be lying. What about Nino?",
        )
      : tr("Uma pista falsa vem de ", "One false clue comes from ") + name(c.claims[h.i][0]) + ".";
  if (h.kind === "photo")
    return (
      tr("Procure uma etiqueta que antes mostrava ", "Look for a tag that used to show ") +
      tagNames()[c.before[h.i]].toLowerCase() +
      "."
    );
  return (
    tr("No tempo ", "At beat ") +
    (h.i + 1) +
    tr(", a fita mente. Procure ", ", the tape lies. Look for ") +
    book.notes(h.truth.ids, c.tape.length)[h.i] +
    "."
  );
}
function control(v) {
  if (guess.solved)
    return `<aside class="detective">${act("return", icon("back") + tr("Ver desfecho", "Back to the ending"), "primary")}</aside>`;
  const words = guess.lensNote
    ? tr("Inocentes eliminados. Confira os outros.", "Innocent passengers crossed out. Check the others.")
    : guess.hints && guess.seen
      ? hint()
      : speak(v);
  const p = pocket.user;
  const lens =
    guess.practice || score.level === 2 || guess.out?.length || (!p.lenses && !p.vip)
      ? ""
      : act(
          "lens",
          icon("search") + (p.vip ? "∞" : p.lenses),
          "hint bonus-lens",
          lbl(tr("Lente para eliminar inocentes", "Lens to eliminate suspects")),
        );
  const photo = portrait(9, guess.fail ? "caught" : v.ready && v.right && !v.manual ? "happy" : "idle");
  const retry = guess.practice && v.full && !v.right;
  const ready = retry
    ? tr("Trocar palpite", "Try another")
    : !score.level && !v.right && c.kind !== "photo"
      ? tr("Arriscar", "Risk it")
      : c.count === 1
        ? tr("Confirmar ", "Choose ") + name(guess.ids[0] ?? 0)
        : tr("Confirmar dupla", "Choose this pair");
  return `<aside class="detective">
 <div class="guide">${act("narrate", photo + icon("sound"), "guide-art voice-reader", lbl(tr("Ouvir o caso", "Listen to the case")) + ' aria-pressed="false"')}
 <div><span class="signature">BITI${guess.practice ? tr(" · TREINO", " · PRACTICE") : ""} · ${moveLabel(c, guess, v, tr)}</span><p id="advice">${words}</p>
 ${v.full && !beginnerCase() && !score.level ? act("explain", icon("search") + tr("Entender meu palpite", "Explain my guess"), "explain-pick") : ""}</div></div>
 <div class="decide">${score.level === 2 ? "" : act("hint", icon("light") + `<span>${tr("Dica", "Hint")}</span>`, "hint", lbl(tr("Dica do Biti", "Biti’s hint")))}
 ${lens}${act("accuse", v.ready ? ready + icon(retry ? "retry" : "arrow") : missing(v), retry ? "primary another-try" : "primary", disable(!v.ready) + ' aria-describedby="advice"')}</div></aside>`;
}
function why() {
  const { wrong } = solution(c, book);
  if (c.kind === "photo")
    return wrong
      .map((i) => `<span>${name(c.cast[i])} ${tag(c.before[i])} ${icon("arrow")} ${tag(c.after[i])}</span>`)
      .join(" ");
  if (c.kind === "talk") {
    if (route.mode === "story" && route.index === 0)
      return tr(
        "Rita mentiu. Nino e Olívia disseram a verdade.",
        "Rita lied. Nino and Olivia told the truth.",
      );
    return (
      join(wrong.map((i) => c.claims[i][0])) + tr(wrong.length > 1 ? " mentiram." : " mentiu.", " lied.")
    );
  }
  const truth = book.notes(guess.ids, c.tape.length);
  return wrong
    .map((i) => `<span>${tr("Coluna", "Column")} ${i + 1} · ${c.tape[i]} ${icon("arrow")} ${truth[i]}</span>`)
    .join(" ");
}
function verdict() {
  const finish = route.mode === "story" && route.index === 11;
  const chosen = guess.ids.slice().sort((a, b) => c.cast.indexOf(a) - c.cast.indexOf(b));
  const finalText = finish
    ? tr("O que fazer com o último minuto?", "What will you do with the last minute?")
    : guess.graduated
      ? tr("Treino concluído! ", "Practice complete! ") + c.next
      : c.next;
  const label =
    route.mode !== "story"
      ? tr("Criar um desafio", "Make a challenge")
      : finish
        ? tr("Escolher o final", "Pick an ending")
        : tr("Próximo caso", "Next case");
  const more =
    guess.opened != null
      ? act(
          "club-express",
          icon("key") + tr("Nova carta · Vagão 13", "New letter · Car 13") + icon("arrow"),
          "club-unlocked",
        )
      : "";
  const cap = starsFor(3, score.level);
  const earned = starsFor(rating(guess), score.level);
  const mode = levels()[score.level];
  const scoreNote =
    tr(`${earned} de ${cap} estrelas no ${mode}`, `${earned} out of ${cap} ${mode} stars`) +
    (earned === cap
      ? "!"
      : tr(". Tente de novo sem erros nem dicas.", ". Try again without hints or misses."));
  return `<div class="answer">
 <div class="award"><span class="case-tag">${icon("check")}${tr("Caso resolvido", "Case closed")}</span>${stars(earned, cap)}</div>
 <h2 tabindex="-1" id="reveal">${join(chosen)}</h2><p class="confess">${c.confession}</p>
 <div class="proof">${why()}</div>
 <small class="explain">${earned === cap ? tr("Perfeito", "Perfect") : grade(earned, tr)} · ${scoreNote}</small>
 <div class="ticket-prize">${gifts(guess.reward, tr)}</div>
 ${route.mode === "story" && reversal[route.index] ? act("teach", icon(guide.learned(reversal[route.index]) ? "check" : "light") + tr("Bônus · Corrigir o Biti", "Bonus · Correct Biti"), "teach-biti") : ""}
 ${c.kind === "tape" ? act("repair", icon("reel") + (route.mode === "story" && score.repaired.includes(route.index) ? tr("Fita consertada · repetir", "Tape fixed · replay") : tr("Bônus · consertar a fita", "Bonus · fix the tape")), "repair-link") : ""}
 </div><div class="continuation"><p>${finalText}</p>
 ${act("next", label + icon("arrow"), "primary")}
 ${more ? `<div class="optional-letter"><small>${tr("Aventura extra · opcional", "Side story · optional")}</small>${more}</div>` : ""}
 ${route.mode === "ink" ? act("surprise", icon("spark") + tr("Mais um mistério", "Another mystery"), "surprise") : ""}
 <div class="links">${act("review", icon("search") + tr("Pistas", "Clues"))}${act("again", icon("retry") + tr("Repetir", "Retry"))}${act("share", icon("share") + tr("Enviar", "Share"))}</div></div>`;
}
function setBeat(i) {
  if (i === currentBeat) return;
  if (currentBeat !== -1) for (const el of all(".pulsing")) el.classList.remove("pulsing");
  currentBeat = i;
  if (i >= 0) for (const el of all('[data-beat="' + i + '"]')) el.classList.add("pulsing");
}
function silence() {
  voice.stop();
  audio.stop();
  setBeat(-1);
  if (playing) {
    const trigger = $('[data-act="play-' + playing + '"]');
    if (trigger) {
      trigger.setAttribute("aria-pressed", "false");
      const svg = trigger.querySelector(".ic");
      if (svg) svg.outerHTML = icon("play");
    }
    playing = "";
  }
}
function enablePreview() {
  if (!audio.enabled && !explicitMute) {
    audio.enable();
    keepFocus(topbar);
  }
}
function play(key) {
  const was = playing;
  silence();
  if (was === key) return;
  enablePreview();
  const tokens = key === "tape" ? c.tape : key === "pass" ? book.notes(guess.ids, c.tape.length) : madeTape();
  const trigger = $('[data-act="play-' + key + '"]');
  trigger?.setAttribute("aria-pressed", "true");
  const svg = trigger?.querySelector(".ic");
  if (svg) svg.outerHTML = icon("stop");
  playing = key;
  audio.play(tokens, setBeat, silence);
}
function choose(type, id) {
  if (guess.solved) return;
  silence();
  if (type === "seat") {
    if (!c.cast.includes(id) || guess.out?.includes(id)) return;
    guess.ids = toggle(guess.ids, id, c.count);
    audio.cue("select", id);
  } else if (type === "pin") {
    guess.marks = toggle(guess.marks, id, c.lies);
    audio.cue("tap");
  } else {
    guess.photo = id;
    audio.cue("switch");
  }
  guess.fail = "";
  guess.lensNote = false;
  guess.seen = false;
  audio.score(route.index, Math.min(2, guess.ids.length));
  update(true);
  if (type !== "photo" && guess.ids.length === c.count) {
    const end = $(".decide").getBoundingClientRect().bottom;
    if (end > window.innerHeight - 8) $(".decide").scrollIntoView({ block: "nearest" });
  }
}
function submit() {
  if (guess.solved) return;
  // The keyboard and the bottom button follow the same practice rule.
  if (guess.practice) {
    const v = inspect(c, book, guess, score.level);
    if (!v.ready) return;
    if (!v.right) {
      const previous = guess.ids[0];
      choose("seat", previous);
      const next = c.cast.find((id) => id !== previous && !guess.out?.includes(id));
      $('[data-act="seat-' + next + '"]')?.focus({ preventScroll: true });
      $(".carriage").scrollIntoView({ block: "nearest" });
      return;
    }
  }
  silence();
  const original = guess;
  guess = accuse(c, book, guess, score.level);
  if (original === guess) return;
  if (!guess.solved) {
    audio.cue("error");
    update(true);
    // After an Expert reset, frame the new choices and the explanation
    // together. Scrolling only to the carriage can hide the reason for a miss.
    if (score.level === 2) $(".carriage").scrollIntoView({ block: "nearest" });
    $("#advice").scrollIntoView({ block: "nearest" });
    $("#desk").animate(
      [{ transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }],
      { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 170 },
    );
    return;
  }
  const prev = available(pocket.user, score);
  record(score, route, rating(guess));
  guess.reward = pocket.change((p, cal) =>
    finishCase(p, cal, {
      kind: route.mode,
      index: route.index,
      mode: score.level,
      base: rating(guess),
      tag: route.day,
    }),
  );
  const opened = available(pocket.user, score);
  // The third lesson is a fork. Re-offer any unread letter to a player
  // who stayed on the main line long enough to learn all three mechanics.
  guess.graduated = guess.practice && route.index === 2 && best(score).slice(0, 3).every(Boolean);
  if (opened >= 0 && (opened !== prev || guess.graduated)) guess.opened = opened;
  save(route.mode === "story" ? "last" : undefined);
  const last = route.mode === "story" && route.index === 11;
  audio.cue(last ? "final" : "win");
  document.body.classList.toggle("dawn", last);
  topbar();
  update();
  const panel = $("#desk");
  $("#reveal").focus({ preventScroll: true });
  panel.scrollIntoView({ block: "nearest" });
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const confetti = document.createElement("div");
    confetti.className = "confetti";
    confetti.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 36; i++) {
      const el = document.createElement("i");
      el.style.cssText = `--dx:${((i * 37) % 93) - 46}vw;--dy:${-12 - ((i * 19) % 34)}vh;--delay:${(i % 7) * 25}ms;--rot:${(i * 53) % 306}deg`;
      confetti.append(el);
    }
    panel.append(confetti);
    setTimeout(() => confetti.remove(), 1900);
  }
}

function closePanel() {
  if (!modal.open) return;
  silence();
  stopSide();
  stopSide = () => {};
  modal.close();
  modal.innerHTML = "";
  view = "";
  maker = null;
  if (
    locationSeen === location.href &&
    /^#(bluff$|write$|run-|room-|p1-|travel$|express$|tasks$|arena$|leaders$|shop$|mail$|suggest$|wheel$|live$)/.test(
      location.hash,
    )
  ) {
    try {
      history.replaceState({ biti: language }, "", "#" + routeKey());
      locationSeen = location.href;
      // A first visit may have entered directly at a side room. Teach the
      // case only once its board is really exposed, never during navigation.
      const previous = guess;
      queueMicrotask(() => {
        if (previous === guess && !modal.open && !waitingToBoard) welcome();
      });
    } catch {}
  }
  const trigger = savedTrigger?.isConnected
    ? savedTrigger
    : savedTrigger?.dataset.act
      ? all("[data-act]").find((el) => el.dataset.act === savedTrigger.dataset.act)
      : null;
  if (trigger && !trigger.disabled && trigger !== document.body) trigger.focus({ preventScroll: true });
  else $("h1")?.focus({ preventScroll: true });
}
function openPanel(key, title, html) {
  silence();
  if (!modal.open) savedTrigger = document.activeElement;
  view = key;
  modal.className = "panel " + key + "-panel";
  modal.innerHTML = `<div class="panel-head"><h2 id="sheet-title" tabindex="-1">${title}</h2>${act("close", icon("x"), "close", lbl(tr("Fechar", "Close")))}</div><div class="panel-body">${html}</div>`;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  $("#sheet-title").focus({ preventScroll: true });
}
function showMap() {
  const scores = chapterStars(score.stars),
    solved = scores.filter(Boolean).length;
  const total = scores.reduce((sum, n) => sum + n, 0);
  const here = route.mode === "story" ? route.index : -1;
  const stamped = utcDay() === score.day;
  openPanel(
    "map",
    icon("train") + line(),
    `<div class="map-info">
 <span>${tr("Geral", "Overall")} · ${solved}/12 ${tr("casos", "cases")} · ${total}/60 ${icon("star")}</span>
 ${act("level", levels()[score.level] + icon("down"), "level")}</div>
 <div class="stations">${cases.map((stop, i) => act("case-" + (i + 1), `<b>${num(i + 1)}</b><span>${stop.station}${score.repaired.includes(i) ? icon("reel") : ""}${stars(scores[i])}</span>`, "station" + (i === here ? " here" : ""), i === here ? 'aria-current="step"' : "")).join("")}</div>
 <div class="map-other">${act("club-express", icon("clock") + tr("Vagão 13 · 8 cartas", "Car 13 · 8 letters"))}
 ${act("club-travel", icon("star") + tr("Meu clube", "My club"))}</div>
 <p class="map-note">${icon("reel")} ${score.repaired.length}/5 ${tr("fitas consertadas", "tapes fixed")} · ${tr("Resolva sem erros ou dicas para ganhar 3 estrelas no Guiado, 4 no Detetive ou 5 no Perito.", "Without hints or misses, earn 3 stars on Guided, 4 on Detective or 5 on Expert.")}</p>
 <div class="detours">
 ${act("day", icon("calendar") + tr("Diário", "Daily") + (stamped ? stars(Math.max(score.daily, pocket.user.daily.day === score.day ? pocket.user.daily.stars : 0)) : ""), "side")}
 ${act("bluff", icon("eye") + tr("Engane o Biti", "Bluff Biti"), "side")}
 ${act("plot", icon("ticket") + tr("Criar caso", "Write a case"), "side")}
 ${act("surprise", icon("spark") + tr("Caso surpresa", "Surprise case"), "side")}
 </div>
 <p class="smallprint">${persistent ? tr("Progresso salvo neste navegador.", "Progress is saved in this browser.") : tr("O navegador bloqueou o salvamento. Os pontos duram só nesta aba.", "Storage is blocked. Scores last for this tab only.")}</p>`,
  );
}
function settings() {
  const notes = [
    tr(
      "Toque em quem parece suspeito. Eu mostro o que bate e o que não bate.",
      "Tap a suspect. I’ll show you which clues fit.",
    ),
    tr(
      "Escolha quem foi e marque cada mentira. Compare as fotos de memória.",
      "Pick the suspects and mark every lie. Switch between photos from memory.",
    ),
    tr(
      "Sem dicas. Marque as mentiras e acerte de primeira. Se errar, a seleção zera.",
      "No hints. Find the lies in one shot. A miss clears your selections.",
    ),
  ];
  openPanel(
    "levels",
    icon("search") + tr("Dificuldade", "Difficulty"),
    `<div class="options">${levels()
      .map((label, i) =>
        act(
          "mode-" + i,
          `<b>${label} <small>· ${score.stars[i].reduce((sum, x) => sum + starsFor(x, i), 0)}/${12 * (3 + i)} ${icon("star")}</small></b><span>${notes[i]}</span>${score.level === i ? icon("check") : ""}`,
          "option",
          pressed(score.level === i),
        ),
      )
      .join("")}</div>
 <p class="smallprint">${tr("Trocar de modo reinicia só o caso em jogo. Suas estrelas ficam guardadas.", "Switching modes restarts only this case. You keep your stars.")}</p>`,
  );
}
function help() {
  openPanel(
    "help",
    icon("light") + tr("Como jogar", "How to play"),
    `<div class="instructions">
 <h3 class="current-title">${c.title}</h3>
 <ol class="quick-steps">${directions(c, score.level, tr)
   .map((step) => `<li>${step}</li>`)
   .join("")}</ol>
 ${act("close", tr("Voltar ao caso", "Back to the case") + icon("arrow"), "primary")}
 ${act("guide", icon("book") + tr("Treinar com o Biti", "Practice with Biti"), "book-restart")}
 <details class="full-guide"><summary>${tr("Outras regras e atalhos", "More rules and shortcuts")}</summary>
 <h3>${icon("quote")}${tr("Depoimentos", "Statements")}</h3>
 <p>${tr("Toque num passageiro e imagine que foi ele. Quantas falas seriam falsas? Procure a quantidade exata pedida no caso. Um inocente também pode mentir.", "Pick a passenger. If they did it, how many statements would be lies? Match the exact number in the case. An innocent passenger can lie too.")}</p>
 <h3>${icon("camera")}${tr("Malas", "Bags")}</h3><p>${tr("Escolha quem tem uma etiqueta diferente da primeira foto. As etiquetas valem pelo desenho.", "Pick the passengers whose tag symbol changed between photos.")}</p>
 <h3>${icon("reel")}${tr("Fitas", "Tapes")}</h3>
 <p>${tr("Cada passe toca uma melodia de A, B e C. Confira uma coluna de cada vez. Se o passe mostra A e a fita mostra B, conte uma mentira. Com duas pessoas, AB vale BA. Mesmo que as duas letras mudem, conte uma mentira por coluna.", "Every pass has a tune in A, B and C. Compare one column at a time. Pass A and tape B count as one lie. For a pair, AB equals BA. Even if both letters change, that column counts as just one lie.")}</p>
 <p>${tr("Em Detetive e Perito, toque também nas falas ou colunas falsas. No mudo, acompanhe as luzes.", "In Detective and Expert, tap the false statements or beats too. You can follow the lights on mute.")}</p>
 <h3>${icon("clock")}${tr("O Vagão 13", "Car 13")}</h3>
 <p>${tr("Resolva o primeiro caso para ganhar a primeira estrela e abrir as cartas. Em cada grade, toque no relógio que respeita o número de pistas falsas. Veja o desenho, a hora, a linha e a coluna. Em Detetive e Perito, marque também as mentiras. Use 1 a 9 para os relógios e A a F para as pistas.", "Solve your first case to earn a star and open the letters. Tap the watch that fits the false clue count. Check its symbol, hour, row and column. In Detective and Expert, mark the lies too. Use 1–9 for watches and A–F for clues.")}</p>
 <p>${tr("Ganhe até 3 estrelas no Guiado, 4 em Detetive e 5 em Perito. Rejogue sem erros ou dicas para melhorar a marca. Em Duelo e dupla, a precisão vale mais do que a velocidade. Ninguém usa lentes na corrida.", "Earn up to 3 stars on Guided, 4 on Detective and 5 on Expert. Replay without misses or hints to improve your best. In races and team play, accuracy beats speed. No one can use lenses in a race.")}</p>
 <h3>${icon("eye")}${tr("Blefe e bilhetes", "Bluffs and tickets")}</h3>
 <p>${tr("Em Engane o Biti, pense em quem quiser e minta até três vezes. Em Desafiar alguém, escolha quem vai mentir ou troque até duas notas. Passe o celular, envie o link ou salve um cartão.", "In Bluff Biti, think of a passenger or a pair and lie up to three times. Challenge a friend by choosing who lies or changing up to two notes. Pass the phone, send a link or save a puzzle card.")}</p>
 <p>${tr("Atalhos de teclado — 1 a 9 escolhem os assentos. Enter confirma a hipótese se o foco estiver fora de um botão. M liga e desliga o som. Esc fecha a janela.", "Keyboard shortcuts — 1–9 select seats. Enter checks your guess outside a button. M toggles sound. Esc closes a panel.")}</p>
 ${act("close", tr("Vamos lá", "Let’s play") + icon("arrow"), "primary")}</details></div>`,
  );
}
function bluff() {
  silence();
  if (modal.open) closePanel();
  savedTrigger = $('[data-act="bluff"]');
  view = "bluff";
  modal.className = "panel bluff-panel";
  modal.innerHTML = `<h2 class="sr" id="sheet-title">${tr("Engane o Biti", "Bluff Biti")}</h2><div id="bluff"></div>`;
  modal.showModal();
  stopSide = startBluff({
    root: $("#bluff"),
    book,
    tr,
    passenger,
    portrait,
    audio,
    exit: closePanel,
    icon,
    enablePreview,
    audioSwitch,
    lesson: (id) => guide.begin([id]),
  });
  guide.begin(["bluff"], { last: "Escolher meu segredo|Choose my secret" });
}
function openRepair() {
  if (c.kind !== "tape" || !guess.solved) return;
  silence();
  savedTrigger = $('[data-act="repair"]');
  view = "repair";
  modal.className = "panel repair-panel";
  modal.innerHTML = `<h2 class="sr" id="sheet-title">${tr("Consertar a fita", "Fix the tape")}</h2><div id="repair"></div>`;
  modal.showModal();
  stopSide = startRepair({
    root: $("#repair"),
    c,
    book,
    tr,
    icon,
    portrait,
    exit: closePanel,
    audio,
    enablePreview,
    audioSwitch,
    onWin() {
      if (route.mode !== "story") return;
      if (!score.repaired.includes(route.index)) score.repaired.push(route.index);
      save();
      savedTrigger.innerHTML = icon("check") + tr("Fita consertada · repetir", "Tape fixed · replay");
    },
  });
  guide.begin(["repair", "rhythm"], { last: "Consertar a fita|Repair the tape" });
}
function finalChoice(decision) {
  if (!decision) {
    openPanel(
      "end",
      icon("clock") + tr("O último minuto", "The last minute"),
      `<div class="end-intro">${portrait(9, "happy")}<p>${tr("O trem vai partir. O que você quer fazer antes da meia-noite?", "The train is leaving. What would you like to do before midnight?")}</p></div>
 <div class="end-buttons">${act("ending-share", icon("cake") + tr("Dividir a última fatia", "Share the last slice"), "primary")}${act("ending-stay", icon("moon") + tr("Ficar com o Biti", "Stay with Biti"), "primary")}</div>`,
    );
    guide.begin(["ending"], { last: "Ver os finais|See the endings" });
    return;
  }
  score.end = decision;
  save("end");
  const isCake = decision === "share";
  const p = isCake
    ? tr(
        "Rita divide a fatia em onze pedacinhos. Desta vez, ela escolhe o menor.",
        "Rita cuts eleven tiny slices. For once, she takes the smallest.",
      )
    : tr(
        "Você fica. Biti encosta a cabeça no seu ombro. Pela primeira vez, alguém deixa o detetive dormir.",
        "You stay. Biti rests his head on your shoulder. For once, someone lets the detective sleep.",
      );
  openPanel(
    "end",
    tr("00h00 · De volta à vida", "12:00 AM · Back in time"),
    `<div class="finish"><div class="last-scene">${isCake ? portrait(0, "happy") + cake : seal}${portrait(9, "happy")}</div>
 <h3>${tr("O tempo anda de novo.", "Time moves again.")}</h3><p>${p}</p>
 <p>${tr("Amanhece. No banco, uma passagem sem data com seu nome.", "Dawn breaks. On the seat, a ticket with your name on it. No date.")}</p>
 <strong>${best(score).filter(Boolean).length}/12 · ${chapterStars(score.stars).reduce((a, b) => a + b, 0)}/60 ${icon("star")}</strong>
 ${act("create", tr("Passar a vez a alguém", "Give a friend a turn") + icon("arrow"), "primary")}${act("map", icon("train") + tr("Ver casos", "See cases"), "plain")}</div>`,
  );
  audio.cue("final");
}
function copyArea(hash) {
  const link = makeLink(hash);
  return `<div class="copy-area"><label for="link">${tr("Link para jogar", "Playable link")}</label><input id="link" readonly value="${link}">${act("copy", icon("share") + tr("Copiar", "Copy"), "primary")}${act("print", icon("download") + tr("Salvar cartão com QR", "Save puzzle card with QR"), "print-ticket")}<span class="copy-note" role="status"></span></div>`;
}
async function printLink() {
  const button = $('[data-act="print"]'),
    input = $("#link"),
    status = $(".copy-note");
  if (!button || button.disabled || !input) return;
  const url = input.value,
    entry = readRoute(new URL(url).hash, book);
  const mystery = entry.mode === "story" ? cases[entry.index] : bonus(entry, tr);
  button.disabled = true;
  status.textContent = tr("Ilustrando seu cartão…", "Drawing your card…");
  try {
    await saveTicket(mystery, book, tr, url);
    status.textContent = tr("Cartão preparado sem a resposta.", "Your card is ready, without spoilers.");
  } catch {
    status.textContent = tr(
      "Não foi possível salvar a imagem. Copie o link acima.",
      "Couldn’t save the picture. Copy the link above.",
    );
  } finally {
    button.disabled = false;
  }
}
async function copyLink() {
  const input = $("#link"),
    status = $(".copy-note");
  if (!input) return;
  let ok = false;
  try {
    await navigator.clipboard.writeText(input.value);
    ok = true;
  } catch {}
  if (!ok && input.isConnected) {
    input.focus();
    input.select();
    try {
      ok = document.execCommand("copy");
    } catch {}
  }
  if (status)
    status.textContent = ok
      ? tr("Link copiado.", "Link copied.")
      : tr("Link selecionado. Use Copiar.", "Link selected. Choose Copy.");
}
function share() {
  openPanel(
    "share",
    icon("ticket") + tr("Passe o caso", "Pass the case on"),
    `<p>${c.title} ${tr("O link abre a mesma investigação sem entregar a resposta.", "This opens the same case without the answer.")}</p>${copyArea(routeKey())}`,
  );
  guide.begin(["share"]);
}
function madeTape() {
  return book.notes(maker.ids).map((note, i) => maker.changes[i] ?? note);
}
function trap(mode = "tape") {
  maker = { count: 1, ids: [], changes: {}, focus: -1, mode, plot: newPlot() };
  openPanel("maker", icon("ticket") + tr("Prepare uma armadilha", "Set a trap"), "");
  drawMaker();
  guide.begin([mode === "tape" ? "forge" : "write"]);
}
function drawMaker() {
  const { ids, changes, count, focus, mode } = maker;
  const tabs = `<div class="maker-tabs">
 ${act("maker-tape", icon("soundwave") + tr("Mude a fita", "Change a tape"), "tab", pressed(mode === "tape"))}
 ${act("maker-ink", icon("quote") + tr("Invente um caso", "Write a case"), "tab", pressed(mode === "ink"))}
 </div>`;
  if (mode === "ink") {
    keepFocus(() => {
      $(".panel-body").innerHTML =
        tabs + showPlot(maker.plot, { act, portrait, tr, name, pressed, icon, copyArea });
    });
    return;
  }
  const full = ids.length === count;
  const notes = full ? book.notes(ids) : [];
  const n = Object.keys(changes).length;
  const hash = n ? book.invite(ids, changes) : null;
  const choices = count === 1 ? ["A", "B", "C"] : ["AA", "AB", "AC", "BB", "BC", "CC"];
  const chosen = (i) => Object.hasOwn(changes, i);
  const note = focus >= 0 && notes[focus];
  const html = `<div class="setup">
 <div class="setup-top"><h3>${tr("1. Quem viajou?", "1. Who rode the train?")}</h3>
 <div>${[1, 2].map((i) => act("count-" + i, i === 1 ? tr("Um", "Solo") : tr("Dupla", "Pair"), "tab", pressed(count === i))).join("")}</div></div>
 <div class="choose-cast">${deckIds.map((id) => act("who-" + id, portrait(id, ids.includes(id) ? "happy" : "idle") + `<span>${name(id)}</span>`, "castpick", pressed(ids.includes(id)))).join("")}</div>
 ${
   full
     ? `<h3>${tr("2. Troque uma ou duas batidas", "2. Change one or two beats")} · ${n}/2</h3>
 <div class="forge" style="--length:${notes.length}">${notes.map((v, i) => act("edit-" + i, `<small>${i + 1}</small><b data-beat="${i}">${changes[i] ?? v}</b>`, "punch" + (chosen(i) ? " edited" : ""), pressed(focus === i) + " " + disable(n === 2 && !chosen(i)))).join("")}</div>
 ${
   note
     ? `<div class="pitches"><strong>${note} ${icon("arrow")}</strong>${choices.map((x) => act("tone-" + x, x, "pitch", pressed((changes[focus] ?? note) === x))).join("")}</div>
 <p class="edit-note">${tr("Toque em " + note + " para desfazer a troca.", "Pick " + note + " to undo this change.")}</p>`
     : `<p class="edit-note">${n === 2 ? tr("Toque nas batidas em rosa para revisar.", "Tap a pink beat to review it.") : tr("Toque em uma batida e escolha a nota falsa.", "Tap a beat, then pick a false note.")}</p>`
 }
 ${hash ? `<div class="hand-off">${playButton("forged", tr("Testar", "Test"))}${act("pass", icon("duo") + tr("Passar o celular", "Pass the phone"), "primary")}</div>${copyArea(hash)}` : ""}`
     : `<p>${tr("Escolha os passageiros sem deixar seu amigo ver.", "Pick the passengers without letting your friend see.")}</p>`
 }
 </div>`;
  keepFocus(() => {
    $(".panel-body").innerHTML = tabs + html;
  });
}
function changeTicket(what, value) {
  const previous = maker.focus;
  silence();
  if (what === "count" && maker.count !== +value)
    maker = { ...maker, count: +value, ids: [], changes: {}, focus: -1 };
  if (what === "who") {
    maker.ids = toggle(maker.ids, +value, maker.count);
    maker.changes = {};
    maker.focus = -1;
  }
  if (what === "edit") maker.focus = maker.focus === +value ? -1 : +value;
  if (what === "tone" && maker.focus >= 0) {
    if (value === book.notes(maker.ids)[maker.focus]) delete maker.changes[maker.focus];
    else maker.changes[maker.focus] = value;
    maker.focus = -1;
  }
  audio.cue("tap");
  drawMaker();
  if (what === "tone") $('.forge [data-act="edit-' + previous + '"]')?.focus({ preventScroll: true });
  if (what === "edit" && maker.focus !== -1) {
    const first = $(".pitch");
    first?.focus({ preventScroll: true });
    $(".pitches")?.scrollIntoView({ block: "nearest" });
  }
}
function passPhone() {
  const id = maker.mode === "ink" ? writeMystery(maker.plot.evidence) : book.invite(maker.ids, maker.changes);
  go(id);
  openPanel(
    "pass",
    icon("ticket") + tr("Bilhete lacrado", "Ticket sealed"),
    `<div class="finish">${portrait(9, "happy")}<p>${tr("Passe o celular. A próxima pessoa vai investigar sem ver a sua escolha.", "Pass the phone. The next player gets the evidence without seeing your pick.")}</p>
 ${act("close", tr("Investigar", "Investigate") + icon("arrow"), "primary")}</div>`,
  );
}

function club(section = "travel", invitation = "") {
  const trigger = document.activeElement;
  if (modal.open) closePanel();
  silence();
  savedTrigger = trigger;
  view = "club";
  stopSide = clubhouse(
    {
      root: modal,
      guide,
      tr,
      pocket,
      score,
      audio,
      speak: voice,
      get levels() {
        return levels();
      },
      get cases() {
        return cases;
      },
      language: swapLanguage,
      stars,
      close: closePanel,
      // A different tab can save a preference for the next visit without
      // stopping this tab's audio. Its controls always reflect this tab.
      muted: () => explicitMute,
      sound: audioSwitch,
      replay: () => depart(true),
      transferred: () => save("last", "end"),
      update: () => {
        keepFocus(topbar);
        if (!guess.solved) update();
      },
      leave(target) {
        closePanel();
        command({ story: "map", forge: "plot" }[target] || target);
      },
      openStory(i, replay) {
        closePanel();
        if (replay !== undefined) {
          score.level = replay;
          save("level");
          go("case-" + (i + 1));
          return;
        }
        if (route.mode === "story" && route.index === i && !guess.solved) {
          focusMain();
          welcome();
        } else go("case-" + (i + 1));
      },
    },
    section,
    invitation,
  );
}
function useMagnifier() {
  if (guess.solved || score.level === 2 || guess.out?.length) return;
  const answer = solution(c, book);
  const options = c.cast
    .filter((id) => !answer.ids.includes(id))
    .sort((a, b) => Number(guess.ids.includes(b)) - Number(guess.ids.includes(a)));
  if (!options.length || !pocket.change((p) => useLens(p))) return;
  guess.out = options.slice(0, Math.min(3, Math.max(1, Math.floor(options.length / 2))));
  guess.ids = guess.ids.filter((id) => !guess.out.includes(id));
  guess.hints = Math.min(3, guess.hints + 1);
  guess.lensNote = true;
  guess.fail = "";
  guess.seen = false;
  closePanel();
  audio.cue("clue");
  update(true);
  $(".carriage")?.scrollIntoView({ block: "nearest" });
}
function command(action, opener) {
  const [type, value] = action.split("-");
  switch (type) {
    case "club":
      club(value);
      break;
    case "narrate": {
      $("#advice .voice-fail")?.remove();
      const words = [
        c.title,
        caseRule(),
        ...(c.claims || []).map((row) => name(row[0]) + ". " + statement(row, tr, c.count)),
        ...(c.kind === "photo"
          ? c.cast.map((id, i) => {
              const before = tr("Antes, ", "Before, ") + tagNames()[c.before[i]];
              const after = tr("Depois, ", "After, ") + tagNames()[c.after[i]];
              return (
                name(id) + ". " + (score.level ? (guess.photo ? after : before) : before + ". " + after) + "."
              );
            })
          : []),
        ...(c.kind === "tape"
          ? [
              tr("Fita. ", "Tape. ") + c.tape.map((v) => v.split("").join(" ")).join(", ") + ".",
              ...c.cast.map((id) => name(id) + ". " + book.solo[id].slice(0, c.tape.length).join(", ") + "."),
            ]
          : []),
        speak(inspect(c, book, guess, score.level)),
      ];
      voice.read(words.join(" "), wearing(pocket.user).voice.i, $('[data-act="narrate"]'), (message) => {
        say(message);
        const advice = $("#advice");
        if (advice) {
          const note = document.createElement("small");
          note.className = "voice-fail";
          note.textContent = message;
          advice.querySelector(".voice-fail")?.remove();
          advice.append(note);
          setTimeout(() => note.remove(), 4600);
        }
      });
      break;
    }
    case "lens":
      openPanel(
        "lens",
        icon("search") + tr("Lente extra", "Extra lens"),
        `<div class="instructions"><p>${tr("A lente risca inocentes. Como toda dica, limita esta tentativa a 2 ★.", "The lens crosses out innocent passengers. Like any hint, it caps this attempt at 2 ★.")}</p></div>
       ${act("magnify", pocket.user.vip ? tr("Usar lente VIP", "Use VIP lens") : tr("Usar 1 lente", "Use 1 lens"), "primary")}${act("close", tr("Cancelar", "Cancel"), "plain")}`,
      );
      break;
    case "magnify":
      useMagnifier();
      break;
    case "map":
      showMap();
      guide.begin(["map"], { last: "Ver o mapa|See map" });
      break;
    case "guide":
      guide.openLibrary([...training(), "help"], opener);
      break;
    case "audio":
      audioSwitch();
      break;
    case "home":
      location.hash = homeHash;
      break;
    case "lang":
      swapLanguage();
      break;
    case "seat":
    case "pin":
    case "photo":
      choose(type, +value);
      break;
    case "play":
      play(value);
      break;
    case "example":
      tryExample();
      break;
    case "teach":
      if (guess.solved && route.mode === "story" && reversal[route.index])
        guide.begin([reversal[route.index]], { extra: true, last: "Voltar à viagem|Back to the journey" });
      break;
    case "explain":
      if (!score.level && !guess.solved)
        explainPanel(checkMyPick(c, guess, inspect(c, book, guess, score.level), tagNames(), tr));
      break;
    case "hint":
      if (!guess.hints && !guess.solved && score.level !== 2) return offerHelp();
    // fall through
    case "takehint":
      if (score.level === 2 || guess.solved) return;
      if (view === "coach") closePanel();
      silence();
      audio.cue("clue");
      guess.hints = Math.min(3, guess.hints + 1);
      guess.seen = true;
      guess.lensNote = false;
      update(true);
      $("#advice").scrollIntoView({ block: "nearest" });
      break;
    case "accuse":
      submit();
      break;
    case "close":
      closePanel();
      break;
    case "day":
      go("day-" + utcDay());
      break;
    case "case":
      go(action);
      break;
    case "share":
      share();
      break;
    case "copy":
      copyLink();
      break;
    case "print":
      printLink();
      break;
    case "maker":
      silence();
      maker.mode = value;
      drawMaker();
      guide.begin([value === "tape" ? "forge" : "write"]);
      break;
    case "topic":
    case "culprit":
    case "liar":
      pickPlot(maker.plot, type, +value);
      audio.cue("tap");
      drawMaker();
      break;
    case "steps":
    case "help":
      help();
      break;
    case "bluff":
      bluff();
      break;
    case "repair":
      openRepair();
      break;
    case "level":
      settings();
      break;
    case "mode":
      closePanel();
      if (score.level === +value) {
        save("level");
        break;
      }
      score.level = +value;
      save("level");
      restore(routeKey());
      break;
    case "create":
      trap();
      break;
    case "plot":
      trap("ink");
      break;
    case "surprise":
      go(surprise(routeKey()));
      break;
    case "count":
    case "who":
    case "edit":
    case "tone":
      changeTicket(type, value);
      break;
    case "pass":
      passPhone();
      break;
    case "again":
      restore(routeKey());
      break;
    case "review":
    case "return": {
      silence();
      guess.review = type === "review";
      update();
      const target = guess.review ? $("#desk h2") : $("#reveal");
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      $("#desk").scrollIntoView({ block: "nearest" });
      break;
    }
    case "next":
      if (route.mode !== "story") return trap(route.mode === "ink" ? "ink" : "tape");
      if (route.index === 11) return finalChoice();
      audio.cue("depart");
      go("case-" + (route.index + 2));
      break;
    case "ending":
      finalChoice(value);
      break;
  }
}
document.addEventListener("click", (e) => {
  const opener = e.target.closest('[data-school="open"]');
  if (opener) return guide.openLibrary(training(), opener);
  const el = e.target.closest("[data-act]");
  if (el && !el.disabled) command(el.dataset.act, el);
});
function dismissPanel() {
  if (stopSide.requestClose) stopSide.requestClose();
  else closePanel();
}
modal.addEventListener("cancel", (e) => {
  e.preventDefault();
  dismissPanel();
});
modal.addEventListener("click", (e) => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) dismissPanel();
});
document.addEventListener("keydown", (e) => {
  if (guide.visible() || document.querySelector("dialog.departure[open]")) return;
  if (quick.active) {
    quick.key(e);
    return;
  }
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing) return;
  if (e.key.toLowerCase() === "m" && (!modal.open || view === "maker") && !e.target.closest("input"))
    return audioSwitch();
  if (modal.open) return;
  if (!guess.solved && /^[1-9]$/.test(e.key) && c.cast.length >= +e.key) {
    e.preventDefault();
    choose("seat", c.cast[+e.key - 1]);
    return;
  }
  if (e.key === "Enter" && !e.target.closest("button,a,input")) {
    e.preventDefault();
    if (guess.solved) command(guess.review ? "return" : "next");
    else submit();
  }
});
let closeCurtain,
  leaving = false;
function arrive(initial = false) {
  if (closeCurtain) {
    leaving = true;
    closeCurtain();
    closeCurtain = null;
    leaving = false;
  }
  afterBoarding = null;
  if (["", "#case-1", "#quick", "#trail", "#map"].includes(location.hash)) {
    if (quick.active) quick.close();
    quick = location.hash === "#quick" ? sprint : trail;
    homeHash = quick === sprint ? "quick" : "map";
    locationSeen = location.href;
    silence();
    // The sky uses SVG paint servers. Keep one set of IDs even after returning
    // from a case, and release the old board before creating the three seats.
    const sky = $("#scenery");
    delete sky.dataset.place;
    for (const node of [sky, $("#top"), board, $("#extras")]) node.replaceChildren();
    document.body.classList.remove("closed", "first-steps", "dawn");
    for (const key of ["place", "kind", "count"]) delete document.body.dataset[key];
    quick.open(!initial, location.hash);
    return;
  }
  const fromGame = quick.active;
  // Only pop a known entry that we just created. Restoring a bookmark must
  // never send someone out of the game, or loop through the curtain twice.
  const back =
    fromGame && viaStoryButton && history.length > 1
      ? () => history.back()
      : fromGame
        ? () => {
            location.hash = homeHash;
          }
        : null;
  viaStoryButton = false;
  quick.close();
  pocket.enterCampaign();
  if (fromGame) waitingToBoard = !pocket.user.intro;
  restore(location.hash, initial);
  if (waitingToBoard) depart(false, back);
}
function navigate() {
  if (locationSeen === location.href) return;
  guide.abort();
  closePanel();
  const requested = new URL(location.href).searchParams.get("lang") || history.state?.biti;
  if (["pt", "en"].includes(requested)) language = requested;
  arrive();
}
window.addEventListener("popstate", navigate);
window.addEventListener("hashchange", navigate);
window.addEventListener("storage", (e) => {
  if (e.key === storeKey && e.newValue) {
    const current = loadScore(e.newValue);
    mergeWins(score, current);
    if (quick.active) {
      score.last = current.last;
      quick.refreshStory();
    } else keepFocus(topbar);
  }
});

function depart(manual = false, onBack = null) {
  const special = /^#(?:ink-|trap-|run-|room-|p1-|bluff|write|day-)/.test(location.hash);
  closeCurtain = openCurtain({
    tr,
    mute: explicitMute,
    setMute: audioSwitch,
    manual,
    special,
    onBack,
    onLanguage: swapLanguage,
    onEnter(gesture) {
      closeCurtain = null;
      if (leaving) return;
      pocket.change((p) => (p.intro = true));
      if (gesture && !explicitMute) {
        enablePreview();
        audio.cue("depart");
      }
      if (manual) stopSide.refreshed?.();
      else {
        waitingToBoard = false;
        const open = afterBoarding;
        afterBoarding = null;
        open?.();
      }
    },
  });
}
function firstSound(event) {
  if (
    !event.isTrusted ||
    explicitMute ||
    audio.enabled ||
    event.target.closest?.(
      '.departure,[data-lx="sound"],[data-lx="language"],[data-lx="story"],[data-quick="sound"],[data-quick="language"],[data-quick="story"],[data-school="sound"],[data-act="audio"],[data-bluff="sound"],[data-repair="sound"],[data-trip="sound"]',
    )
  )
    return;
  if (
    event.type === "keydown" &&
    (!/^(?:[1-9]|Enter| )$/.test(event.key) || event.metaKey || event.altKey || event.ctrlKey)
  )
    return;
  if (audio.enable()) queueMicrotask(() => document.body.classList.toggle("music-on", audio.enabled));
}
document.addEventListener("click", firstSound, true);
document.addEventListener("keydown", firstSound, true);
arrive(true);
