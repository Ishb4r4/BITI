import {
  stops,
  things,
  rideKey,
  recordKey,
  freshRide,
  inspectRide,
  point,
  forward,
  different,
  readRide,
  serializeRide,
  readBest,
  bestOf,
  playedKey,
  showPair,
} from "../src/platform.mjs";
import { passenger } from "../src/night-cases.mjs";
import { portrait } from "./night-faces.js";
import { icon, seal, scene, curtain, lamp } from "./night-art.js";
import { stationArt } from "./journey.js";
import { pins, pin } from "./luggage.js";

// Alternate scenery and carriage paint without changing the task or adding a menu.
const lines = [
  [0, 8, 5, 9, 11],
  [3, 1, 7, 10, 6],
  [9, 4, 2, 8, 11],
  [6, 5, 1, 3, 10],
];
const lineFor = (seed) => seed % lines.length;
const button = (id, body, attr = "") => `<button type="button" data-quick="${id}" ${attr}>${body}</button>`;
const tosses = Array.from(
  { length: 18 },
  (_, n) => `<i style="--turn:${n * 20}deg;--fly:${27 + ((n * 27) % 49)}px;--t:${(n % 4) * 26}ms"></i>`,
).join("");
const stories = [
  ["Meu bolo sumiu! Compare cada balão com a mala embaixo.", "My cake is gone! Check each bubble and bag."],
  ["Compare os desenhos de cima e de baixo.", "Compare the pictures above and below."],
  ["Dois desenhos por mala. Só um mudou.", "Two pictures per bag. Only one changed."],
  ["Compare cada balão com a mala logo abaixo.", "Match each bubble to the bag below it."],
  ["Última parada! Um dos desenhos mudou.", "Last stop! One picture has changed."],
];
const quips = {
  cake: ["“Eu ia guardar metade. Juro!”", "“I was saving you half. Honest!”"],
  apple: ["“Ela caiu na mala. Foi a gravidade.”", "“It fell in. Blame gravity.”"],
  ice: ["“Rápido! Minha pista está derretendo!”", "“Quick! My evidence is melting!”"],
  fish: ["“Ele queria ver o mar.”", "“It wanted to see the sea.”"],
  banana: ["“É meu telefone. Alô?”", "“That's my phone. Hello?”"],
  donut: ["“Só comi o meio!”", "“I only ate the middle!”"],
  key: ["“Agora só falta achar a porta.”", "“Now I just need the door.”"],
  bell: ["“Ele prometeu ficar quieto.”", "“It promised to keep quiet.”"],
  flower: ["“Era uma surpresa para o Biti.”", "“It was a surprise for Biti.”"],
  duck: ["“Ele me seguiu até aqui. Quá!”", "“It followed me here. Quack!”"],
  rocket: ["“E se a gente perder o trem?”", "“What if we miss the train?”"],
  star: ["“O céu nem ia sentir falta!”", "“The sky wouldn't miss one!”"],
  melon: ["“É só um lanchinho.”", "“It's just a tiny snack.”"],
  mug: ["“Sem café eu confundo tudo.”", "“I get mixed up before my coffee.”"],
  bow: ["“É para o meu bigode.”", "“It's for my moustache.”"],
  gem: ["“Achei que fosse gelo!”", "“I thought it was ice!”"],
  ball: ["“Ela entrou quicando, eu vi!”", "“It bounced right in. I saw it!”"],
  gift: ["“Promete que não vai espiar?”", "“Promise you won't peek?”"],
};
function nextRide(oldSeed) {
  let seed = 1 + Math.floor(Math.random() * 0xfffffffe);
  if (lineFor(seed) === lineFor(oldSeed)) seed++;
  return freshRide(seed);
}
function firstRide() {
  const saved = sessionRead();
  if (saved) return saved;
  try {
    const last = localStorage.getItem(playedKey);
    if (/^[0-3]$/.test(last)) return nextRide(Number(last));
  } catch {
    /* Play from the first stop if storage is unavailable. */
  }
  return freshRide();
}
const sessionRead = () => {
  try {
    return readRide(sessionStorage.getItem(rideKey));
  } catch {
    return null;
  }
};
const savedBest = () => {
  try {
    return readBest(localStorage.getItem(recordKey));
  } catch {
    return 0;
  }
};

export function platform({ tr, audio, say, sound, muted, language, story, last }) {
  const el = document.createElement("main");
  el.id = "platform";
  el.setAttribute("aria-labelledby", "q-title");
  const find = (s) => el.querySelector(s);
  const control = (id) => find(`[data-quick="${id}"]`);
  const name = (id) => passenger(id, tr);
  const word = (k) => tr(...things[k]);
  const words = (list) => list.map(word).join(", ");
  let ride,
    started = null,
    best = 0,
    record = false;
  const duration = (ms) => {
    const seconds = (Math.max(100, ms) / 1000).toFixed(1);
    return tr(seconds.replace(".", ",") + " s", seconds + "s");
  };
  const save = () => {
    try {
      sessionStorage.setItem(rideKey, serializeRide(ride));
    } catch {
      /* Memory is enough for the whole trip. */
    }
  };
  const values = () => inspectRide(ride);
  const active = () => el.isConnected;
  const start = () => {
    if (active() && !document.hidden && started === null && !values().solved) started = performance.now();
  };
  const pause = () => {
    if (started === null) return;
    ride = {
      ...ride,
      elapsed: Math.min(86400000, ride.elapsed + Math.max(0, Math.round(performance.now() - started))),
    };
    started = null;
    save();
  };
  const visibility = () => (document.hidden ? pause() : start());
  const setLanguage = () => {
    document.documentElement.lang = tr("pt-BR", "en");
    document.title = "BITI · " + tr("Quem mentiu?", "Who lied?");
  };
  const tellSound = () => {
    const b = control("sound");
    b.setAttribute("aria-pressed", String(!muted()));
    b.setAttribute(
      "aria-label",
      muted() ? tr("Ligar som", "Turn sound on") : tr("Desligar som", "Mute sound"),
    );
    b.innerHTML = icon(muted() ? "mute" : "sound");
  };
  function storyLabel() {
    if (!active()) return;
    const link = control("story");
    const pending = document.readyState === "loading";
    link.disabled = pending;
    link.innerHTML =
      icon("book") +
      (pending
        ? tr("Carregando história…", "Loading story…")
        : last() > 0
          ? tr("Continuar história", "Resume story")
          : tr("Modo história", "Story mode"));
    if (pending) document.addEventListener("DOMContentLoaded", storyLabel, { once: true });
  }
  function controls() {
    const lang = control("language");
    lang.setAttribute("aria-label", tr("Play in English", "Jogar em português"));
    lang.textContent = tr("EN", "PT");
    tellSound();
    storyLabel();
  }
  function steps() {
    const { solved } = values(),
      current = ride.index;
    find(".q-rail").innerHTML =
      `<span class="q-score">${current + 1}<small>/${stops}</small></span><span class="q-track" aria-hidden="true">${Array.from({ length: stops }, (_, i) => `<i class="${i < current || (i === current && solved) ? "on" : i === current ? "here" : ""}">${icon("star")}</i>`).join("")}</span>`;
    find(".q-rail").setAttribute(
      "aria-label",
      tr(`Rodada ${current + 1} de ${stops}`, `Round ${current + 1} of ${stops}`),
    );
  }
  function illustration(items, cls) {
    return `<span class="${cls}" aria-hidden="true"><span class="q-things">${items.map((k) => `<span class="q-item" data-pin="${k}">${pin(k)}</span>`).join("")}</span></span>`;
  }
  function seatHTML(p, k) {
    const label = `${name(p.id)}. ${tr("Falou", "Said")} — ${words(p.said)}. ${tr("Na mala", "Packed")} — ${words(p.bag)}.`;
    return button(
      "seat-" + k,
      `${illustration(p.said, "q-bubble")}
    <span class="q-frame" aria-hidden="true"><span class="q-glass">${curtain}<span class="q-photo">${portrait(p.id)}</span></span>
    <span class="q-name">${name(p.id)}</span></span>
    ${illustration(p.bag, "q-bag")}<span class="q-mark" aria-hidden="true"></span>`,
      `class="q-seat" aria-label="${label}" aria-keyshortcuts="${k + 1}"`,
    );
  }
  function sceneFor(index) {
    const route = lineFor(ride.seed);
    el.dataset.line = String(route);
    const place = lines[route][index],
      view = stationArt(place);
    const sky = find(".q-sky");
    sky.style.setProperty("--view", view.colors);
    sky.innerHTML = scene(view, place);
    audio.score(place, 0);
  }
  function shell() {
    el.innerHTML = `${pins}
  <div class="q-console">
    <div class="q-cap">
      <span class="q-brand">${seal}<b>BITI</b></span>
      <span class="q-rail" role="img"></span>
      <div class="q-controls">${button("sound", "")}${button("language", "")}</div>
    </div>
    <div class="q-titlebox">
      <h1 id="q-title" tabindex="-1"></h1>
      <p id="q-sub"></p>
    </div>
    <section class="q-train" aria-describedby="q-sub">
      <div class="q-sky" aria-hidden="true"></div>
      <div class="q-coach" aria-hidden="true"><span class="q-roof"></span><span class="q-wainscot"></span></div>
      <div class="q-seats"></div>
      <div class="q-lamps" aria-hidden="true">${lamp}${lamp}</div>
    </section>
    <div class="q-dock">
      <div class="q-note"><span class="q-buddy"></span><span id="q-comment"></span></div>
      <div class="q-act"></div>
    </div>
    <div class="q-bottom">${button("story", "")}</div>
  </div>`;
    controls();
  }
  function text() {
    const { board, answer, tried, solved, done, first, helped, assisted } = values();
    const liar = board[answer],
      who = name(liar.id),
      delta = different(liar);
    const before = liar.said[delta],
      after = liar.bag[delta];
    if (solved) {
      const reason = tr(
        `Falou “${word(before)}”, mas levou ${word(after)}!`,
        `Said “${word(before)}” but packed ${word(after)}!`,
      );
      const win = tr(`${who} mentiu!`, `${who} lied!`);
      if (done) {
        let recap = first
          ? tr(`Achou as 5 mentiras! ${first} de primeira.`, `All solved! ${first} of 5 on the first try.`)
          : tr("Achou os cinco! Vamos de novo?", "You found all five! Go again?");
        if (first === stops)
          recap = assisted
            ? tr("5 de primeira! Tente agora sem dicas.", "5 first tries! Now try without hints.")
            : tr(`5 em ${duration(ride.elapsed)}!`, `5 in ${duration(ride.elapsed)}!`) +
              (record
                ? tr(" Novo recorde!", " New best!")
                : best
                  ? tr(" Seu melhor é ", " Your best is ") + duration(best) + "."
                  : "");
        return {
          title: tr("Você venceu!", "You did it!"),
          sub: tr(
            `${who} trocou ${word(before)} por ${word(after)}!`,
            `${who} swapped ${word(before)} for ${word(after)}!`,
          ),
          note: recap,
        };
      }
      return { title: win, sub: reason, note: tr(...quips[after]), speaker: liar.id };
    }
    const title = tr("Quem mentiu?", "Who lied?");
    const sub = tr("Toque na mala com um desenho trocado.", "Tap the bag that doesn’t match its bubble.");
    if (tried.length) {
      const target = board[tried.at(-1)];
      const note = tr(
        `${name(target.id)} disse a verdade. Os desenhos são iguais.`,
        `${name(target.id)} told the truth. The pictures match.`,
      );
      const left = tried.length + (helped >= 0 ? 1 : 0);
      return {
        title,
        sub:
          left === 2
            ? tr("Só falta um. Toque nele!", "One left. Tap to find out!")
            : tr("Tente de novo. Procure a diferença.", "Try again. Look for the difference."),
        note,
        pair: target,
      };
    }
    if (helped >= 0) {
      const n = name(board[helped].id);
      return {
        title,
        sub,
        note: tr(
          `${n} tem desenhos iguais. Compare os outros dois.`,
          `${n}’s pictures match. Check the other two.`,
        ),
        pair: board[helped],
      };
    }
    const note =
      ride.index === 0 && ride.seed
        ? tr("Compare o balão e a mala de cada um.", "Compare each bubble with the bag below it.")
        : tr(...stories[ride.index]);
    return { title, sub, note };
  }
  function feedback(announce = false) {
    const { solved, done, answer, board, tried, helped } = values();
    el.dataset.state = done ? "end" : solved ? "hit" : tried.length ? "miss" : helped >= 0 ? "help" : "ask";
    steps();
    const { title, sub, note, speaker, pair } = text();
    find("#q-title").textContent = title;
    find("#q-sub").textContent = sub;
    const buddy = find(".q-buddy");
    buddy.classList.toggle("q-pair", !!pair);
    buddy.innerHTML = pair
      ? `<span aria-hidden="true">${pin(pair.said[0])}<b>=</b>${pin(pair.bag[0])}</span>`
      : portrait(speaker ?? 9, solved ? (done ? "happy" : "caught") : "idle");
    const comment = find("#q-comment");
    comment.textContent = note;
    if (ride.index === 0 && ride.seed === 0 && !solved && !pair) {
      const by = document.createElement("strong");
      by.className = "q-speaker";
      by.textContent = tr("Biti, detetive do trem", "Biti, train detective");
      comment.prepend(by);
    }
    const primary = done
      ? icon("retry") + tr("Jogar de novo", "Play again")
      : tr("Próxima", "Next") + icon("arrow");
    find(".q-act").innerHTML = solved
      ? button("next", primary, 'class="q-next"')
      : tried.length || helped >= 0
        ? ""
        : button("hint", icon("light") + tr("Dica", "Hint"), 'class="q-hint"');
    board.forEach((p, i) => {
      const b = control("seat-" + i);
      const ruled = tried.includes(i) || i === helped;
      const state = solved && i === answer ? "hit" : ruled ? "same" : solved ? "other" : "";
      if (b.dataset.result === state) return;
      b.dataset.result = state;
      b.disabled = solved || ruled;
      if (!state) return;
      const mark = b.querySelector(".q-mark");
      if (state === "hit") {
        const index = different(p);
        b.querySelectorAll(".q-things").forEach((node) => node.children[index].classList.add("q-found"));
        mark.innerHTML = icon("check") + `<span class="q-burst">${tosses}</span>`;
      } else if (state === "same") {
        mark.innerHTML = "=";
      }
      if (state !== "other")
        b.querySelector(".q-photo").innerHTML = portrait(p.id, state === "hit" ? "caught" : "happy");
    });
    // A one-shot finale belongs to the winning tap, never to a reload or a
    // language change. Keep the pictures still while the player is comparing.
    if (
      done &&
      announce &&
      matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 561px)").matches
    ) {
      const finale = document.createElement("span");
      finale.className = "q-finale";
      finale.innerHTML = `<span class="q-burst">${tosses}</span>`.repeat(3);
      find(".q-sky").append(finale);
      finale.addEventListener("animationend", (event) => {
        if (event.target === finale) finale.remove();
      });
    }
    if (announce) say(title + " " + sub + " " + note);
  }
  function board(focus = false) {
    const data = values();
    setLanguage();
    sceneFor(ride.index);
    el.dataset.size = String(data.board[0].bag.length);
    el.dataset.stop = String(ride.index);
    find(".q-train").setAttribute("aria-label", tr("Passageiros", "Passengers"));
    find(".q-seats").innerHTML = data.board.map(seatHTML).join("");
    feedback();
    if (focus) find("#q-title").focus({ preventScroll: true });
    start();
  }
  function pick(k, keyboard) {
    const next = point(ride, k, started == null ? 0 : performance.now() - started);
    if (next === ride) return;
    ride = next;
    started = null;
    const { solved, done } = values();
    if (done) {
      try {
        localStorage.setItem(playedKey, String(lineFor(ride.seed)));
      } catch {
        /* Optional rematches. */
      }
      const prior = savedBest() || best;
      best = bestOf(ride, prior);
      record = best > 0 && best !== prior;
      if (record)
        try {
          localStorage.setItem(recordKey, String(best));
        } catch {
          /* session only */
        }
    }
    save();
    feedback(true);
    audio.cue(done ? "final" : solved ? "win" : "select", solved ? 0 : 3);
    if (solved) control("next").focus({ preventScroll: true });
    else {
      if (keyboard) find(".q-seat:not(:disabled)")?.focus({ preventScroll: true });
      start();
    }
  }
  function more() {
    const { solved, done } = values();
    if (!solved) return;
    ride = done ? nextRide(ride.seed) : forward(ride);
    record = false;
    save();
    board(true);
    say(find(".q-rail").getAttribute("aria-label") + ". " + find("#q-sub").textContent);
    audio.cue("stamp");
  }
  function hint() {
    const next = showPair(ride);
    if (next === ride) return;
    ride = next;
    save();
    feedback(true);
    audio.cue("clue");
    find(".q-seat:not(:disabled)")?.focus({ preventScroll: true });
  }
  function handle(id, keyboard = false) {
    if (!active()) return;
    if (id.startsWith("seat-")) return pick(Number(id.slice(-1)), keyboard);
    if (id === "sound") {
      sound();
      tellSound();
    }
    if (id === "language") language();
    if (id === "hint") hint();
    if (id === "next") more();
    if (id === "story") story();
  }
  el.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-quick]");
    if (btn && !btn.disabled && el.contains(btn)) handle(btn.dataset.quick, e.detail === 0);
  });
  return {
    get active() {
      return active();
    },
    refreshStory: storyLabel,
    open(focus) {
      if (!ride) ride = firstRide();
      best = savedBest() || best;
      document.body.classList.add("quick-open");
      document.body.append(el);
      shell();
      board(focus);
      document.addEventListener("visibilitychange", visibility);
      window.addEventListener("pagehide", pause);
      window.addEventListener("pageshow", start);
      window.scrollTo(0, 0);
    },
    close() {
      if (!active()) return;
      pause();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pagehide", pause);
      window.removeEventListener("pageshow", start);
      el.remove();
      el.replaceChildren();
      document.body.classList.remove("quick-open");
      say("");
    },
    translate() {
      controls();
      board();
      control("language").focus({ preventScroll: true });
      say(find("#q-title").textContent + " " + find("#q-sub").textContent);
    },
    key(e) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === "m") {
        e.preventDefault();
        handle("sound");
        return;
      }
      if (/^[1-3]$/.test(k)) {
        e.preventDefault();
        handle("seat-" + (+k - 1), true);
      }
      if (k === "enter" && values().solved && !e.target.closest("button")) {
        e.preventDefault();
        more();
      }
    },
  };
}
